# دليل الإدارة والتوسّع — مركز تحكم ابن الأزهر (Super Admin)

## 1. الأدوار والصلاحيات (RBAC)
في جدول `public.profiles`:
- `student`: قراءة المنهج والكتب المنشورة، استخدام المساعد الذكي ضمن الحصة اليومية، إنشاء منشورات وتعليقات وبلاغات وتذاكر دعم، وإدارة ملفه وملاحظاته الخاصة فقط.
- `moderator`: صلاحيات الطالب + مراجعة البلاغات وإخفاء/اعتماد منشورات المجتمع.
- `admin`: صلاحيات المشرف + إدارة الكتب والأقسام والمواد والإشعارات والرد على تذاكر الدعم.
- `super_admin`: كامل الصلاحيات بما فيها إدارة مزودي الذكاء الاصطناعي، الميزانيات، الحدود اليومية، سجل التدقيق (`audit_logs`)، والإضافات (`plugins_registry`).

## 2. تفعيل أول حساب Super Admin
بعد تسجيل حسابك من التطبيق (أو عبر Supabase Auth)، نفّذ SQL التالي في Supabase SQL Editor (مع استبدال البريد الإلكتروني ببريدك):
```sql
update public.profiles
set role = 'super_admin'
where id = (
  select id from auth.users where email = 'your-email@example.com' limit 1
);
```

## 3. تغيير مزود الذكاء الاصطناعي أو النموذج بدون تحديث التطبيق
من جدول `public.ai_providers` (أو من لوحة Super Admin):
- غيّر `is_default = true` على المزود المطلوب (`gemini` / `openai` / `anthropic`).
- عدّل `default_model` أو `daily_token_limit_per_user`.
- لتعطيل مزود فورًا، اجعل `is_enabled = false`.

## 4. إضافة كتب PDF للبحث الدلالي (RAG)
1. ارفع ملف PDF داخل bucket `pdfs`.
2. أضف سجل الكتاب في جدول `public.books` (`storage_path`, `faculty_id`, `year_id`, `subject_id`).
3. قسّم نص الكتاب إلى فقرات مرقّمة بالصفحة وولّد Embeddings (بأبعاد `768`) وأدخلها في `public.book_chunks`.
4. بمجرد وجود `book_chunks`، يستشهد المساعد الذكي برقم الصفحة تلقائيًا عبر الدالة `match_book_chunks` ويرفض اختراع معلومات غير موجودة في الكتاب.

## 5. النسخ الاحتياطي والاستعادة
- قاعدة البيانات: استخدم Supabase automated backups أو `pg_dump` دوري.
- ملفات الـ `platform_kv` القديمة (`v83`): محفوظة في `supabase-migration-backup/` ويمكن استيرادها أو إبقاؤها كمرجع متوازي.
