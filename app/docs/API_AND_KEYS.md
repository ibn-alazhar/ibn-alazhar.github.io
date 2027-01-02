# دليل المفاتيح والأسرار والـ API (Zero Client Secrets)

> **قاعدة أمنية غير قابلة للتفاوض:** لا يُوضع أي مفتاح ذكاء اصطناعي (`GEMINI_API_KEY`، `OPENAI_API_KEY`، `ANTHROPIC_API_KEY`) أو مفتاح `SUPABASE_SERVICE_ROLE_KEY` داخل كود Flutter أو واجهة الويب نهائيًا.

## 1. الأسرار المطلوب إضافتها في Supabase Edge Functions Secrets
يمكن إضافتها عبر Supabase Dashboard → Project Settings → Edge Functions → Secrets، أو بأمر CLI:

```bash
# مزود Google Gemini (موصى به كبداية — يدعم العربية وتحليل PDF والصور)
supabase secrets set GEMINI_API_KEY="YOUR_GEMINI_KEY"

# مزود بديل أو إضافي (اختياري)
supabase secrets set OPENAI_API_KEY="YOUR_OPENAI_KEY"
supabase secrets set ANTHROPIC_API_KEY="YOUR_ANTHROPIC_KEY"

# مزود Embeddings للبحث الدلالي (اختياري — الافتراضي عبر Gemini text-embedding-004)
supabase secrets set EMBEDDING_PROVIDER="gemini"
```

## 2. الأسرار المطلوبة لبناء Android الموقّع (GitHub Actions Secrets)
لتوليد `app-release.apk` و`app-release.aab` موقّعين وجاهزين للنشر على Google Play:
- `ANDROID_KEYSTORE_BASE64` — ملف `upload-keystore.jks` محوّل إلى Base64.
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`
- `SUPABASE_URL` — `https://yvevhugdaarzgfrshhue.supabase.co`
- `SUPABASE_ANON_KEY` — المفتاح العام (`sb_publishable_...`) فقط.

*(في حالة عدم إضافة Keystore، يقوم ملف الـ Workflow ببناء نسخة Release/Debug قابلة للتثبيت للتجربة بدون إيقاف البناء.)*

## 3. الإشعارات الفورية الحقيقية (Push Notifications)
للحصول على إشعارات تصل والطالب قافل التطبيق/الشاشة:
- **الخيار الأول (موصى به لـ Flutter):** Firebase Cloud Messaging (FCM) — مجاني؛ يُضاف ملف `google-services.json` داخل `flutter_app/android/app/`.
- **الخيار الثاني:** OneSignal (يتطلب `ONESIGNAL_APP_ID` و`ONESIGNAL_REST_API_KEY` في الأسرار).

## 4. عقد الاتصال بـ Edge Function (`ai-assistant`)
- **Endpoint:** `POST https://yvevhugdaarzgfrshhue.supabase.co/functions/v1/ai-assistant`
- **Headers:**
  - `Authorization: Bearer <USER_SUPABASE_JWT>`
  - `apikey: <SUPABASE_PUBLISHABLE_KEY>`
  - `Content-Type: application/json`
- **Request Body:**
```json
{
  "conversation_id": "uuid-optional",
  "mode": "explain",
  "tool": null,
  "provider": "gemini",
  "model": "gemini-2.5-flash",
  "subject": "النحو",
  "faculty": "اللغة العربية",
  "academic_year": 1,
  "book_id": "uuid-optional",
  "message": "اشرح لي باب الفاعل من أوضح المسالك مع شواهد",
  "dialect": "mixed",
  "attachments": [
    { "type": "image", "mime_type": "image/jpeg", "base64": "..." }
  ],
  "use_rag": true
}
```
- **Supported Modes (`mode`):** `explain`, `summarize`, `exam`, `solve`, `research`, `review`, `plan`, `analyze_file`, `chat`.
- **Supported Tools (`tool`):** `summarizer`, `quiz_generator`, `answer_grader`, `pdf_analyzer`, `flashcards`, `mindmap`, `research_writer`, `image_explainer`, `study_planner`, `semantic_search`.
- **Response Body:**
```json
{
  "conversation_id": "uuid",
  "message_id": "uuid",
  "provider": "gemini",
  "model": "gemini-2.5-flash",
  "reply": "...",
  "citations": [
    { "book_title": "أوضح المسالك", "page_number": 42, "excerpt": "...", "similarity": 0.87 }
  ],
  "usage": { "prompt_tokens": 620, "completion_tokens": 410, "latency_ms": 1840 }
}
```
