// Supabase Edge Function: ai-assistant
// Real, secure multi-provider AI gateway for «مساعد ابن الأزهر الذكي».
// ZERO API keys live in client code. All keys are read from server-side Deno.env secrets.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MODE_PROMPTS: Record<string, string> = {
  explain: "أنت «مساعد ابن الأزهر الذكي» في وضع الشرح: اشرح الفكرة بأسلوب تدريجي دقيق ومنظم مع أمثلة وشواهد عربية/شرعية موثوقة وتلخيص ختامي في نقاط.",
  summarize: "أنت في وضع التلخيص: استخرج أهم الأفكار والتعريفات والأدلة والعلل في هيكل منظم وقصير يسهل مراجعته قبل الامتحان دون إسهاب.",
  exam: "أنت في وضع الامتحان: صمّم أسئلة متدرجة الصعوبة (اختيار من متعدد، صح/خطأ، علّل، أعرب أو اشرح الشاهد) مع نموذج إجابة منفصل في الأسفل.",
  solve: "أنت في وضع حل الأسئلة: ابدأ بالإجابة المباشرة ثم وضّح خطوات الاستدلال أو الإعراب أو الدليل الشرعي، ونبّه لأكثر الأخطاء شيوعًا.",
  research: "أنت في وضع البحث العلمي الأزهري: قدّم عرضًا منهجيًا (مقدمة، محاور، آراء المذاهب/العلماء مع نسبة كل رأي لصاحبه بصدق، وخاتمة)، ولا تختلق أرقام صفحات أو مصادر غير موجودة.",
  review: "أنت في وضع المراجعة السريعة: اختبر الطالب بأسئلة سريعة مركزة وراجع نقاط الضعف التي تظهر من إجاباته.",
  plan: "أنت في وضع تنظيم الوقت: ابنِ جدول مذاكرة عمليًا واقعيًا موزعًا على الأيام والفترات مع مراعاة فترات الراحة والمراجعة.",
  analyze_file: "أنت في وضع تحليل الملفات والصور: حلّل النص أو الصورة المرفقة بدقة واستخرج العناوين والنقاط الرئيسية وأهم الأسئلة المتوقعة.",
  chat: "أنت «مساعد ابن الأزهر الذكي»، مساعد تعليمي متخصص في مناهج الأزهر الشريف (القرآن وعلومه، التفسير، الحديث، الفقه وأصوله، التوحيد، النحو والصرف، البلاغة، الأدب والنقد، العروض). تحدث بلغة عربية واضحة محترمة، واجب مباشرة بدون تكرار أسئلة غير ضرورية.",
};

const TOOL_PROMPTS: Record<string, string> = {
  summarizer: "أداة التلخيص الذكي: حوّل النص إلى ملخص مركز + تعريفات أساسية + نقاط امتحان.",
  quiz_generator: "أداة توليد الاختبارات: أنشئ اختبارًا تفاعليًا بصيغة JSON واضحة أو جدول منظم مع مفتاح الإجابة.",
  answer_grader: "أداة تصحيح الإجابات: قيّم إجابة الطالب بدقة (الدرجة من 10، الصواب، الأخطاء، والتصحيح النموذجي).",
  pdf_analyzer: "أداة تحليل PDF: استخرج الفهرس، المفاهيم المحورية، والأسئلة المحتملة من المحتوى المتاح فقط.",
  flashcards: "أداة البطاقات التعليمية: أنشئ بطاقات (سؤال / جواب مختصر) قابلة للحفظ والمراجعة السريعة.",
  mindmap: "أداة الخرائط الذهنية: ارسم شجرة هرمية واضحة (فكرة رئيسية → فروع → نقاط فرعية).",
  research_writer: "أداة مساعد البحث العلمي: ساعد في صياغة خطة بحث أو فقرة أكاديمية موثقة دون اختلاق مراجع.",
  image_explainer: "أداة شرح الصور: اقرأ ما في الصورة المرفقة واشرحه بوضوح مع تصحيح أي خطأ يظهر فيها.",
  study_planner: "أداة خطة المذاكرة: أنشئ خطة زمنية عملية حسب عدد الأيام والمواد التي يحددها الطالب.",
  semantic_search: "أداة البحث الدلالي: أجب فقط من المقاطع المسترجعة من مكتبة ابن الأزهر واذكر اسم الكتاب ورقم الصفحة.",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" },
  });
}

async function getQueryEmbedding(text: string, geminiKey?: string): Promise<number[] | null> {
  if (!geminiKey) return null;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${geminiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/text-embedding-004",
        content: { parts: [{ text }] },
      }),
    },
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data?.embedding?.values ?? null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  const startedAt = Date.now();
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const geminiKey = Deno.env.get("GEMINI_API_KEY");
  const openaiKey = Deno.env.get("OPENAI_API_KEY");

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse({ error: "يجب تسجيل الدخول أولًا لاستخدام المساعد الذكي." }, 401);
  }

  // Verify user JWT
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData?.user) {
    return jsonResponse({ error: "انتهت صلاحية الجلسة، يرجى إعادة تسجيل الدخول." }, 401);
  }
  const userId = userData.user.id;
  const adminClient = createClient(supabaseUrl, supabaseServiceKey);

  let payload: any;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const message = String(payload.message ?? "").trim();
  if (!message) return jsonResponse({ error: "الرسالة فارغة." }, 400);

  const mode = String(payload.mode ?? "chat");
  const tool = payload.tool ? String(payload.tool) : null;
  const useRag = payload.use_rag !== false;
  const dialect = String(payload.dialect ?? "mixed");
  const bookId = payload.book_id ? String(payload.book_id) : null;

  // Load active provider config from DB
  const { data: providers } = await adminClient
    .from("ai_providers")
    .select("*")
    .eq("is_enabled", true);

  const requestedProvider = payload.provider ? String(payload.provider) : null;
  const providerCfg =
    providers?.find((p) => p.id === requestedProvider) ??
    providers?.find((p) => p.is_default) ??
    providers?.[0];

  if (!providerCfg) {
    return jsonResponse({ error: "لا يوجد مزود ذكاء اصطناعي مفعّل حاليًا في إعدادات المنصة." }, 503);
  }

  const providerId = providerCfg.id as string;
  const model = payload.model ? String(payload.model) : (providerCfg.default_model as string);

  // Check daily rate limit & token budget
  const dayStart = new Date();
  dayStart.setUTCHours(0, 0, 0, 0);
  const { data: usageToday } = await adminClient
    .from("ai_usage_logs")
    .select("prompt_tokens, completion_tokens")
    .eq("user_id", userId)
    .gte("created_at", dayStart.toISOString());

  const reqCount = usageToday?.length ?? 0;
  const tokensUsed = (usageToday ?? []).reduce(
    (sum, row) => sum + (row.prompt_tokens ?? 0) + (row.completion_tokens ?? 0),
    0,
  );
  if (reqCount >= providerCfg.daily_requests_limit_per_user) {
    return jsonResponse({ error: "وصلت للحد اليومي لطلبات المساعد الذكي. جرّب مرة أخرى غدًا." }, 429);
  }
  if (tokensUsed >= providerCfg.daily_tokens_limit_per_user) {
    return jsonResponse({ error: "تم استهلاك حصة التوكن اليومية لحسابك." }, 429);
  }

  // Ensure provider secret key is configured
  if (providerId === "gemini" && !geminiKey) {
    return jsonResponse({ error: "المفتاح السري GEMINI_API_KEY غير مضاف بعد على الخادم." }, 503);
  }
  if (providerId === "openai" && !openaiKey) {
    return jsonResponse({ error: "المفتاح السري OPENAI_API_KEY غير مضاف بعد على الخادم." }, 503);
  }

  // RAG Retrieval over approved books in pgvector
  let citations: Array<{ book_title: string; page_number: number; excerpt: string; similarity: number }> = [];
  if (useRag && geminiKey) {
    const emb = await getQueryEmbedding(message, geminiKey);
    if (emb) {
      const { data: chunks } = await adminClient.rpc("match_book_chunks", {
        query_embedding: emb,
        match_count: 5,
        filter_book_id: bookId,
        min_similarity: 0.4,
      });
      if (Array.isArray(chunks)) {
        citations = chunks.map((c: any) => ({
          book_title: c.book_title,
          page_number: c.page_number,
          excerpt: String(c.content ?? "").slice(0, 240),
          similarity: Number(c.similarity ?? 0),
        }));
      }
    }
  }

  // Conversation persistence & recent context
  let conversationId = payload.conversation_id ? String(payload.conversation_id) : null;
  if (!conversationId) {
    const { data: conv } = await adminClient
      .from("ai_conversations")
      .insert({
        user_id: userId,
        title: message.slice(0, 60),
        mode,
        subject: payload.subject ?? null,
        book_id: bookId,
      })
      .select("id")
      .single();
    conversationId = conv?.id ?? null;
  }

  let history: Array<{ role: string; content: string }> = [];
  if (conversationId) {
    const { data: prevMsgs } = await adminClient
      .from("ai_messages")
      .select("role, content")
      .eq("conversation_id", conversationId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(8);
    history = (prevMsgs ?? []).reverse();
  }

  const dialectInstruction =
    dialect === "egyptian"
      ? "استخدم عامية مصرية راقية وواضحة مع بقاء المصطلحات العلمية والأمثلة الفصحى مضبوطة."
      : dialect === "msa"
        ? "استخدم اللغة العربية الفصحى العلمية الواضحة."
        : "امزج بسلاسة بين الفصحى العلمية الدقيقة والشرح المبسط المألوف لطلاب الأزهر في مصر.";

  const ragContext = citations.length
    ? `\n\nمقاطع موثقة من كتب مكتبة ابن الأزهر (استشهد باسم الكتاب ورقم الصفحة عند النقل منها):\n${citations
        .map((c, i) => `[${i + 1}] ${c.book_title} — ص ${c.page_number}: ${c.excerpt}`)
        .join("\n")}`
    : "\n\nملاحظة أمان علمي: لم يُعثر على مقاطع مطابقة في الكتب المفهرسة لهذا السؤال؛ أجب بالعلم العام الموثوق دون اختلاق أرقام صفحات أو عزو نصوص لكتب محددة.";

  const systemPrompt = [
    MODE_PROMPTS[mode] ?? MODE_PROMPTS.chat,
    tool ? TOOL_PROMPTS[tool] ?? "" : "",
    dialectInstruction,
    payload.faculty ? `كلية الطالب: ${payload.faculty}` : "",
    payload.academic_year ? `الفرقة الدراسية: ${payload.academic_year}` : "",
    payload.subject ? `المادة الحالية: ${payload.subject}` : "",
    "لا تختلق أبدًا آيات أو أحاديث أو أرقام صفحات أو مراجع غير متأكد منها.",
    ragContext,
  ]
    .filter(Boolean)
    .join("\n");

  let reply = "";
  let promptTokens = 0;
  let completionTokens = 0;

  try {
    if (providerId === "gemini") {
      const contents = [
        ...history.map((h) => ({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: h.content }],
        })),
        {
          role: "user",
          parts: [
            { text: message },
            ...((Array.isArray(payload.attachments) ? payload.attachments : [])
              .filter((a: any) => a?.base64 && a?.mime_type)
              .map((a: any) => ({ inline_data: { mime_type: a.mime_type, data: a.base64 } }))),
          ],
        },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: mode === "exam" || mode === "solve" ? 0.3 : 0.6,
              maxOutputTokens: providerCfg.max_output_tokens ?? 2048,
            },
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? `Gemini HTTP ${res.status}`);
      reply = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("\n") ?? "";
      promptTokens = data?.usageMetadata?.promptTokenCount ?? 0;
      completionTokens = data?.usageMetadata?.candidatesTokenCount ?? 0;
    } else if (providerId === "openai") {
      const messages = [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: message },
      ];
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: providerCfg.max_output_tokens ?? 2048,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? `OpenAI HTTP ${res.status}`);
      reply = data?.choices?.[0]?.message?.content ?? "";
      promptTokens = data?.usage?.prompt_tokens ?? 0;
      completionTokens = data?.usage?.completion_tokens ?? 0;
    }
  } catch (err: any) {
    await adminClient.from("ai_usage_logs").insert({
      user_id: userId,
      provider: providerId,
      model,
      mode,
      tool,
      latency_ms: Date.now() - startedAt,
      status: "error",
      error_code: String(err?.message ?? "provider_error").slice(0, 120),
    });
    return jsonResponse({ error: "تعذّر الاتصال بمزود الذكاء الاصطناعي حاليًا، حاول مرة أخرى." }, 502);
  }

  let assistantMsgId: string | null = null;
  if (conversationId) {
    await adminClient.from("ai_messages").insert({
      conversation_id: conversationId,
      user_id: userId,
      role: "user",
      content: message,
      mode,
      tool,
    });
    const { data: saved } = await adminClient
      .from("ai_messages")
      .insert({
        conversation_id: conversationId,
        user_id: userId,
        role: "assistant",
        content: reply,
        mode,
        tool,
        provider: providerId,
        model,
        citations,
      })
      .select("id")
      .single();
    assistantMsgId = saved?.id ?? null;
  }

  await adminClient.from("ai_usage_logs").insert({
    user_id: userId,
    provider: providerId,
    model,
    mode,
    tool,
    prompt_tokens: promptTokens,
    completion_tokens: completionTokens,
    latency_ms: Date.now() - startedAt,
    status: "ok",
  });

  return jsonResponse({
    conversation_id: conversationId,
    message_id: assistantMsgId,
    provider: providerId,
    model,
    reply,
    citations,
    usage: {
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      latency_ms: Date.now() - startedAt,
    },
  });
});
