# المعمارية الشاملة لمنصة وتطبيق «ابن الأزهر | Ibn Al-Azhar» (v9.0)

## 1. مراجعة الوضع الحالي (Audit — `v83` Live Web)
المنصة الحالية تعمل بشكل حي على GitHub Pages:
- **رابط الطلاب:** `https://ibn-alazhar.github.io`
- **رابط الإدارة:** `https://ibn-alazhar.github.io/admin.html`
- **المستودع:** `ibn-alazhar/ibn-alazhar.github.io` (فرع `main`)
- **قاعدة البيانات الحالية:** Supabase (`public.platform_kv` + Storage bucket `pdfs`)
- **الهوية المعتمدة:** العنابي (`#5B1A2A`)، الذهبي (`#B89143` / `#D9B56C`)، الكريمي (`#F8F4EE`)، والأوبسيديان الداكن (`#0D0A0C` / `#171215`)، وأيقونات SVG/Material بدون إيموجي.

### ما يُحفظ كما هو دون أي فقدان
- جميع الكتب المرفوعة داخل bucket `pdfs` (مثل: *أوضح المسالك إلى ألفية بن مالك*).
- جميع البيانات الحالية داخل `platform_kv` (`main`, `students`, `sections_config`, `plugins_registry`, `community_posts`, `study_groups`, `notifications_feed`, `support_tickets`, `theme_config`, `cms_published`, `cms_history`).
- استمرار عمل موقع الويب `v83` بالتوازي مع التطبيق الأصلي دون توقف.

### نقاط القصور في `v83` التي يعالجها التطبيق الجديد
1. **عدم وجود تطبيق هاتف أصلي:** `v83` موقع PWA فقط، ولا يوفر APK/AAB أو إشعارات خلفية حقيقية (FCM/OneSignal) أو إدارة كاش أوفلاين متقدمة.
2. **الأمان وRLS:** الاعتماد الكامل على جدول `platform_kv` مفتوح بدون `Supabase Auth` يعرّض الكتابة للتعديل الخارجي. الحل: `Supabase Auth` + جداول منظمة بـ `Row Level Security (RLS)` صارم.
3. **الذكاء الاصطناعي:** لا يوجد محرك LLM حقيقي مربوط بـ Backend آمن أو قاعدة بحث دلالي (`pgvector` RAG) فوق الكتب الأزهرية المرفوعة.

---

## 2. المعمارية المستهدفة (Native Flutter + Supabase + Multi-LLM)

```
Flutter Native App (Android APK/AAB + iOS Ready)
  ├── Material 3 RTL (Light/Dark Burgundy & Gold)
  ├── Offline Cache (Books metadata, notes, last page)
  ├── Deep Links & Native Share / File & PDF Picker
  ├── Push Notifications (FCM / OneSignal ready)
  └── Secure HTTPS Client (publishable key only — ZERO AI keys!)
          │
          ▼
Supabase Backend (yvevhugdaarzgfrshhue.supabase.co)
  ├── Supabase Auth (Students / Moderators / Super Admin)
  ├── PostgreSQL + pgvector (Normalized schema + strict RLS)
  ├── Storage Buckets (pdfs, uploads, avatars)
  └── Edge Functions (Deno/TS)
        └── ai-assistant/
              ├── Auth & RBAC verification
              ├── Per-user Rate Limit & Daily Token Budget
              ├── RAG Vector Search (match_book_chunks)
              ├── 9 Specialized Al-Azhar Modes + 10 AI Tools
              ├── Multi-Provider LLM Router (Gemini / OpenAI / Anthropic)
              └── Usage, Cost & Audit Logging
```

## 3. لماذا Flutter؟
- أداء أصلي (Native ARM) وتمرير سريع جدًا — **ليس WebView**.
- دعم أصلي ممتاز للغة العربية واتجاه `RTL` والخطوط العربية.
- كود واحد يبني **Android APK / AAB** ويهيّئ المشروع بالكامل لدعم **iOS** لاحقًا.
- تكامل مباشر ورسمي مع `supabase_flutter` و`pdfx`/PDF viewer و`firebase_messaging`.

## 4. خارطة التنفيذ (10 مراحل)
1. **المراجعة والتدقيق (مكتملة):** فحص `v83` وبيانات Supabase.
2. **التصميم المعماري (مكتملة):** توثيق المعمارية، الـ API، والأمان.
3. **تطبيق Flutter الأصلي (الهيكل البرمجي جاهز هنا):** شاشات الرئيسية، الكتب، المساعد الذكي، المجتمع، ملفي.
4. **قاعدة البيانات والـ Backend (ملف SQL جاهز للتطبيق):** `001_ibn_alazhar_v90.sql`.
5. **محرك الذكاء الاصطناعي الآمن (Edge Function جاهز للنشر):** `supabase/functions/ai-assistant/index.ts`.
6. **أدوات الطالب الـ 10:** التلخيص، توليد الاختبارات، تصحيح الإجابات، تحليل PDF، البطاقات، الخرائط الذهنية، البحث العلمي، شرح الصور، خطة المذاكرة، البحث الدلالي.
7. **المجتمع والإشراف:** منشورات، تعليقات، بلاغات، صلاحيات إشرافية، ومجموعات مذاكرة.
8. **مركز التحكم (Super Admin):** إدارة الأقسام، المزودين والنماذج، الحدود اليومية، السجل الرقابي، والنسخ الاحتياطي.
9. **الاختبارات والأمان:** تفعيل RLS الفعلي + فحص الصلاحيات + اختبار كل مسار.
10. **البناء السحابي والإصدار:** GitHub Actions يبني `app-release.apk` و`app-release.aab` تلقائيًا بمجرد رفع المشروع للمستودع وإضافة الأسرار.
