/* ابن الأزهر | _ibn_alazhar — التنظيم الشامل + تبادل الخدمات + خريطة الحرم + متجر PDF المدفوع */
(function () {
  const MAIN_API = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca55602e727c';
  const STUDENTS_API = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca5b037972a0';
  const K_USAGE = 'ibn_alazhar_usage_counts_v1';
  const K_FAVS = 'ibn_alazhar_fav_services_v1';
  const K_SERVICES = 'ibn_alazhar_services_exchange_v1';
  const K_MY_PDF_ORDERS = 'ibn_alazhar_pdf_orders_local_v1';

    const LINE_ICONS = {
    study: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
    practice: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    community: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    campus: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/>',
    islamic: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    exchange: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    campusMap: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>',
    paidPdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    spark: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
  };
  function lineSvg(name, size) {
    const px = size || 16;
    const d = LINE_ICONS[name] || LINE_ICONS.spark;
    return `<svg width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0">${d}</svg>`;
  }

  const CATEGORIES = [
    { id: 'study', title: 'الدراسة والمحاضرات', desc: 'الكليات، الجدول، التقويم، المساعد الذكي', color: '#5B1A2A' },
    { id: 'practice', title: 'الاختبارات والمذاكرة', desc: 'اختبارات، بنك أسئلة، تركيز، مذاكرة جماعية', color: '#7A2E3A' },
    { id: 'community', title: 'المجتمع والخدمات', desc: 'تبادل الخدمات، تواصل، شكاوى ومقترحات', color: '#8C6226' },
    { id: 'campus', title: 'الحرم والمتجر', desc: 'متجر PDF المدفوع، إنجازاتك ومفضلتك', color: '#2F5D50' },
    { id: 'islamic', title: 'القسم الإسلامي', desc: 'القرآن الكريم، الأذكار، الأدعية، الصلاة', color: '#1F4B3F' },
  ];

  const ALL_SERVICES = [
    { id: 'faculties', cat: 'study', title: 'كليات الأزهر والمواد', sub: 'المحاضرات والملفات الدراسية', isNew: false, run: () => openModalById('facultiesModal') },
    { id: 'collegeBooks', cat: 'study', title: 'الكتب PDF', sub: 'كلية اللغة العربية · حسب الفرقة', isNew: false, run: () => window.__iaOpenCollegeBooks && window.__iaOpenCollegeBooks() },
    { id: 'flashcards', cat: 'practice', title: 'بطاقات المراجعة السريعة', sub: 'مصطلحات النحو والصرف والبلاغة والأدب', isNew: false, run: () => window.__iaOpenFlashcards && window.__iaOpenFlashcards() },
    { id: 'prosody', cat: 'study', title: 'دليل العَروض والبحور', sub: 'البحور الستة عشر والتفعيلات', isNew: false, run: () => window.__iaOpenProsody && window.__iaOpenProsody() },
    { id: 'assistant', cat: 'study', title: 'المساعد الدراسي الذكي', sub: 'ملخصات، أسئلة، قراءة PDF، بحث', isNew: false, run: () => openModalById('smartAssistantModal') },
    { id: 'schedule', cat: 'study', title: 'الجدول الدراسي', sub: 'مواعيد المحاضرات والأيام', isNew: false, run: () => openModalById('scheduleModal') },
    { id: 'calendar', cat: 'study', title: 'التقويم الدراسي', sub: 'أهم المواعيد والخطط', isNew: false, run: () => openModalById('calendarModal') },
    { id: 'exams', cat: 'study', title: 'مواعيد الامتحانات', sub: 'العد التنازلي للامتحانات', isNew: false, run: () => openModalById('examsModal') },

    { id: 'practice', cat: 'practice', title: 'اختبر نفسك', sub: 'أسئلة اختيار من متعدد وصح/خطأ', isNew: false, run: () => openModalById('practiceHubModal') },
    { id: 'campusHub', cat: 'practice', title: 'المركز الجامعي الشامل', sub: 'بنك الأسئلة، وضع الامتحان، تحدي اليوم', isNew: false, run: () => triggerCampusHub() },
    { id: 'pomodoro', cat: 'practice', title: 'رفيق التركيز (بومودورو)', sub: 'مؤقت جلسات المذاكرة والاستراحة', isNew: false, run: () => openModalById('pomodoroModal') },
    { id: 'liveStudy', cat: 'practice', title: 'يلا نذاكر سوا', sub: 'غرف صوت/فيديو للمذاكرة الجماعية', isNew: false, run: () => openModalById('liveStudyModal') },
    { id: 'glossary', cat: 'practice', title: 'قاموس المصطلحات', sub: 'شرح مبسط للمصطلحات العلمية', isNew: false, run: () => openModalById('glossaryModal') },
    { id: 'notes', cat: 'practice', title: 'ملاحظاتي السريعة', sub: 'تدوين وحفظ أفكار المذاكرة', isNew: false, run: () => openModalById('notesModal') },

    { id: 'exchange', cat: 'community', title: 'تبادل الخدمات بين الطلاب', sub: 'تصميم، ترجمة، شرح، برمجة وتقييم', isNew: true, run: () => openServicesExchange() },
    { id: 'ownerChat', cat: 'community', title: 'راسل صاحب المنصة', sub: 'شات مباشر مع إدارة المنصة', isNew: false, run: () => openModalById('ownerChatModal') },
    { id: 'feedback', cat: 'community', title: 'المقترحات والشكاوى', sub: 'أرسل ملاحظتك أو اقتراحك', isNew: false, run: () => openModalById('feedbackModal') },

    { id: 'paidPdf', cat: 'campus', title: 'متجر الكتب والمذكرات PDF', sub: 'شراء بالدفع كاش وموافقة الإدارة', isNew: true, run: () => openPaidPdfStore() },
    { id: 'dashboard', cat: 'campus', title: 'لوحة تحكم الطالب', sub: 'ملخص تقدمك وأنشطتك', isNew: false, run: () => openModalById('dashboardModal') },
    { id: 'progress', cat: 'campus', title: 'متابعة مستواي', sub: 'إنجاز المواد والاختبارات', isNew: false, run: () => openModalById('progressModal') },
    { id: 'saved', cat: 'campus', title: 'المحفوظات والمفضلة', sub: 'كل ما قمت بحفظه للعودة إليه', isNew: false, run: () => openModalById('savedHubModal') },

    { id: 'quran', cat: 'islamic', title: 'القرآن والأذكار والتسبيح', sub: 'المصحف، أذكار، أدعية، سبحة', isNew: false, run: () => switchTab('islamic') },
    { id: 'prayer', cat: 'islamic', title: 'مواقيت الصلاة', sub: 'لكل محافظات مصر بدون إنترنت', isNew: false, run: () => openModalById('prayerModal') },
  ];

  const DEFAULT_SERVICES_DATA = [
    {
      id: 'srv-seed-1',
      title: 'تصميم عروض بوربوينت وبوسترات تعليمية',
      category: 'تصميم',
      provider: 'قسم خدمات الطلاب (نموذج تجريبي)',
      price: 'متاح للاتفاق / مجاني للأبحاث البسيطة',
      desc: 'تصميم برزنتيشن مرتب للمناقشات والمشاريع الجامعية بهوية بصرية نظيفة.',
      contact: '',
      ratings: [5, 5],
      requests: []
    },
    {
      id: 'srv-seed-2',
      title: 'ترجمة ومراجعة لغوية عربي / إنجليزي / فرنسي',
      category: 'ترجمة',
      provider: 'قسم خدمات الطلاب (نموذج تجريبي)',
      price: 'حسب عدد الصفحات',
      desc: 'مساعدة في ترجمة الأبحاث وتدقيقها نحوياً وإملائياً قبل التسليم.',
      contact: '',
      ratings: [5, 4],
      requests: []
    }
  ];

  const CAMPUS_BUILDINGS = [
    { id: 'b-arabic', name: 'مبنى كلية اللغة العربية', cat: 'كليات', floor: '4 أدوار', note: 'مكاتب الأقسام، القاعات الدراسية، وشؤون الطلاب الخاصة بالكلية.', x: 64, y: 34, q: 'كلية اللغة العربية جامعة الأزهر' },
    { id: 'b-usul', name: 'مبنى كلية أصول الدين', cat: 'كليات', floor: '4 أدوار', note: 'مدرجات التفسير والحديث والعقيدة والفلسفة.', x: 32, y: 36, q: 'كلية أصول الدين جامعة الأزهر' },
    { id: 'b-sharia', name: 'مبنى كلية الشريعة والقانون', cat: 'كليات', floor: '5 أدوار', note: 'قاعات الفقه والقانون والمحكمة التدريبية.', x: 48, y: 58, q: 'كلية الشريعة والقانون جامعة الأزهر' },
    { id: 'b-lib', name: 'المكتبة المركزية', cat: 'خدمات', floor: '3 أدوار', note: 'قاعات اطلاع هادئة، أبحاث، ومراجع مطبوعة وإلكترونية.', x: 24, y: 66, q: 'المكتبة المركزية جامعة الأزهر' },
    { id: 'b-hall', name: 'المدرج الرئيسي وقاعة المؤتمرات', cat: 'مدرجات', floor: 'دور أرضي + بلكون', note: 'الندوات، المحاضرات الكبرى، والامتحانات المركزية.', x: 76, y: 62, q: 'مدرج جامعة الأزهر' },
    { id: 'b-admin', name: 'مبنى الإدارة وشؤون الطلاب', cat: 'إدارية', floor: 'دوران', note: 'استخراج الكارنيهات، الإثباتات، التحويلات، والمصروفات.', x: 50, y: 20, q: 'شؤون الطلاب جامعة الأزهر' },
    { id: 'b-mosque', name: 'مسجد الحرم الجامعي', cat: 'خدمات', floor: 'دور أرضي + مصلى طالبات', note: 'أداء الصلوات، دروس دينية، ومكان هادئ للاستراحة.', x: 50, y: 80, q: 'مسجد جامعة الأزهر' },
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  function getJson(k, fb) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fb : v; } catch { return fb; } }
  function setJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  function getStudentProfile() { return getJson('sarh_student_profile_v2', {}) || {}; }
  function toastMsg(msg) {
    if (typeof window.toast === 'function') { window.toast(msg); return; }
    let t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:200;background:#240D14;color:#FAF6F1;padding:10px 18px;border-radius:14px;font-size:12px;font-weight:700;box-shadow:0 12px 28px rgba(0,0,0,.35);border:1px solid #C8A25A;';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  function recordUsage(serviceId) {
    const u = getJson(K_USAGE, {});
    u[serviceId] = (u[serviceId] || 0) + 1;
    setJson(K_USAGE, u);
    renderHomeHubBar();
  }
  function toggleFav(serviceId) {
    let favs = getJson(K_FAVS, []);
    if (!Array.isArray(favs)) favs = [];
    if (favs.includes(serviceId)) { favs = favs.filter(x => x !== serviceId); toastMsg('تمت الإزالة من المفضلة'); }
    else { favs.unshift(serviceId); toastMsg('تم الحفظ في مفضلتك ✓'); }
    setJson(K_FAVS, favs);
    renderHomeHubBar();
  }
  function isFav(id) {
    const favs = getJson(K_FAVS, []);
    return Array.isArray(favs) && favs.includes(id);
  }
  function openModalById(id) {
    const el = document.getElementById(id);
    if (!el) return;
    closeDrawerIfOpen();
    el.classList.remove('hidden');
    if (!el.classList.contains('flex')) el.classList.add('flex');
  }
  function closeDrawerIfOpen() {
    const btn = document.getElementById('closeDrawerBtn');
    if (btn) btn.click();
  }
  function switchTab(name) {
    closeDrawerIfOpen();
    const btn = document.querySelector(`[data-tab="${name}"], [data-nav="${name}"]`);
    if (btn) btn.click();
  }
  function triggerCampusHub() {
    closeDrawerIfOpen();
    const el = document.getElementById('openCampusHubBtn') || document.querySelector('[data-open-campus-hub]');
    if (el) el.click();
    else toastMsg('المركز الجامعي متاح من زر «أدوات الطالب»');
  }
  function launchService(id) {
    const svc = ALL_SERVICES.find(s => s.id === id);
    if (!svc) return;
    recordUsage(id);
    svc.run();
  }

  // ---------- Inject clean styles ----------
  const style = document.createElement('style');
  style.textContent = `
    .p36-shell { font-family: 'Alexandria', system-ui, sans-serif; }
    .p36-card { background: var(--surface, #FFFDFB); border: 1px solid var(--border, #E8DDD4); border-radius: 18px; transition: transform .15s ease, border-color .15s ease, box-shadow .15s ease; }
    .p36-card:hover { transform: translateY(-1px); border-color: #C8A25A; box-shadow: none; }
    .p36-modal { position: fixed; inset: 0; z-index: 95; background: var(--bg, #FAF6F1); display: none; flex-direction: column; height: 100dvh; overflow: hidden; }
    .p36-modal.open { display: flex; }
    .p36-head { background: #5B1A2A; color: #FFFBF4; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 1px solid rgba(217,181,108,.35); flex-shrink: 0; }
    .p36-body { flex: 1; overflow-y: auto; padding: 16px; max-width: 960px; width: 100%; margin: 0 auto; }
    .p36-pill { font-size: 11px; font-weight: 700; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--border, #E8DDD4); background: var(--surface, #FFFDFB); color: var(--text, #240D14); white-space: nowrap; cursor: pointer; }
    .p36-pill.active { background: #5B1A2A; color: #FAF6F1; border-color: #5B1A2A; }
    .p36-btn-gold { background: #C8A25A; color: #240D14; font-weight: 800; border-radius: 14px; padding: 10px 16px; font-size: 13px; border: none; cursor: pointer; }
    .p36-btn-burg { background: #5B1A2A; color: #FAF6F1; font-weight: 700; border-radius: 14px; padding: 10px 16px; font-size: 13px; border: none; cursor: pointer; }
    .p36-badge-new { font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: rgba(200,162,90,.2); color: #8C6226; }
  `;
  document.head.appendChild(style);

  // ---------- 1. Home Organized Hub Bar (Global Search + Most Used + Recently Added + 5 Categories + Favs) ----------
  function ensureHomeHubContainer() {
    let box = document.getElementById('p36HomeHub');
    if (box) return box;
    const viewHome = document.getElementById('view-home') || document.querySelector('[data-view="home"]');
    if (!viewHome) return null;
    box = document.createElement('section');
    box.id = 'p36HomeHub';
    box.className = 'p36-shell space-y-3 mb-4';
    viewHome.insertBefore(box, viewHome.firstChild);
    return box;
  }

  function renderHomeHubBar() {
    const box = ensureHomeHubContainer();
    if (!box) return;
    const usage = getJson(K_USAGE, {});
    const favIds = getJson(K_FAVS, []);
    const mostUsed = ALL_SERVICES.slice().sort((a, b) => (usage[b.id] || 0) - (usage[a.id] || 0)).slice(0, 4);
    const defaultTop = ['faculties', 'assistant', 'exchange', 'paidPdf'];
    const topList = Object.keys(usage).length ? mostUsed : defaultTop.map(id => ALL_SERVICES.find(s => s.id === id)).filter(Boolean);
    const newlyAdded = ALL_SERVICES.filter(s => s.isNew);
    const favList = (Array.isArray(favIds) ? favIds : []).map(id => ALL_SERVICES.find(s => s.id === id)).filter(Boolean).slice(0, 6);

    box.innerHTML = `
      <div class="p36-card p-2.5 space-y-2">
        <div class="relative">
          <input id="p36GlobalSearch" type="search" placeholder="ابحث عن أي خدمة أو قسم..." class="w-full px-3.5 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs font-medium focus:outline-none focus:border-[#C8A25A]" />
          <div id="p36SearchResults" class="hidden mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5"></div>
        </div>
        <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${CATEGORIES.map(c => `
            <button type="button" data-p36-cat="${c.id}" class="p36-pill shrink-0 flex items-center gap-1.5" style="padding:6px 12px;font-size:12.5px">
              <span class="text-[#5B1A2A] dark:text-[#E7C885] inline-flex">${lineSvg(c.id, 13)}</span>
              <span>${esc(c.title)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      ${favList.length ? `
      <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 px-0.5">
        ${favList.map(s => `<button type="button" data-p36-go="${s.id}" class="p36-pill active shrink-0" style="padding:6px 12px;font-size:12.5px">★ ${esc(s.title)}</button>`).join('')}
      </div>` : ''}

      <div class="space-y-1.5">
        <div class="flex items-center justify-between px-1">
          <h3 class="text-[11px] font-extrabold text-[#5B1A2A] dark:text-[#E7C885]">أقسام جديدة</h3>
          <button type="button" data-p36-all="1" class="text-[11px] font-bold text-[#C8A25A]">كل الأقسام ←</button>
        </div>
        <div class="grid ${newlyAdded.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-2">
          ${newlyAdded.map(s => `
            <button type="button" data-p36-go="${s.id}" class="p36-card px-2 py-3 text-center flex flex-col items-center justify-center gap-1.5">
              <span class="w-10 h-10 rounded-xl inline-flex items-center justify-center" style="background:rgba(91,26,42,.06);color:#5B1A2A;border:1px solid rgba(91,26,42,.12)">${lineSvg(s.id, 20)}</span>
              <span class="text-[12.5px] font-bold leading-snug">${esc(s.title.replace(' بين الطلاب','').replace('الكتب والمذكرات ','').replace(' الجامعي',''))}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const sInput = box.querySelector('#p36GlobalSearch');
    const sRes = box.querySelector('#p36SearchResults');
    if (sInput && sRes) {
      sInput.addEventListener('input', () => {
        const q = sInput.value.trim().toLowerCase();
        if (!q) { sRes.classList.add('hidden'); sRes.innerHTML = ''; return; }
        const matches = ALL_SERVICES.filter(s => `${s.title} ${s.sub}`.toLowerCase().includes(q));
        sRes.classList.remove('hidden');
        sRes.innerHTML = matches.length
          ? matches.map(s => `<button type="button" data-p36-go="${s.id}" class="p36-card p-2.5 text-right flex items-center justify-between gap-2"><div><div class="text-xs font-bold">${esc(s.title)}</div><div class="text-[10px] text-[var(--muted)]">${esc(s.sub)}</div></div><span class="text-[#C8A25A] text-xs font-bold">فتح</span></button>`).join('')
          : `<div class="text-xs text-[var(--muted)] p-2">لا توجد نتائج مطابقة لـ «${esc(q)}»</div>`;
      });
    }
  }

  // ---------- 2. Unified Category Modal ----------
  function ensureModal(id, title, subtitle) {
    let m = document.getElementById(id);
    if (m) return m;
    m = document.createElement('div');
    m.id = id;
    m.className = 'p36-modal p36-shell';
    m.innerHTML = `
      <div class="p36-head">
        <div class="min-w-0">
          <div class="font-extrabold text-sm sm:text-base truncate" data-p36-title>${esc(title)}</div>
          <div class="text-[10px] text-[#E7C885] truncate" data-p36-sub>${esc(subtitle || '')}</div>
        </div>
        <button type="button" data-p36-close="${id}" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold shrink-0">الرئيسية ✕</button>
      </div>
      <div class="p36-body space-y-4" data-p36-content></div>
    `;
    document.body.appendChild(m);
    return m;
  }

  function openCategoryHub(catId) {
    const m = ensureModal('unifiedHubModal', 'تصنيفات المنصة الموحّدة', 'كل أقسام ابن الأزهر مرتبة بدون تكرار');
    m.classList.add('open');
    const body = m.querySelector('[data-p36-content]');
    const active = catId || 'all';
    const shown = active === 'all' ? ALL_SERVICES : ALL_SERVICES.filter(s => s.cat === active);
    body.innerHTML = `
      <div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button type="button" data-p36-filter="all" class="p36-pill ${active === 'all' ? 'active' : ''}">الكل (${ALL_SERVICES.length})</button>
        ${CATEGORIES.map(c => `<button type="button" data-p36-filter="${c.id}" class="p36-pill ${active === c.id ? 'active' : ''}">${esc(c.title)}</button>`).join('')}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${shown.map(s => `
          <div class="p36-card p-3.5 flex items-center justify-between gap-3">
            <button type="button" data-p36-go="${s.id}" class="text-right flex-1 min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-sm font-extrabold truncate">${esc(s.title)}</span>
                ${s.isNew ? '<span class="p36-badge-new">جديد</span>' : ''}
              </div>
              <div class="text-[11px] text-[var(--muted)] mt-0.5">${esc(s.sub)}</div>
            </button>
            <button type="button" data-p36-fav="${s.id}" aria-label="حفظ في المفضلة" class="w-9 h-9 rounded-xl border border-[var(--border)] flex items-center justify-center text-base shrink-0 ${isFav(s.id) ? 'text-[#C8A25A]' : 'text-[var(--muted)]'}">${isFav(s.id) ? '★' : '☆'}</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ---------- 3. Student Services Exchange ----------
  function getServicesData() {
    const saved = getJson(K_SERVICES, null);
    if (Array.isArray(saved) && saved.length) return saved;
    setJson(K_SERVICES, DEFAULT_SERVICES_DATA);
    return DEFAULT_SERVICES_DATA.slice();
  }
  function avgRating(arr) {
    if (!Array.isArray(arr) || !arr.length) return 'جديد';
    const avg = arr.reduce((a, b) => a + Number(b || 0), 0) / arr.length;
    return `★ ${avg.toFixed(1)} (${arr.length})`;
  }
  function openServicesExchange(activeCat) {
    const m = ensureModal('servicesExchangeModal', 'نظام تبادل الخدمات بين الطلاب', 'قدّم مهارتك • اطلب خدمة • قيّم مقدم الخدمة');
    m.classList.add('open');
    const body = m.querySelector('[data-p36-content]');
    const cat = activeCat || 'الكل';
    const cats = ['الكل', 'تصميم', 'ترجمة', 'شرح مادة', 'برمجة', 'أخرى'];
    const all = getServicesData();
    const list = cat === 'الكل' ? all : all.filter(x => x.category === cat);

    body.innerHTML = `
      <form id="p36NewServiceForm" class="p36-card p-4 space-y-3">
        <div class="text-sm font-extrabold text-[#5B1A2A]">أضف خدمتك لتبادلها مع زملائك</div>
        <p class="text-[11px] font-bold text-[#8C6226]">ملاحظة: يُمنع بيع أو نشر المذكرات أو الكتب هنا — ذلك حصري لإدارة المنصة.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input id="p36SrvTitle" required placeholder="عنوان الخدمة (مثال: شرح نحو أو تصميم غلاف)" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs sm:text-sm" />
          <select id="p36SrvCat" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs sm:text-sm font-bold">
            <option value="تصميم">تصميم</option>
            <option value="ترجمة">ترجمة</option>
            <option value="شرح مادة">شرح مادة</option>
            <option value="برمجة">برمجة</option>
            <option value="أخرى">أخرى</option>
          </select>
          <input id="p36SrvPrice" placeholder="المقابل (مثال: مجاناً / 50 ج.م)" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs sm:text-sm" />
          <input id="p36SrvContact" placeholder="رقم التواصل أو واتساب (اختياري)" dir="ltr" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs sm:text-sm text-right" />
          <textarea id="p36SrvDesc" rows="2" placeholder="وصف مختصر لما تقدمه..." class="sm:col-span-2 px-3.5 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs sm:text-sm"></textarea>
        </div>
        <button type="submit" class="p36-btn-gold w-full sm:w-auto">نشر الخدمة</button>
      </form>

      <div class="flex gap-2 overflow-x-auto no-scrollbar">
        ${cats.map(c => `<button type="button" data-p36-srvcat="${c}" class="p36-pill ${c === cat ? 'active' : ''}">${c}</button>`).join('')}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${list.map(s => `
          <div class="p36-card p-4 space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-sm font-extrabold">${esc(s.title)}</div>
                <div class="text-[11px] text-[var(--muted)]">${esc(s.provider)} • ${esc(s.category)}</div>
              </div>
              <span class="text-[11px] font-extrabold text-[#8C6226] shrink-0">${avgRating(s.ratings)}</span>
            </div>
            <p class="text-xs text-[var(--muted)] leading-relaxed">${esc(s.desc || '')}</p>
            <div class="text-[11px] font-bold text-[#5B1A2A]">المقابل: ${esc(s.price || 'بالاتفاق')}</div>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button type="button" data-p36-srvreq="${s.id}" class="p36-btn-burg text-xs py-2 px-3">طلب الخدمة</button>
              <button type="button" data-p36-srvrate="${s.id}" class="p36-pill text-xs">قيّم مقدم الخدمة ★</button>
              ${s.contact ? `<a href="https://wa.me/2${esc(s.contact.replace(/\D/g, '').replace(/^2/, ''))}" target="_blank" class="p36-pill text-xs text-emerald-700 border-emerald-300">واتساب</a>` : ''}
            </div>
          </div>
        `).join('') || '<div class="p36-card p-6 text-center text-xs text-[var(--muted)] sm:col-span-2">لا توجد خدمات في هذا التصنيف حالياً.</div>'}
      </div>
    `;

    body.querySelector('#p36NewServiceForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const stu = getStudentProfile();
      const arr = getServicesData();
      arr.unshift({
        id: 'srv-' + Date.now(),
        title: body.querySelector('#p36SrvTitle').value.trim(),
        category: body.querySelector('#p36SrvCat').value,
        provider: stu.name || 'طالب بالأزهر',
        price: body.querySelector('#p36SrvPrice').value.trim() || 'بالاتفاق',
        contact: body.querySelector('#p36SrvContact').value.trim(),
        desc: body.querySelector('#p36SrvDesc').value.trim(),
        ratings: [],
        requests: []
      });
      setJson(K_SERVICES, arr);
      toastMsg('تمت إضافة خدمتك بنجاح ✓');
      openServicesExchange(cat);
    });
  }

  // ---------- 4. Campus Map ----------
  function openCampusMap(selectedId, filterCat) {
    const m = ensureModal('campusMapModal', 'خريطة الحرم الجامعي', 'حدد مباني الكليات والمدرجات والخدمات');
    m.classList.add('open');
    const body = m.querySelector('[data-p36-content]');
    const cat = filterCat || 'الكل';
    const cats = ['الكل', 'كليات', 'مدرجات', 'إدارية', 'خدمات'];
    const shown = cat === 'الكل' ? CAMPUS_BUILDINGS : CAMPUS_BUILDINGS.filter(b => b.cat === cat);
    const active = CAMPUS_BUILDINGS.find(b => b.id === selectedId) || shown[0] || CAMPUS_BUILDINGS[0];

    body.innerHTML = `
      <div class="flex gap-2 overflow-x-auto no-scrollbar">
        ${cats.map(c => `<button type="button" data-p36-mapcat="${c}" class="p36-pill ${c === cat ? 'active' : ''}">${c}</button>`).join('')}
      </div>

      <div class="p36-card p-3 overflow-hidden">
        <div class="relative w-full rounded-2xl overflow-hidden" style="height:260px;background:linear-gradient(135deg,#F3EBE6 0%,#E8DCD4 100%);border:1px solid #DECFC6;">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="w-full h-full">
            <path d="M0 50 L100 50 M50 0 L50 100" stroke="#D5C2B7" stroke-width="2.5" stroke-dasharray="3 2" />
            <circle cx="50" cy="50" r="14" fill="#D7E6DF" stroke="#6E9987" stroke-width="1" />
            <rect x="6" y="8" width="18" height="18" rx="4" fill="#E3D2C9" />
            <rect x="76" y="8" width="18" height="18" rx="4" fill="#E3D2C9" />
          </svg>
          ${shown.map(b => `
            <button type="button" data-p36-mappin="${b.id}" title="${esc(b.name)}" style="position:absolute;left:${b.x}%;top:${b.y}%;transform:translate(-50%,-50%);" class="px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-md transition ${active && active.id === b.id ? 'bg-[#5B1A2A] text-[#F0D594] scale-110 z-10' : 'bg-white text-[#5B1A2A] border border-[#C8A25A]'}">${esc(b.name.replace('مبنى ', ''))}</button>
          `).join('')}
        </div>
      </div>

      ${active ? `
      <div class="p36-card p-4 space-y-2 border-r-4" style="border-right-color:#C8A25A;">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-sm font-extrabold text-[#5B1A2A]">${esc(active.name)}</div>
            <div class="text-[11px] text-[var(--muted)]">${esc(active.cat)} • ${esc(active.floor)}</div>
          </div>
          <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(active.q)}" target="_blank" class="p36-btn-gold text-xs py-2 px-3">افتح في خرائط جوجل ↗</a>
        </div>
        <p class="text-xs text-[var(--muted)]">${esc(active.note)}</p>
      </div>` : ''}

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${shown.map(b => `
          <button type="button" data-p36-mappin="${b.id}" class="p36-card p-3 text-right ${active && active.id === b.id ? 'border-[#5B1A2A]' : ''}">
            <div class="text-xs font-extrabold">${esc(b.name)}</div>
            <div class="text-[10px] text-[var(--muted)] mt-0.5">${esc(b.cat)} • ${esc(b.floor)}</div>
          </button>
        `).join('')}
      </div>
    `;
  }

  // ---------- 5. Paid PDF Store (Cash Payment + Proof + Admin Approval) ----------
  async function openPaidPdfStore() {
    const m = ensureModal('paidPdfStoreModal', 'متجر الكتب والمذكرات PDF', 'اطلب المذكرة ← حوّل كاش ← موافقة الإدارة ← فتح الـ PDF');
    m.classList.add('open');
    const body = m.querySelector('[data-p36-content]');
    body.innerHTML = `<div class="p36-card p-6 text-center text-xs text-[var(--muted)]">جاري تحميل الكتب والمذكرات المتاحة...</div>`;

    let books = [];
    let allOrders = [];
    const stu = getStudentProfile();
    const myPhone = (stu.phone || '').replace(/\D/g, '');
    try {
      const [mr, sr] = await Promise.all([
        fetch(MAIN_API + '?t=' + Date.now(), { cache: 'no-store' }),
        fetch(STUDENTS_API + '?t=' + Date.now(), { cache: 'no-store' }),
      ]);
      if (mr.ok) {
        const md = (await mr.json()).data || {};
        books = Array.isArray(md.paidBooks) ? md.paidBooks : [];
      }
      if (sr.ok) {
        const sd = (await sr.json()).data || {};
        allOrders = Array.isArray(sd.pdfOrders) ? sd.pdfOrders : [];
      }
    } catch {}

    const localIds = getJson(K_MY_PDF_ORDERS, []);
    const myOrders = allOrders.filter(o => (myPhone && o.studentPhone === myPhone) || localIds.includes(o.id));

    if (!books.length) {
      body.innerHTML = `
        <div class="p36-card p-6 text-center space-y-2">
          <div class="text-sm font-extrabold text-[#5B1A2A]">لا توجد مذكرات مدفوعة مضافة حالياً</div>
          <p class="text-xs text-[var(--muted)]">يتم إضافة الكتب والمذكرات الـ PDF وأرقام الدفع الكاش من لوحة الإدارة.</p>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div class="p36-card p-3.5 text-xs text-[var(--muted)] leading-relaxed bg-[#C8A25A]/10 border-[#C8A25A]/40">
        <b class="text-[#5B1A2A]">طريقة الشراء:</b> اختر المذكرة ← حوّل المبلغ على رقم الكاش الظاهر ← اضغط «أنا دفعت» واكتب رقم المرسل/المرجع (وأرفق سكرين التحويل للمعاينة) ← بمجرد موافقة الإدارة يتفتح لك ملف الـ PDF مباشرة هنا.
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="p36PdfGrid">
        ${books.map(b => {
          const ord = myOrders.find(o => o.bookId === b.id);
          let actionHtml = `<button type="button" data-p36-buy="${b.id}" class="p36-btn-gold w-full text-xs">شراء وتحويل كاش (${esc(b.price)} ج.م)</button>`;
          if (ord && ord.status === 'approved') {
            actionHtml = `<div class="flex gap-2"><button type="button" data-p36-viewpdf="${esc(b.url)}" data-p36-viewtitle="${esc(b.title)}" class="p36-btn-burg flex-1 text-xs">✅ قراءة المذكرة جوه المنصة</button><a href="${esc(b.url)}" target="_blank" class="p36-pill text-xs flex items-center">تحميل ↗</a></div>`;
          } else if (ord && ord.status === 'pending') {
            actionHtml = `<div class="rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold p-2.5 text-center">⏳ طلبك قيد مراجعة الإدارة (${esc(ord.txRef || 'مرجع مسجل')})</div>`;
          } else if (ord && ord.status === 'rejected') {
            actionHtml = `<div class="space-y-1.5"><div class="text-[11px] font-bold text-rose-700 text-center">تم رفض الطلب السابق — تأكد من التحويل وأعد الإرسال.</div><button type="button" data-p36-buy="${b.id}" class="p36-btn-gold w-full text-xs">إعادة تقديم الطلب</button></div>`;
          }
          return `
            <div class="p36-card p-4 space-y-2.5 flex flex-col justify-between">
              <div class="space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <div class="text-sm font-extrabold text-[#5B1A2A]">${esc(b.title)}</div>
                  <span class="px-2 py-0.5 rounded-lg bg-[#5B1A2A]/10 text-[#5B1A2A] text-xs font-extrabold shrink-0">${esc(b.price)} ج.م</span>
                </div>
                <p class="text-xs text-[var(--muted)]">${esc(b.desc || 'كتاب / مذكرة PDF كاملة')}</p>
                <div class="text-[11px] font-bold text-[#2F5D50] flex items-center justify-between bg-[var(--surface-alt)] rounded-xl px-3 py-1.5">
                  <span dir="ltr">رقم الكاش: ${esc(b.cashNumber || 'يُحدد من الإدارة')}</span>
                  ${b.cashNumber ? `<button type="button" data-p36-copy="${esc(b.cashNumber)}" class="text-[#C8A25A] font-extrabold text-[11px]">نسخ</button>` : ''}
                </div>
              </div>
              ${actionHtml}
            </div>
          `;
        }).join('')}
      </div>
      <div id="p36BuyFormWrap"></div>
    `;

    body.querySelectorAll('[data-p36-buy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const b = books.find(x => x.id === btn.dataset.p36Buy);
        if (!b) return;
        const wrap = body.querySelector('#p36BuyFormWrap');
        wrap.innerHTML = `
          <form id="p36OrderForm" class="p36-card p-4 space-y-3 border-2 border-[#C8A25A]">
            <div class="text-sm font-extrabold text-[#5B1A2A]">تأكيد دفع: ${esc(b.title)} (${esc(b.price)} ج.م)</div>
            <div class="text-xs text-[var(--muted)]">حوّل المبلغ على رقم الكاش: <b dir="ltr">${esc(b.cashNumber)}</b> ثم أكمل البيانات:</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input id="p36OrdName" required value="${esc(stu.name || '')}" placeholder="اسمك الثلاثي" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
              <input id="p36OrdPhone" required value="${esc(stu.phone || '')}" dir="ltr" placeholder="رقم هاتفك المسجل" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs text-right" />
              <input id="p36OrdSender" required dir="ltr" placeholder="الرقم الذي حوّلت منه الكاش" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs text-right" />
              <input id="p36OrdRef" placeholder="رقم العملية / ملاحظة إثبات الدفع" class="px-3.5 py-2.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-[#5B1A2A]">إرفاق سكرين شوت التحويل (اختياري للمعاينة والإرسال):</label>
              <input id="p36OrdShot" type="file" accept="image/*" class="text-xs" />
              <img id="p36OrdShotPrev" class="hidden max-h-40 rounded-xl border border-[var(--border)]" alt="معاينة التحويل" />
              <p class="text-[10px] text-[var(--muted)]">ملاحظة: يتم حفظ بيانات الطلب ورقم المرجع في الإدارة فوراً، ولو أردت إرسال صورة السكرين مباشرة يمكنك فتح «راسل صاحب المنصة» أو واتساب بعد الإرسال.</p>
            </div>
            <div class="flex gap-2">
              <button type="submit" id="p36OrdSubmit" class="p36-btn-gold flex-1">أنا دفعت — إرسال الطلب للمراجعة</button>
              <button type="button" id="p36OrdCancel" class="p36-pill">إلغاء</button>
            </div>
          </form>
        `;
        wrap.scrollIntoView({ behavior: 'smooth' });
        const shotIn = wrap.querySelector('#p36OrdShot');
        const shotPrev = wrap.querySelector('#p36OrdShotPrev');
        let shotName = '';
        shotIn.addEventListener('change', () => {
          const f = shotIn.files && shotIn.files[0];
          if (!f) return;
          shotName = f.name;
          const r = new FileReader();
          r.onload = () => { shotPrev.src = r.result; shotPrev.classList.remove('hidden'); };
          r.readAsDataURL(f);
        });
        wrap.querySelector('#p36OrdCancel').addEventListener('click', () => { wrap.innerHTML = ''; });
        wrap.querySelector('#p36OrderForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const sub = wrap.querySelector('#p36OrdSubmit');
          sub.disabled = true; sub.textContent = 'جاري إرسال الطلب...';
          try {
            const sr = await fetch(STUDENTS_API + '?t=' + Date.now(), { cache: 'no-store' });
            const sd = sr.ok ? ((await sr.json()).data || {}) : {};
            const students = Array.isArray(sd.students) ? sd.students : [];
            const messages = Array.isArray(sd.messages) ? sd.messages : [];
            const chats = Array.isArray(sd.chats) ? sd.chats : [];
            const pdfOrders = Array.isArray(sd.pdfOrders) ? sd.pdfOrders : [];
            const order = {
              id: 'ord-' + Date.now(),
              bookId: b.id,
              bookTitle: b.title,
              price: b.price,
              studentName: wrap.querySelector('#p36OrdName').value.trim(),
              studentPhone: wrap.querySelector('#p36OrdPhone').value.trim().replace(/\D/g, ''),
              senderWallet: wrap.querySelector('#p36OrdSender').value.trim(),
              txRef: wrap.querySelector('#p36OrdRef').value.trim(),
              screenshotName: shotName,
              status: 'pending',
              createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
            };
            pdfOrders.unshift(order);
            const putRes = await fetch(STUDENTS_API, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: 'sarh_alarabiya_students', data: { students, messages, chats, pdfOrders } })
            });
            if (!putRes.ok) throw new Error('HTTP ' + putRes.status);
            const loc = getJson(K_MY_PDF_ORDERS, []);
            loc.unshift(order.id);
            setJson(K_MY_PDF_ORDERS, loc);
            toastMsg('تم إرسال طلبك للإدارة بنجاح — سيتم فتح الـ PDF فور الموافقة ✓');
            openPaidPdfStore();
          } catch (err) {
            sub.disabled = false; sub.textContent = 'أنا دفعت — إرسال الطلب للمراجعة';
            toastMsg('تعذّر إرسال الطلب، حاول مرة أخرى.');
          }
        });
      });
    });
  }

  // ---------- 6. Inject quick links into sideDrawer ----------
  function injectDrawerLinks() {
    const drawer = document.getElementById('sideDrawer');
    if (!drawer || document.getElementById('p36DrawerGroup')) return;
    const grp = document.createElement('div');
    grp.id = 'p36DrawerGroup';
    grp.className = 'p36-shell mt-5 pt-4 border-t-2 border-[#C8A25A]/35 space-y-2';
    grp.innerHTML = `
      <div class="text-[10px] font-extrabold tracking-widest text-[#C8A25A] px-2">الأقسام الجديدة والموحدة</div>
      <button type="button" data-p36-all="1" class="w-full px-3 py-2.5 rounded-xl surface-alt text-sm font-bold text-right flex items-center justify-between hover:border-[#C8A25A] transition"><span>تصنيفات المنصة الموحّدة (الكل)</span><span class="text-xs text-[#C8A25A]">←</span></button>
      <button type="button" data-p36-go="exchange" class="w-full px-3 py-2.5 rounded-xl surface-alt text-sm font-bold text-right flex items-center justify-between hover:border-[#C8A25A] transition"><span>تبادل الخدمات بين الطلاب</span><span class="p36-badge-new">جديد</span></button>
      <button type="button" data-p36-go="paidPdf" class="w-full px-3 py-2.5 rounded-xl surface-alt text-sm font-bold text-right flex items-center justify-between hover:border-[#C8A25A] transition"><span>متجر الكتب والمذكرات PDF</span><span class="p36-badge-new">جديد</span></button>
      <div class="pt-3 mt-3 border-t border-[var(--border)]">
        <div class="text-[10px] font-extrabold tracking-widest text-[var(--muted)] px-2 mb-2">عن المنصة والسياسات</div>
        <button type="button" data-p36-openinfo="about" class="w-full px-3 py-2.5 rounded-xl surface-alt text-xs font-bold text-[var(--muted)] text-right flex items-center justify-between hover:border-[#C8A25A] transition"><span>عن المنصة • الخصوصية • الشروط • الأسئلة</span><span class="text-xs text-[#C8A25A]">←</span></button>
      </div>
    `;
    const scrollBody = drawer.querySelector('.overflow-y-auto');
    (scrollBody || drawer).appendChild(grp);
  }

  
  // ---------- 7. Official Pre-Launch Info Pages (About / Contact / Privacy / Terms / FAQ) ----------
  function openInfoPages(tab) {
    const active = tab || 'about';
    const m = ensureModal('p36InfoPagesModal', 'عن منصة ابن الأزهر والسياسات', 'من نحن • تواصل • الخصوصية • الشروط • الأسئلة الشائعة');
    m.classList.add('open');
    const tabs = [
      { id: 'about', label: 'من نحن' },
      { id: 'contact', label: 'تواصل معنا' },
      { id: 'privacy', label: 'سياسة الخصوصية' },
      { id: 'terms', label: 'شروط الاستخدام' },
      { id: 'faq', label: 'الأسئلة الشائعة' },
      { id: 'changelog', label: 'تحديثات المنصة' },
      { id: 'rate', label: 'تقييم / بلاغ' },
    ];
    const content = {
      about: `<div class="p36-card p-5 space-y-2.5 text-sm leading-relaxed">
        <h3 class="font-bold text-[#5B1A2A] dark:text-[#E7C885] text-base">عن منصة «ابن الأزهر | _ibn_alazhar»</h3>
        <p class="text-[var(--muted)]">منصة تعليمية جامعية عربية تهدف لتجميع المحاضرات والملخصات وأدوات المذاكرة والتواصل الطلابي والقسم الإسلامي في مكان واحد بسيط ومنظم يليق بطلاب الأزهر الشريف.</p>
        <p class="text-[var(--muted)]">المنصة تبدأ حالياً بكلية اللغة العربية، ومصممة للتوسع لاستقبال باقي كليات الأزهر والجامعات تدريجياً.</p>
      </div>`,
      contact: `<div class="p36-card p-5 space-y-3 text-sm leading-relaxed">
        <h3 class="font-bold text-[#5B1A2A] dark:text-[#E7C885] text-base">تواصل مع إدارة المنصة</h3>
        <p class="text-[var(--muted)]">لأي استفسار، اقتراح، بلاغ عن خطأ، أو تفعيل طلب مذكرة PDF، يمكنك مراسلتنا مباشرة عبر الشات الداخلي في المنصة.</p>
        <button type="button" data-p36-go="ownerChat" class="p36-btn-gold">افتح شات «راسل صاحب المنصة»</button>
      </div>`,
      privacy: `<div class="p36-card p-5 space-y-2.5 text-sm leading-relaxed">
        <h3 class="font-bold text-[#5B1A2A] dark:text-[#E7C885] text-base">سياسة الخصوصية وحماية البيانات</h3>
        <ul class="list-disc pr-5 space-y-1.5 text-[var(--muted)] text-xs sm:text-sm">
          <li>يُحفظ ملف الطالب وتفضيلاته وملاحظاته ومفضلته محلياً على جهازه (localStorage) لتسريع التجربة.</li>
          <li>عند تسجيل الطالب أو إرسال رسالة/طلب، تُحفظ بيانات التواصل الأساسية (الاسم، الهاتف، الفرقة، المحافظة) لتمكين الإدارة من المتابعة والرد.</li>
          <li>لا يتم بيع بيانات الطلاب أو مشاركتها مع أي جهة إعلانية.</li>
          <li>يُرجى عدم إدخال أي كلمات مرور بنكية أو بيانات حساسة في نماذج الرسائل أو الشات.</li>
        </ul>
      </div>`,
      terms: `<div class="p36-card p-5 space-y-2.5 text-sm leading-relaxed">
        <h3 class="font-bold text-[#5B1A2A] dark:text-[#E7C885] text-base">شروط الاستخدام</h3>
        <ul class="list-disc pr-5 space-y-1.5 text-[var(--muted)] text-xs sm:text-sm">
          <li>تُستخدم المنصة لأغراض تعليمية وأكاديمية محترمة فقط.</li>
          <li>يحظر نشر محتوى مسيء أو مخالف لحقوق الملكية الفكرية للكتب والمذكرات.</li>
          <li>في متجر الـ PDF المدفوع، يُفتح الملف للطالب بعد التحقق من التحويل وموافقة الإدارة.</li>
          <li>يحق لإدارة المنصة حذف أي خدمة أو تعليق مخالف للحفاظ على جودة المجتمع الطلابي.</li>
        </ul>
      </div>`,
      faq: `<div class="space-y-2.5 text-xs sm:text-sm">
        <div class="p36-card p-4"><div class="font-bold text-[#5B1A2A] dark:text-[#E7C885]">إزاي أفتح ملف PDF أو تسجيل صوتي؟</div><p class="text-[var(--muted)] mt-1">اضغط على المحاضرة وسيفتح ملف الـ PDF أو المشغل الصوتي مباشرة جوه المنصة.</p></div>
        <div class="p36-card p-4"><div class="font-bold text-[#5B1A2A] dark:text-[#E7C885]">هل مواقيت الصلاة شغالة بدون إنترنت؟</div><p class="text-[var(--muted)] mt-1">نعم، محسوبة محلياً لكل محافظات مصر الـ 27 بدون الحاجة للإنترنت.</p></div>
        <div class="p36-card p-4"><div class="font-bold text-[#5B1A2A] dark:text-[#E7C885]">إزاي أتابع رد صاحب المنصة على رسالتي؟</div><p class="text-[var(--muted)] mt-1">افتح «راسل صاحب المنصة» وفعّل زر الإشعارات، وستجد آخر محادثتك محفوظة تلقائياً في أي وقت.</p></div>
        <div class="p36-card p-4"><div class="font-bold text-[#5B1A2A] dark:text-[#E7C885]">إزاي أشتري مذكرة PDF من المتجر؟</div><p class="text-[var(--muted)] mt-1">حوّل المبلغ على رقم الكاش الظاهر، واضغط «أنا دفعت» وأرسل بيانات التحويل، وبمجرد موافقة الإدارة يتفتح لك زر قراءة المذكرة جوه المنصة.</p></div>
      </div>`,
      changelog: `<div class="space-y-2.5 text-xs sm:text-sm">
        <div class="p36-card p-4"><div class="font-bold text-[#5B1A2A] dark:text-[#E7C885]">الإصدار v40 — الهوية النهائية والجاهزية</div><p class="text-[var(--muted)] mt-1">خط Alexandria، تصميم Flat بالأبيض العاجي والعنابي والذهبي، ضغط الأيقونة بنسبة 80.5%، SEO ومشاركة واتساب، وصفحات رسمية متكاملة.</p></div>
        <div class="p36-card p-4"><div class="font-bold text-[#5B1A2A] dark:text-[#E7C885]">الإصدار v36–v38 — التنظيم والأنظمة الجديدة</div><p class="text-[var(--muted)] mt-1">بحث شامل، تبادل الخدمات بين الطلاب، خريطة الحرم التفاعلية، متجر PDF المدفوع بالقارئ الداخلي، وتصحيح أخطاء حفظ البيانات.</p></div>
      </div>`,
      rate: `<div class="p36-card p-5 space-y-3 text-xs sm:text-sm">
        <h3 class="font-bold text-[#5B1A2A] dark:text-[#E7C885] text-base">تقييم المنصة أو الإبلاغ عن مشكلة</h3>
        <p class="text-[var(--muted)]">رأيك يساعدنا نحسّن «ابن الأزهر» باستمرار. أرسل تقييمك أو وصف أي مشكلة عبر نموذج المقترحات أو شات الإدارة:</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-p36-go="feedback" class="p36-btn-gold text-xs">إرسال تقييم / بلاغ</button>
          <button type="button" data-p36-go="ownerChat" class="p36-btn-burg text-xs">راسل صاحب المنصة</button>
        </div>
        <div class="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <span class="font-bold text-[var(--muted)]">حجم الخط للراحة البصرية:</span>
          <div class="flex gap-1.5" id="p36FontScale">
            <button type="button" data-p36-fs="15" class="p36-pill">A-</button>
            <button type="button" data-p36-fs="16" class="p36-pill">عادي</button>
            <button type="button" data-p36-fs="18" class="p36-pill">A+</button>
          </div>
        </div>
      </div>`
    };
    m.querySelector('[data-p36-content]').innerHTML = `
      <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        ${tabs.map(t => `<button type="button" data-p36-infotab="${t.id}" class="p36-pill ${t.id === active ? 'active' : ''}">${t.label}</button>`).join('')}
      </div>
      ${content[active] || content.about}
    `;
  }

  // ---------- Global click delegation ----------
  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-p36-go]');
    if (go) { launchService(go.dataset.p36Go); return; }
    const cat = e.target.closest('[data-p36-cat]');
    if (cat) { openCategoryHub(cat.dataset.p36Cat); return; }
    const all = e.target.closest('[data-p36-all]');
    if (all) { openCategoryHub('all'); return; }
    const flt = e.target.closest('[data-p36-filter]');
    if (flt) { openCategoryHub(flt.dataset.p36Filter); return; }
    const fav = e.target.closest('[data-p36-fav]');
    if (fav) { toggleFav(fav.dataset.p36Fav); openCategoryHub(document.querySelector('[data-p36-filter].active')?.dataset.p36Filter || 'all'); return; }
    const cls = e.target.closest('[data-p36-close]');
    if (cls) { const m = document.getElementById(cls.dataset.p36Close); if (m) m.classList.remove('open'); return; }
    const scat = e.target.closest('[data-p36-srvcat]');
    if (scat) { openServicesExchange(scat.dataset.p36Srvcat); return; }
    const sreq = e.target.closest('[data-p36-srvreq]');
    if (sreq) {
      const note = prompt('اكتب تفاصيل طلبك أو وقت تواصلك المفضل:');
      if (!note) return;
      toastMsg('تم تسجيل طلب الخدمة — يمكنك التواصل مع مقدم الخدمة مباشرة.');
      return;
    }
    const srate = e.target.closest('[data-p36-srvrate]');
    if (srate) {
      const r = Number(prompt('قيّم مقدم الخدمة من 1 إلى 5 نجوم:', '5'));
      if (!r || r < 1 || r > 5) return;
      const arr = getServicesData();
      const item = arr.find(x => x.id === srate.dataset.p36Srvrate);
      if (item) {
        item.ratings = Array.isArray(item.ratings) ? item.ratings : [];
        item.ratings.push(Math.round(r));
        setJson(K_SERVICES, arr);
        toastMsg('شكراً لتقييمك ★');
        openServicesExchange(document.querySelector('[data-p36-srvcat].active')?.dataset.p36Srvcat || 'الكل');
      }
      return;
    }
    const mcat = e.target.closest('[data-p36-mapcat]');
    if (mcat) { openCampusMap(null, mcat.dataset.p36Mapcat); return; }
    const mpin = e.target.closest('[data-p36-mappin]');
    if (mpin) { openCampusMap(mpin.dataset.p36Mappin, document.querySelector('[data-p36-mapcat].active')?.dataset.p36Mapcat || 'الكل'); return; }
    const vpdf = e.target.closest('[data-p36-viewpdf]');
    if (vpdf) {
      const rawUrl = vpdf.dataset.p36Viewpdf || '';
      const vTitle = vpdf.dataset.p36Viewtitle || 'قراءة PDF';
      const dm = rawUrl.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
      const src = dm ? `https://drive.google.com/file/d/${encodeURIComponent(dm[1])}/preview` : rawUrl;
      const vm = ensureModal('p36InlinePdfModal', vTitle, 'قراءة مباشرة داخل المنصة');
      vm.classList.add('open');
      vm.querySelector('[data-p36-content]').innerHTML = `<div class="space-y-2"><iframe src="${esc(src)}" class="w-full rounded-2xl border border-[var(--border)] bg-white" style="height:calc(100dvh - 150px);min-height:420px" allow="autoplay" title="${esc(vTitle)}"></iframe></div>`;
      return;
    }
    const fsb = e.target.closest('[data-p36-fs]');
    if (fsb) { const px = Number(fsb.dataset.p36Fs) || 16; document.documentElement.style.fontSize = px + 'px'; try { localStorage.setItem('ibn_alazhar_font_px', String(px)); } catch {} toastMsg('تم ضبط حجم الخط ✓'); return; }
    const itab = e.target.closest('[data-p36-infotab]');
    if (itab) { openInfoPages(itab.dataset.p36Infotab); return; }
    const opInfo = e.target.closest('[data-p36-openinfo]');
    if (opInfo) { closeDrawerIfOpen(); openInfoPages(opInfo.dataset.p36Openinfo); return; }
    const cpy = e.target.closest('[data-p36-copy]');
    if (cpy) {
      navigator.clipboard?.writeText(cpy.dataset.p36Copy).catch(() => {});
      toastMsg('تم نسخ رقم الكاش ✓');
    }
  });

  // Expose API globally if needed
  
  // ---------- 8. Universal Android/Browser Back Button Navigation Manager ----------
  (function initBackManager() {
    let navStack = [];
    let handlingPop = false;
    let currentTab = 'home';

    function isShown(el) {
      if (!el) return false;
      if (el.classList.contains('p36-modal')) return el.classList.contains('open');
      if (el.id === 'sideDrawer') return !el.classList.contains('translate-x-full') && !el.classList.contains('hidden');
      return !el.classList.contains('hidden');
    }

    function closeEl(el) {
      if (!el) return;
      if (el.classList.contains('p36-modal')) { el.classList.remove('open'); return; }
      if (el.id === 'sideDrawer') {
        const b = document.getElementById('closeDrawerBtn');
        if (b) b.click(); else el.classList.add('hidden');
        return;
      }
      // Try the modal's own close button first so cleanup runs cleanly
      const closeBtn = el.querySelector('[id^="close"], [data-close], [aria-label*="إغلاق"]');
      if (closeBtn) { closeBtn.click(); }
      el.classList.add('hidden');
      el.classList.remove('flex');
    }

    function pushEntry(kind, id) {
      if (handlingPop) return;
      const top = navStack[navStack.length - 1];
      if (top && top.kind === kind && top.id === id) return;
      navStack.push({ kind, id });
      try { history.pushState({ iaNav: kind, id, depth: navStack.length }, '', location.href); } catch {}
    }

    // Track tab switches so Back returns to previous tab (e.g., Islamic -> Home)
    document.addEventListener('click', (e) => {
      const tb = e.target.closest('[data-tab]');
      if (!tb) return;
      const next = tb.dataset.tab;
      if (next && next !== currentTab) {
        if (!handlingPop) pushEntry('tab', currentTab);
        currentTab = next;
      }
    }, true);

    // Track opening of any modal or drawer automatically
    const knownOpen = new Set();
    function scanOverlays() {
      const els = document.querySelectorAll('.p36-modal, [id$="Modal"], #sideDrawer');
      els.forEach(el => {
        if (!el.id || el.id === 'studentGate' || el.id === 'salawatModal') return;
        const open = isShown(el);
        const was = knownOpen.has(el.id);
        if (open && !was) {
          knownOpen.add(el.id);
          pushEntry('overlay', el.id);
        } else if (!open && was) {
          knownOpen.delete(el.id);
          // Trim closed entry from stack
          const idx = navStack.map(x => x.id).lastIndexOf(el.id);
          if (idx !== -1 && !handlingPop) navStack.splice(idx, 1);
        }
      });
    }

    const mo = new MutationObserver(() => scanOverlays());
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    scanOverlays();

    window.addEventListener('popstate', () => {
      handlingPop = true;
      try {
        // Close topmost open overlay first
        while (navStack.length) {
          const entry = navStack.pop();
          if (entry.kind === 'overlay') {
            const el = document.getElementById(entry.id);
            if (el && isShown(el)) {
              knownOpen.delete(entry.id);
              closeEl(el);
              return;
            }
          } else if (entry.kind === 'tab') {
            const tb = document.querySelector(`[data-tab="${entry.id}"]`);
            if (tb) {
              currentTab = entry.id;
              tb.click();
              return;
            }
          }
        }
        // Fallback: if no stack entry but an overlay is visibly open, close it
        const anyOpen = Array.from(document.querySelectorAll('.p36-modal.open, [id$="Modal"]:not(.hidden)'))
          .filter(el => el.id !== 'studentGate' && el.id !== 'salawatModal');
        if (anyOpen.length) {
          closeEl(anyOpen[anyOpen.length - 1]);
          return;
        }
        // Otherwise if not on home tab, jump back to Home instead of exiting!
        const homeBtn = document.querySelector('[data-tab="home"]');
        if (homeBtn && currentTab !== 'home') {
          currentTab = 'home';
          homeBtn.click();
        }
      } finally {
        setTimeout(() => { handlingPop = false; }, 60);
      }
    });
  })();

  window.IbnAlAzharV36 = { openCategoryHub, openServicesExchange, openCampusMap, openPaidPdfStore };

  try { const spx = Number(localStorage.getItem('ibn_alazhar_font_px')); if (spx >= 14 && spx <= 20) document.documentElement.style.fontSize = spx + 'px'; } catch {}
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { renderHomeHubBar(); injectDrawerLinks(); });
  } else {
    renderHomeHubBar(); injectDrawerLinks();
  }
})();
