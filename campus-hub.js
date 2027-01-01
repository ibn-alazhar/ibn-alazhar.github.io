/* ابن الأزهر — المركز الجامعي الشامل (12 أداة تفاعلية + 6 أقسام رئيسية) */
(function () {
  const K_ACADEMIC = 'ibn_alazhar_academic_profile_v1';
  const K_BUDDIES = 'ibn_alazhar_study_buddies_v1';
  const K_SENIOR_QA = 'ibn_alazhar_senior_qa_v1';
  const K_EXPERIENCES = 'ibn_alazhar_experiences_v1';
  const K_BOOKS = 'ibn_alazhar_books_market_v1';
  const K_ACHIEVE = 'ibn_alazhar_achievements_v1';
  const K_EXPENSES = 'ibn_alazhar_expenses_v1';
  const K_FOCUS = 'ibn_alazhar_focus_log_v1';
  const K_CHALLENGE = 'ibn_alazhar_daily_challenge_v1';
  const K_QBANK_CUSTOM = 'ibn_alazhar_qbank_custom_v1';

  const rJson = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
  const wJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const esc = (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  const notify = (msg) => { if (typeof window.toast === 'function') window.toast(msg); };

  const UNIVERSITIES = ['جامعة الأزهر', 'جامعة القاهرة', 'جامعة المنصورة', 'جامعة الإسكندرية', 'جامعة عين شمس', 'جامعة طنطا', 'جامعة الزقازيق', 'جامعة أسيوط', 'جامعة أخرى'];
  const FACULTIES = ['كلية اللغة العربية', 'كلية أصول الدين', 'كلية الشريعة والقانون', 'كلية الدراسات الإسلامية', 'كلية الطب', 'كلية الهندسة', 'كلية التجارة', 'كلية الحقوق', 'كلية التربية', 'كلية الآداب', 'كلية أخرى'];
  const YEARS = ['الفرقة الأولى', 'الفرقة الثانية', 'الفرقة الثالثة', 'الفرقة الرابعة', 'دراسات عليا'];

  const DEFAULT_BUDDIES = [
    { id: 'b1', name: 'مجموعة مراجعة النحو والصرف', uni: 'جامعة الأزهر', faculty: 'كلية اللغة العربية', year: 'الفرقة الأولى', subject: 'النحو والصرف', time: 'يومياً 8 مساءً', contact: '', members: 4 }
  ];
  const DEFAULT_SENIOR_QA = [
    { id: 's1', q: 'إزاي أذاكر مادة النحو وأجيب فيها امتياز من أول ترم؟', uni: 'جامعة الأزهر', faculty: 'كلية اللغة العربية', year: 'الفرقة الأولى', answers: ['ابدأ بفهم القاعدة مع الشواهد القرآنية والشعرية، وحل تدريبات على الإعراب يومياً ولو 5 جمل.'] }
  ];
  const DEFAULT_EXPERIENCES = [
    { id: 'e1', title: 'أفضل طريقة لتنظيم وقتك قبل الفاينال', faculty: 'كلية اللغة العربية', author: 'طالب بالفرقة الثانية', body: 'قسّم كل مادة لأبواب واضحة، ابدأ بالصعب وأنت مركز صباحاً، وخصص آخر ساعة لمراجعة ما حفظته وتجربة أسئلة امتحانات سابقة.', likes: 12 }
  ];
  const DEFAULT_BOOKS = [
    { id: 'bk1', title: 'شرح ابن عقيل على ألفية ابن مالك (نموذج تجريبي)', faculty: 'كلية اللغة العربية', uni: 'جامعة الأزهر', subject: 'النحو', mode: 'تبادل', price: 'مقابل ملخص صرف', contact: '' }
  ];

  const UNI_GLOSSARY = [
    { term: 'الإعراب', cat: 'اللغة العربية', def: 'تغيّر أواخر الكلمات لاختلاف العوامل الداخلة عليها لفظاً أو تقديراً.' },
    { term: 'الميزان الصرفي', cat: 'اللغة العربية', def: 'معيار لفظي (ف ع ل) تُوزن به الكلمات لمعرفة أصولها وزوائدها وحركاتها.' },
    { term: 'علم المعاني', cat: 'البلاغة', def: 'أصول وقواعد يُعرف بها أحوال اللفظ العربي التي بها يطابق مقتضى الحال.' },
    { term: 'السَّنَد والمتن', cat: 'أصول الدين', def: 'السند سلسلة الرواة الموصلة إلى المتن، والمتن هو نص الحديث نفسه.' },
    { term: 'القياس الفقهي', cat: 'الشريعة والقانون', def: 'إلحاق أمر غير منصوص على حكمه بأمر منصوص لاشتراكهما في العلة.' },
    { term: 'التشريح (Anatomy)', cat: 'الطب', def: 'علم دراسة بنية جسم الإنسان وأعضائه وأنسجته المختلفة.' },
    { term: 'الديناميكا الحرارية', cat: 'الهندسة', def: 'فرع من الفيزياء والهندسة يدرس الطاقة والحرارة والشغل وتحولاتها.' },
    { term: 'الميزانية العمومية', cat: 'التجارة', def: 'قائمة مالية توضح أصول المنشأة والتزاماتها وحقوق الملكية في تاريخ محدد.' },
    { term: 'الالتزام القانوني', cat: 'الحقوق', def: 'رابطة قانونية بين دائن ومدين يُلزم فيها المدين بأداء معين أو الامتناع عنه.' },
    { term: 'المنهج التربوي', cat: 'التربية', def: 'مجموعة الخبرات التعليمية المخططة التي تُقدَّم للطلاب لتحقيق أهداف التعلم.' }
  ];

  const MAJORS_MAP = [
    { name: 'اللغة العربية والآداب', subjects: 'النحو، الصرف، البلاغة، النصوص، الأصوات، العروض', skills: 'التدقيق اللغوي، التحليل الأدبي، الكتابة الإبداعية، الخطابة', careers: 'معلم لغة عربية، مدقق لغوي، محرر صحفي، صانع محتوى، باحث أكاديمي' },
    { name: 'الشريعة والقانون', subjects: 'الفقه، أصول الفقه، القانون المدني، الدستوري، الجنائي', skills: 'التحليل القانوني، الصياغة، الترافع، التفكير النقدي', careers: 'محامٍ، باحث قانوني، قضاء ونيابة، مستشار شرعي للشركات' },
    { name: 'أصول الدين والدراسات الإسلامية', subjects: 'التفسير، الحديث، العقيدة، الفلسفة، التاريخ الإسلامي', skills: 'البحث التراثي، المقارنة، الإقناع، الدعوة المتزنة', careers: 'إمام وخطيب، باحث في الشؤون الإسلامية، معلم، مراجع شرعي' },
    { name: 'الطب والصيدلة', subjects: 'التشريح، الفسيولوجيا، الكيمياء الحيوية، الأدوية', skills: 'اتخاذ القرار، التواصل مع المرضى، الدقة، التعلم المستمر', careers: 'طبيب مقيم، باحث إكلينيكي، صيدلي، إدارة صحية' },
    { name: 'الهندسة والتكنولوجيا', subjects: 'الرياضيات، الفيزياء، البرمجة، التصميم الهندسي', skills: 'حل المشكلات، العمل الجماعي، إدارة المشاريع', careers: 'مهندس تصميم، مطور برمجيات، مدير مشاريع تقنية' },
    { name: 'التجارة وإدارة الأعمال', subjects: 'المحاسبة، الاقتصاد، التسويق، التمويل، الإدارة', skills: 'تحليل البيانات، Excel، التفاوض، التخطيط المالي', careers: 'محاسب، محلل مالي، مدير تسويق، رائد أعمال' }
  ];

  const EXAM_QUESTIONS = [
    { cat: 'اللغة العربية', type: 'mcq', important: true, q: 'علامة رفع المثنى في اللغة العربية هي:', opts: ['الواو', 'الألف', 'الضمة', 'الياء'], ans: 1, exp: 'يُرفع المثنى بالألف ويُنصب ويُجر بالياء.' },
    { cat: 'اللغة العربية', type: 'mcq', important: true, q: 'أصل حروف الميزان الصرفي هو:', opts: ['ن ظ ر', 'ف ع ل', 'ك ت ب', 'ق و ل'], ans: 1, exp: 'اعتمد علماء الصرف (ف ع ل) لأنها أعم الأفعال.' },
    { cat: 'البلاغة', type: 'mcq', important: true, q: 'الكلام الذي يحتمل الصدق والكذب لذاته يُسمى:', opts: ['إنشاء', 'خبر', 'تورية', 'جناس'], ans: 1, exp: 'الخبر هو ما يحتمل الصدق والكذب لذاته، بخلاف الإنشاء.' },
    { cat: 'الأصوات والتجويد', type: 'tf', important: true, q: 'عدد حروف الإظهار الحلقي ستة حروف.', opts: ['صح', 'خطأ'], ans: 0, exp: 'صحيح: الهمز والهاء والعين والحاء والغين والخاء.' },
    { cat: 'عام جامعي', type: 'mcq', important: false, q: 'أفضل أسلوب لتثبيت المعلومات قبل الامتحان هو:', opts: ['القراءة السلبية مرة واحدة', 'الاسترجاع النشط وحل الاختبارات', 'السهر ليلة الامتحان فقط', 'تأجيل كل المواد لآخر أسبوع'], ans: 1, exp: 'الاسترجاع النشط وحل الأسئلة يضاعفان قوة التذكر.' },
    { cat: 'الشريعة والقانون', type: 'tf', important: false, q: 'القياس هو إلحاق أمر غير منصوص بحكم أمر منصوص لاشتراكهما في العلة.', opts: ['صح', 'خطأ'], ans: 0, exp: 'صحيح، وهو أحد مصادر التشريع الإسلامي المتفق عليها.' },
    { cat: 'التجارة', type: 'essay', important: true, q: 'وضّح باختصار الفرق بين الأصول والالتزامات في الميزانية العمومية.', opts: ['إجابة مقالية'], ans: 0, exp: 'الأصول ما تمتلكه المنشأة من موارد لها قيمة، والالتزامات ما عليها من ديون وحقوق للغير.' }
  ];

  const SCHOLARSHIPS = [
    { name: 'منحة التميز والتفوق الداخلي بالجامعات المصرية', type: 'منحة جزئية/كلية', note: 'تُمنح للمتفوقين في الفرق الدراسية وأوائل الأقسام — تُتابع من شؤون الطلاب.' },
    { name: 'صندوق التكافل الاجتماعي للطلاب', type: 'مساعدة مالية', note: 'دعم رسوم الدراسة والكتب والإقامة لغير القادرين داخل كل كلية.' },
    { name: 'مبادرات التدريب الصيفي والمنح التقنية (مصر الرقمية / ITI)', type: 'تدريب مهني مجاني', note: 'دورات معتمدة مجانية في البرمجة واللغات والمهارات الرقمية لطلاب الجامعات.' },
    { name: 'بنك المعرفة المصري (EKB)', type: 'مصادر علمية مجانية', note: 'وصول مجاني لملايين الكتب والأبحاث والمراجع الأكاديمية لكل طالب جامعي مصري.' }
  ];

  const CHALLENGES = [
    { title: 'تحدي اليوم في اللغة العربية', q: 'ما إعراب كلمة «طالبٌ» في جملة: (هذا طالبٌ مجتهدٌ)؟', opts: ['مبتدأ مرفوع', 'خبر مرفوع بالضمة', 'مفعول به', 'نعت منصوب'], ans: 1 },
    { title: 'تحدي اليوم في التركيز', q: 'أي نظام مذاكرة يُعدّ الأنسب لتفادي الإرهاق؟', opts: ['5 ساعات متواصلة', '25–50 دقيقة تركيز ثم استراحة قصيرة', 'المذاكرة وقت النوم فقط', 'تشتيت بين 5 مواد معاً'], ans: 1 },
    { title: 'تحدي اليوم في البلاغة', q: '«العلمُ نورٌ» يُعد مثالاً على:', opts: ['تشبيه بليغ', 'أمر', 'نهي', 'استفهام'], ans: 0 }
  ];

  const HUBS = [
    { id: 'community', title: 'مجتمع الطلاب', sub: 'زميل مذاكرة · اسأل طالباً أكبر', cls: 'ico3d-burg', tools: ['buddies', 'seniors'] },
    { id: 'life', title: 'الحياة الجامعية', sub: 'تجارب الطلاب · تبادل الكتب', cls: 'ico3d-emerald', tools: ['experiences', 'books'] },
    { id: 'review', title: 'مركز المراجعة', sub: 'بنك الأسئلة · وضع الامتحان · تحدي اليوم', cls: 'ico3d-rose', tools: ['qbank', 'exam', 'challenge'] },
    { id: 'academic', title: 'المساعد الأكاديمي', sub: 'دليل المصطلحات · رفيق التركيز', cls: 'ico3d-indigo', tools: ['glossary', 'focus'] },
    { id: 'career', title: 'مستقبلك المهني', sub: 'خريطة التخصصات · سجل إنجازاتي', cls: 'ico3d-gold', tools: ['majors', 'achievements'] },
    { id: 'support', title: 'المساعدة الطلابية', sub: 'المنح الدراسية · تنظيم المصروفات', cls: 'ico3d-teal', tools: ['expenses'] }
  ];

  const TOOL_LABELS = {
    buddies: 'ابحث عن زميل مذاكرة',
    seniors: 'اسأل طالباً أكبر منك',
    experiences: 'مكتبة تجارب الطلاب',
    books: 'صندوق تبادل الكتب',
    qbank: 'بنك الأسئلة المتطور',
    exam: 'وضع الامتحان (بوقت)',
    challenge: 'تحدي اليوم',
    glossary: 'دليل المصطلحات الجامعية',
    focus: 'رفيق التركيز',
    majors: 'خريطة التخصصات',
    achievements: 'سجل إنجازاتي',
    expenses: 'تنظيم المصروفات والمنح'
  };

  let activeHub = 'community';
  let activeTool = 'buddies';
  let examTimer = null;
  let examSecLeft = 0;
  let examAnswers = {};
  let examSubmitted = false;
  let focusTimer = null;
  let focusLeft = 25 * 60;
  let focusRunning = false;

  function getAcad() {
    return rJson(K_ACADEMIC, { uni: 'جامعة الأزهر', faculty: 'كلية اللغة العربية', dept: 'عام', year: 'الفرقة الأولى' });
  }

  function injectUI() {
    if (document.getElementById('campusHubModal')) return;
    // 1. Add prominent Home entry card right under #openOwnerChatBtn
    const ownerBtn = document.getElementById('openOwnerChatBtn');
    if (ownerBtn && !document.getElementById('openCampusHubBtn')) {
      ownerBtn.insertAdjacentHTML('afterend', `
        <button type="button" id="openCampusHubBtn" class="w-full card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 border-[#C8A25A]/55 hover:border-[#C8A25A] active:scale-[0.99] transition text-right shadow-xs">
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <div class="ico3d ico3d-burg w-11 h-11 shrink-0">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <div class="font-display text-sm font-extrabold text-[var(--text)] truncate">المركز الجامعي الشامل</div>
              <div class="text-[11px] text-[var(--muted)] truncate">زميل مذاكرة · بنك الأسئلة · وضع الامتحان · المنح</div>
            </div>
          </div>
          <span class="text-xs font-extrabold text-[#C8A25A] whitespace-nowrap shrink-0">دخول ←</span>
        </button>
      `);
      document.getElementById('openCampusHubBtn').addEventListener('click', () => openCampusHub('community', 'buddies'));
    }

    // 2. Add shortcut in side drawer
    const drawerFac = document.querySelector('[data-drawer-action="faculties"]');
    if (drawerFac && !document.getElementById('drawerCampusHubBtn')) {
      drawerFac.insertAdjacentHTML('afterend', `
        <button type="button" id="drawerCampusHubBtn" class="w-full px-3 py-2.5 rounded-xl border border-[#C8A25A]/45 bg-[#C8A25A]/10 text-sm font-extrabold text-right flex items-center justify-between hover:border-[#C8A25A] transition">
          <span class="text-[#5B1A2A] dark:text-[#F5DEC0]">المركز الجامعي الشامل</span><span class="text-xs text-[#C8A25A]">✦</span>
        </button>
      `);
      document.getElementById('drawerCampusHubBtn').addEventListener('click', () => {
        const closeD = document.getElementById('closeDrawerBtn');
        if (closeD) closeD.click();
        openCampusHub('community', 'buddies');
      });
    }

    // 3. Full-screen Campus Hub Modal
    document.body.insertAdjacentHTML('beforeend', `
      <div id="campusHubModal" class="fixed inset-0 z-[67] hidden flex-col bg-[var(--bg)]">
        <div class="w-full h-[100dvh] flex flex-col overflow-hidden bg-[var(--surface)] safe-top">
          <!-- Top Bar -->
          <div class="px-4 py-3 border-b border-[#C8A25A]/30 flex items-center justify-between gap-2 shrink-0" style="background: linear-gradient(125deg, #2E0E19 0%, #5B1A2A 100%);">
            <div class="min-w-0">
              <div class="text-[10px] font-bold text-[#E6CFA2]">منصة جامعة متكاملة لجميع الكليات</div>
              <h2 class="font-display text-base sm:text-lg font-extrabold text-[#FAF3EC] truncate">المركز الجامعي الشامل</h2>
            </div>
            <button type="button" id="closeCampusHubBtn" class="px-3 py-1.5 rounded-xl bg-white/15 text-[#FAF3EC] text-xs font-extrabold shrink-0 hover:bg-white/25">رجوع ←</button>
          </div>

          <!-- Academic Identity Bar -->
          <div class="px-3 py-2 border-b border-[var(--border)] bg-[var(--surface-alt)] flex flex-wrap items-center gap-1.5 text-[11px] shrink-0">
            <select id="acadUni" class="px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-bold">${UNIVERSITIES.map(u => `<option value="${esc(u)}">${esc(u)}</option>`).join('')}</select>
            <select id="acadFac" class="px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-bold">${FACULTIES.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('')}</select>
            <select id="acadYear" class="px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-bold">${YEARS.map(y => `<option value="${esc(y)}">${esc(y)}</option>`).join('')}</select>
            <button type="button" id="saveAcadBtn" class="px-2.5 py-1 rounded-lg bg-[#5B1A2A] text-[#FAF5F2] font-bold">حفظ</button>
          </div>

          <!-- 6 Main Hubs Strip -->
          <div id="campusHubTabs" class="px-3 py-2 border-b border-[var(--border)] flex gap-1.5 overflow-x-auto no-scrollbar shrink-0 bg-[var(--surface)]"></div>

          <!-- Tools Sub-Tabs -->
          <div id="campusToolTabs" class="px-3 py-2 border-b border-[var(--border)] flex gap-1.5 overflow-x-auto no-scrollbar shrink-0 bg-[var(--bg)]"></div>

          <!-- Tool Body -->
          <div id="campusHubBody" class="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--bg)] pb-24"></div>
        </div>
      </div>
    `);

    const acad = getAcad();
    document.getElementById('acadUni').value = acad.uni;
    document.getElementById('acadFac').value = acad.faculty;
    document.getElementById('acadYear').value = acad.year;

    document.getElementById('closeCampusHubBtn').addEventListener('click', () => {
      const m = document.getElementById('campusHubModal');
      m.classList.add('hidden'); m.classList.remove('flex');
      if (examTimer) { clearInterval(examTimer); examTimer = null; }
    });

    document.getElementById('saveAcadBtn').addEventListener('click', () => {
      wJson(K_ACADEMIC, {
        uni: document.getElementById('acadUni').value,
        faculty: document.getElementById('acadFac').value,
        year: document.getElementById('acadYear').value,
        dept: 'عام'
      });
      notify('تم حفظ جامعتك وكليتك والفرقة الدراسية ✓');
      renderActiveTool();
    });
  }

  function openCampusHub(hubId, toolId) {
    injectUI();
    activeHub = hubId || 'community';
    const h = HUBS.find(x => x.id === activeHub) || HUBS[0];
    activeTool = toolId && h.tools.includes(toolId) ? toolId : h.tools[0];
    const m = document.getElementById('campusHubModal');
    m.classList.remove('hidden'); m.classList.add('flex');
    renderHubNav();
    renderActiveTool();
  }

  function renderHubNav() {
    document.getElementById('campusHubTabs').innerHTML = HUBS.map(h => `
      <button type="button" data-chub="${h.id}" class="px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${h.id === activeHub ? 'bg-[#5B1A2A] text-[#FAF5F2] shadow-xs' : 'surface-alt text-[var(--text)]'}">${esc(h.title)}</button>
    `).join('');
    const h = HUBS.find(x => x.id === activeHub) || HUBS[0];
    document.getElementById('campusToolTabs').innerHTML = h.tools.map(t => `
      <button type="button" data-ctool="${t}" class="px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition ${t === activeTool ? 'bg-[#D9B56C]/25 border-[#C8A25A] text-[#5B1A2A] dark:text-[#F0D594]' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'}">${esc(TOOL_LABELS[t])}</button>
    `).join('');
    document.querySelectorAll('[data-chub]').forEach(b => b.addEventListener('click', () => {
      activeHub = b.dataset.chub;
      activeTool = HUBS.find(x => x.id === activeHub).tools[0];
      renderHubNav(); renderActiveTool();
    }));
    document.querySelectorAll('[data-ctool]').forEach(b => b.addEventListener('click', () => {
      activeTool = b.dataset.ctool;
      renderHubNav(); renderActiveTool();
    }));
  }

  function renderActiveTool() {
    const body = document.getElementById('campusHubBody');
    const acad = getAcad();
    if (activeTool === 'buddies') {
      const list = rJson(K_BUDDIES, DEFAULT_BUDDIES);
      body.innerHTML = `
        <form id="buddyForm" class="card rounded-2xl p-4 space-y-2.5">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">أنشئ طلب زميل أو مجموعة مذاكرة</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input id="bName" required placeholder="اسم المجموعة أو اسمك" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
            <input id="bSubj" required placeholder="المادة / التخصص" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
            <input id="bTime" placeholder="وقت المذاكرة (مثال: 8 مساءً)" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
            <input id="bContact" placeholder="رقم واتساب أو رابط جروب (اختياري)" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
          </div>
          <button class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">نشر طلب المذاكرة</button>
        </form>
        <div class="space-y-2.5">${list.map((b, i) => `
          <div class="card rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div>
              <div class="font-extrabold text-xs sm:text-sm">${esc(b.name)} — <span class="text-[#C8A25A]">${esc(b.subject)}</span></div>
              <div class="text-[11px] text-[var(--muted)]">${esc(b.uni)} · ${esc(b.faculty)} · ${esc(b.year)} ${b.time ? '· ' + esc(b.time) : ''}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-join-buddy="${i}" class="px-3 py-1.5 rounded-xl bg-[#D9B56C]/25 border border-[#C8A25A]/50 text-[11px] font-bold">انضم (${b.members || 1})</button>
            </div>
          </div>`).join('')}
        </div>`;
      document.getElementById('buddyForm').addEventListener('submit', e => {
        e.preventDefault();
        list.unshift({ id: 'b' + Date.now(), name: document.getElementById('bName').value.trim(), subject: document.getElementById('bSubj').value.trim(), time: document.getElementById('bTime').value.trim(), contact: document.getElementById('bContact').value.trim(), uni: acad.uni, faculty: acad.faculty, year: acad.year, members: 1 });
        wJson(K_BUDDIES, list); notify('تم نشر طلب زميل المذاكرة ✓'); renderActiveTool();
      });
      body.querySelectorAll('[data-join-buddy]').forEach(btn => btn.addEventListener('click', () => {
        const i = Number(btn.dataset.joinBuddy); list[i].members = (list[i].members || 1) + 1; wJson(K_BUDDIES, list); notify('تم تسجيل انضمامك للمجموعة ✓'); renderActiveTool();
      }));
    } else if (activeTool === 'seniors') {
      const list = rJson(K_SENIOR_QA, DEFAULT_SENIOR_QA);
      body.innerHTML = `
        <form id="seniorQForm" class="card rounded-2xl p-4 space-y-2.5">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">اطرح سؤالك لطلاب الفرق الأعلى</div>
          <textarea id="sqText" required rows="2" placeholder="اكتب سؤالك عن مادة أو امتحان أو نظام الدراسة..." class="w-full px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs"></textarea>
          <button class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">إرسال السؤال</button>
        </form>
        <div class="space-y-3">${list.map((it, i) => `
          <div class="card rounded-2xl p-4 space-y-2">
            <div class="text-[10px] font-bold text-[#C8A25A]">${esc(it.uni)} · ${esc(it.faculty)} · ${esc(it.year)}</div>
            <div class="font-extrabold text-xs sm:text-sm">${esc(it.q)}</div>
            <div class="space-y-1.5">${(it.answers || []).map(a => `<div class="p-2 rounded-xl surface-alt text-xs">💡 ${esc(a)}</div>`).join('')}</div>
            <div class="flex gap-1.5 pt-1">
              <input id="sqAns-${i}" placeholder="اكتب نصيحة أو إجابة كطالب أكبر..." class="flex-1 px-2.5 py-1.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
              <button type="button" data-add-sa="${i}" class="px-3 py-1.5 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-[11px] font-bold">رد</button>
            </div>
          </div>`).join('')}
        </div>`;
      document.getElementById('seniorQForm').addEventListener('submit', e => {
        e.preventDefault();
        list.unshift({ id: 's' + Date.now(), q: document.getElementById('sqText').value.trim(), uni: acad.uni, faculty: acad.faculty, year: acad.year, answers: [] });
        wJson(K_SENIOR_QA, list); notify('تم نشر سؤالك ✓'); renderActiveTool();
      });
      body.querySelectorAll('[data-add-sa]').forEach(btn => btn.addEventListener('click', () => {
        const i = Number(btn.dataset.addSa); const v = document.getElementById('sqAns-' + i).value.trim();
        if (!v) return; list[i].answers = list[i].answers || []; list[i].answers.push(v); wJson(K_SENIOR_QA, list); notify('تم إضافة ردك ✓'); renderActiveTool();
      }));
    } else if (activeTool === 'experiences') {
      const list = rJson(K_EXPERIENCES, DEFAULT_EXPERIENCES);
      body.innerHTML = `
        <form id="expForm" class="card rounded-2xl p-4 space-y-2.5">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">شارك تجربتك أو نصيحتك الجامعية</div>
          <input id="expTitle" required placeholder="عنوان النصيحة" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
          <textarea id="expBody" required rows="2" placeholder="اكتب تجربتك مع مادة أو طريقة مذاكرة..." class="w-full px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs"></textarea>
          <button class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">نشر التجربة</button>
        </form>
        <div class="space-y-2.5">${list.map((it, i) => `
          <div class="card rounded-2xl p-4 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="font-extrabold text-xs sm:text-sm text-[#5B1A2A] dark:text-[#E8C58E]">${esc(it.title)}</div>
              <button type="button" data-like-exp="${i}" class="px-2.5 py-1 rounded-full surface-alt text-[11px] font-bold">❤️ ${it.likes || 0}</button>
            </div>
            <div class="text-[10px] text-[var(--muted)]">${esc(it.author || 'طالب جامعي')} · ${esc(it.faculty || '')}</div>
            <div class="text-xs leading-relaxed">${esc(it.body)}</div>
          </div>`).join('')}
        </div>`;
      document.getElementById('expForm').addEventListener('submit', e => {
        e.preventDefault();
        list.unshift({ id: 'e' + Date.now(), title: document.getElementById('expTitle').value.trim(), body: document.getElementById('expBody').value.trim(), faculty: acad.faculty, author: acad.year, likes: 1 });
        wJson(K_EXPERIENCES, list); notify('تم نشر تجربتك بنجاح ✓'); renderActiveTool();
      });
      body.querySelectorAll('[data-like-exp]').forEach(btn => btn.addEventListener('click', () => {
        const i = Number(btn.dataset.likeExp); list[i].likes = (list[i].likes || 0) + 1; wJson(K_EXPERIENCES, list); renderActiveTool();
      }));
    } else if (activeTool === 'books') {
      const list = rJson(K_BOOKS, DEFAULT_BOOKS);
      body.innerHTML = `
        <div class="card rounded-2xl p-5 text-center space-y-2 border border-[#C8A25A]/50">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">نشر وبيع الكتب والمذكرات للإدارة فقط</div>
          <p class="text-xs text-[var(--muted)] leading-relaxed">حفاظاً على الجودة والحقوق، نشر أو بيع أي كتاب أو مذكرة متاح لإدارة المنصة فقط. تصفّح المذكرات المعتمدة من «متجر الكتب والمذكرات PDF» أو راسل الإدارة.</p>
          <button type="button" onclick="window.IbnAlAzharV36 && window.IbnAlAzharV36.openPaidPdfStore()" class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF6F1] text-xs font-bold">فتح متجر المذكرات المعتمد</button>
        </div>
        <input id="bkSearch" placeholder="ابحث باسم الكتاب أو المادة أو الكلية..." class="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs" />
        <div id="bkList" class="space-y-2"></div>`;
      const drawBooks = (q = '') => {
        const fl = list.filter(b => !q || `${b.title} ${b.subject} ${b.faculty} ${b.mode}`.includes(q));
        document.getElementById('bkList').innerHTML = fl.map(b => `
          <div class="card rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div><div class="font-extrabold text-xs sm:text-sm">${esc(b.title)}</div><div class="text-[11px] text-[var(--muted)]">${esc(b.subject)} · ${esc(b.faculty)} · ${esc(b.price || '')}</div></div>
            <span class="px-2.5 py-1 rounded-full bg-[#D9B56C]/20 text-[#5B1A2A] dark:text-[#E8C58E] text-[10px] font-extrabold whitespace-nowrap">${esc(b.mode)}</span>
          </div>`).join('') || '<div class="text-xs text-[var(--muted)] text-center p-4">لا توجد نتائج مطابقة.</div>';
      };
      drawBooks();
      document.getElementById('bkSearch').addEventListener('input', e => drawBooks(e.target.value.trim()));
      document.getElementById('bookForm').addEventListener('submit', e => {
        e.preventDefault();
        list.unshift({ id: 'bk' + Date.now(), title: document.getElementById('bkTitle').value.trim(), subject: document.getElementById('bkSubj').value.trim(), mode: document.getElementById('bkMode').value, price: document.getElementById('bkPrice').value.trim(), faculty: acad.faculty, uni: acad.uni });
        wJson(K_BOOKS, list); notify('تم نشر الكتاب في السوق الطلابي ✓'); renderActiveTool();
      });
    } else if (activeTool === 'qbank') {
      const custom = rJson(K_QBANK_CUSTOM, []);
      const all = [...EXAM_QUESTIONS, ...custom];
      body.innerHTML = `
        <form id="qbForm" class="card rounded-2xl p-4 space-y-2.5">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">أضف سؤالاً لبنك الأسئلة</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input id="qbCat" placeholder="المادة / الكلية" value="${esc(acad.faculty)}" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
            <select id="qbType" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs font-bold"><option value="mcq">اختيار من متعدد</option><option value="tf">صح وخطأ</option><option value="essay">سؤال مقالي</option></select>
          </div>
          <input id="qbQ" required placeholder="نص السؤال..." class="w-full px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
          <input id="qbExp" required placeholder="الإجابة النموذجية والشرح..." class="w-full px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
          <button class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">حفظ في بنك الأسئلة</button>
        </form>
        <div class="space-y-2">${all.map(q => `
          <div class="card rounded-2xl p-3.5 space-y-1">
            <div class="flex items-center gap-1.5 text-[10px] font-bold">
              <span class="px-2 py-0.5 rounded-full bg-[#C8A25A]/15 text-[#C8A25A]">${esc(q.cat)}</span>
              <span class="px-2 py-0.5 rounded-full surface-alt">${q.type === 'mcq' ? 'اختيار من متعدد' : q.type === 'tf' ? 'صح وخطأ' : 'مقالي'}</span>
              ${q.important ? '<span class="px-2 py-0.5 rounded-full bg-red-500/15 text-red-600">مهم ومتكرر</span>' : ''}
            </div>
            <div class="font-extrabold text-xs sm:text-sm">${esc(q.q)}</div>
            <div class="text-[11px] text-emerald-700 dark:text-emerald-300 font-bold">الشرح: ${esc(q.exp)}</div>
          </div>`).join('')}
        </div>`;
      document.getElementById('qbForm').addEventListener('submit', e => {
        e.preventDefault();
        custom.unshift({ cat: document.getElementById('qbCat').value.trim(), type: document.getElementById('qbType').value, q: document.getElementById('qbQ').value.trim(), exp: document.getElementById('qbExp').value.trim(), opts: ['إجابة مقالية'], ans: 0, important: false });
        wJson(K_QBANK_CUSTOM, custom); notify('تمت إضافة السؤال لبنك الأسئلة ✓'); renderActiveTool();
      });
    } else if (activeTool === 'exam') {
      const qs = EXAM_QUESTIONS.filter(q => q.type !== 'essay');
      const drawExam = () => {
        const mm = String(Math.floor(examSecLeft / 60)).padStart(2, '0');
        const ss = String(examSecLeft % 60).padStart(2, '0');
        let score = 0;
        if (examSubmitted) qs.forEach((q, i) => { if (examAnswers[i] === q.ans) score++; });
        body.innerHTML = `
          <div class="rounded-2xl p-4 flex items-center justify-between gap-2 text-[#FAF3EC]" style="background: linear-gradient(125deg,#4A1422,#6E2034);">
            <div><div class="text-[11px] text-[#E6CFA2]">وضع الامتحان التجريبي</div><div class="font-display font-extrabold text-lg">${examSubmitted ? `النتيجة: ${score} / ${qs.length}` : 'أجب قبل انتهاء الوقت'}</div></div>
            <div class="font-display text-2xl font-extrabold text-[#D9B56C]" dir="ltr" id="examCd">${mm}:${ss}</div>
          </div>
          <div class="flex gap-2">
            <button type="button" id="startExamBtn" class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">${examTimer ? 'إعادة الامتحان (5 د)' : 'بدء الامتحان (5 د)'}</button>
            ${!examSubmitted ? '<button type="button" id="submitExamBtn" class="px-4 py-2 rounded-xl bg-[#D9B56C] text-[#240D14] text-xs font-extrabold">تصحيح وإنهاء</button>' : ''}
          </div>
          <div class="space-y-2.5">${qs.map((q, i) => `
            <div class="card rounded-2xl p-3.5 space-y-2">
              <div class="font-extrabold text-xs sm:text-sm">${i + 1}. ${esc(q.q)}</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${q.opts.map((o, oi) => {
                const picked = examAnswers[i] === oi;
                let cls = 'surface-alt border-[var(--border)]';
                if (examSubmitted) cls = oi === q.ans ? 'bg-emerald-500/20 border-emerald-500' : (picked ? 'bg-red-500/20 border-red-500' : 'surface-alt');
                else if (picked) cls = 'bg-[#5B1A2A] text-[#FAF5F2] border-[#C8A25A]';
                return `<button type="button" data-eq="${i}" data-eo="${oi}" class="px-3 py-2 rounded-xl border text-xs font-bold text-right ${cls}">${esc(o)}</button>`;
              }).join('')}</div>
              ${examSubmitted ? `<div class="text-[11px] text-[var(--muted)] pt-1 border-t border-[var(--border)]">${esc(q.exp)}</div>` : ''}
            </div>`).join('')}
          </div>`;
        document.getElementById('startExamBtn').addEventListener('click', () => {
          examAnswers = {}; examSubmitted = false; examSecLeft = 300;
          if (examTimer) clearInterval(examTimer);
          examTimer = setInterval(() => {
            examSecLeft--;
            const el = document.getElementById('examCd');
            if (el) el.textContent = `${String(Math.floor(examSecLeft/60)).padStart(2,'0')}:${String(examSecLeft%60).padStart(2,'0')}`;
            if (examSecLeft <= 0) { clearInterval(examTimer); examTimer = null; examSubmitted = true; drawExam(); }
          }, 1000);
          drawExam();
        });
        const sb = document.getElementById('submitExamBtn');
        if (sb) sb.addEventListener('click', () => { if (examTimer) { clearInterval(examTimer); examTimer = null; } examSubmitted = true; drawExam(); notify('تم تصحيح الامتحان وعرض الشرح ✓'); });
        if (!examSubmitted) body.querySelectorAll('[data-eq]').forEach(b => b.addEventListener('click', () => { examAnswers[Number(b.dataset.eq)] = Number(b.dataset.eo); drawExam(); }));
      };
      drawExam();
    } else if (activeTool === 'challenge') {
      const idx = new Date().getDate() % CHALLENGES.length;
      const ch = CHALLENGES[idx];
      const st = rJson(K_CHALLENGE, { points: 0, doneDate: '' });
      const today = new Date().toISOString().slice(0, 10);
      const already = st.doneDate === today;
      body.innerHTML = `
        <div class="rounded-2xl p-5 text-[#FAF3EC] flex items-center justify-between" style="background: linear-gradient(125deg,#4A1422,#6E2034);">
          <div><div class="text-xs text-[#E6CFA2]">${esc(ch.title)}</div><div class="font-display text-2xl font-extrabold mt-0.5">نقاطك: ${st.points}</div></div>
          <span class="text-3xl">🏆</span>
        </div>
        <div class="card rounded-2xl p-4 space-y-3">
          <div class="font-extrabold text-sm">${esc(ch.q)}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${ch.opts.map((o, i) => `<button type="button" data-ch-opt="${i}" class="px-3 py-2.5 rounded-xl surface-alt border border-[var(--border)] text-xs font-bold hover:border-[#C8A25A]">${esc(o)}</button>`).join('')}</div>
          ${already ? '<div class="text-xs font-bold text-emerald-700 dark:text-emerald-300">✓ أكملت تحدي اليوم! تعال غداً لتحدٍ جديد.</div>' : ''}
        </div>`;
      body.querySelectorAll('[data-ch-opt]').forEach(b => b.addEventListener('click', () => {
        if (already) return;
        const ok = Number(b.dataset.chOpt) === ch.ans;
        if (ok) { st.points += 10; st.doneDate = today; wJson(K_CHALLENGE, st); notify('إجابة صحيحة! +10 نقاط 🎉'); renderActiveTool(); }
        else notify('حاول مرة أخرى!');
      }));
    } else if (activeTool === 'glossary') {
      body.innerHTML = `
        <input id="ugSearch" placeholder="ابحث في المصطلحات الجامعية لمختلف الكليات..." class="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs" />
        <div id="ugList" class="space-y-2"></div>`;
      const draw = (q = '') => {
        const fl = UNI_GLOSSARY.filter(g => !q || `${g.term} ${g.cat} ${g.def}`.includes(q));
        document.getElementById('ugList').innerHTML = fl.map(g => `
          <div class="card rounded-2xl p-3.5 space-y-1">
            <div class="flex items-center justify-between"><span class="font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">${esc(g.term)}</span><span class="px-2 py-0.5 rounded-full surface-alt text-[10px] font-bold">${esc(g.cat)}</span></div>
            <div class="text-xs leading-relaxed">${esc(g.def)}</div>
          </div>`).join('');
      };
      draw();
      document.getElementById('ugSearch').addEventListener('input', e => draw(e.target.value.trim()));
    } else if (activeTool === 'focus') {
      const log = rJson(K_FOCUS, { totalMins: 0, goalMins: 120 });
      const drawF = () => {
        const mm = String(Math.floor(focusLeft / 60)).padStart(2, '0');
        const ss = String(focusLeft % 60).padStart(2, '0');
        const pct = Math.min(100, Math.round((log.totalMins / Math.max(1, log.goalMins)) * 100));
        body.innerHTML = `
          <div class="card rounded-3xl p-6 text-center space-y-4">
            <div class="font-display text-5xl font-extrabold text-[#5B1A2A] dark:text-[#D9B56C]" dir="ltr" id="fcClock">${mm}:${ss}</div>
            <div class="flex justify-center gap-2">
              <button type="button" data-fc-min="25" class="px-3 py-1.5 rounded-xl surface-alt text-xs font-bold">25 د</button>
              <button type="button" data-fc-min="45" class="px-3 py-1.5 rounded-xl surface-alt text-xs font-bold">45 د</button>
              <button type="button" data-fc-min="5" class="px-3 py-1.5 rounded-xl surface-alt text-xs font-bold">استراحة 5 د</button>
            </div>
            <div class="flex justify-center gap-2">
              <button type="button" id="fcStartBtn" class="px-6 py-2.5 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">${focusRunning ? 'إيقاف مؤقت' : 'بدء الجلسة'}</button>
              <button type="button" id="fcLogBtn" class="px-4 py-2.5 rounded-xl bg-[#D9B56C] text-[#240D14] text-xs font-extrabold">+25 د مكتملة</button>
            </div>
            <div class="space-y-1 pt-2 border-t border-[var(--border)]">
              <div class="text-xs font-bold">وقت دراستك المسجّل: ${log.totalMins} / ${log.goalMins} دقيقة (${pct}%)</div>
              <div class="h-2.5 rounded-full bg-[var(--surface-alt)] overflow-hidden"><div class="h-full bg-[#C8A25A]" style="width:${pct}%"></div></div>
            </div>
          </div>`;
        body.querySelectorAll('[data-fc-min]').forEach(b => b.addEventListener('click', () => {
          if (focusTimer) { clearInterval(focusTimer); focusTimer = null; focusRunning = false; }
          focusLeft = Number(b.dataset.fcMin) * 60; drawF();
        }));
        document.getElementById('fcStartBtn').addEventListener('click', () => {
          if (focusRunning) { clearInterval(focusTimer); focusTimer = null; focusRunning = false; drawF(); return; }
          focusRunning = true;
          focusTimer = setInterval(() => {
            focusLeft--;
            const el = document.getElementById('fcClock');
            if (el) el.textContent = `${String(Math.floor(focusLeft/60)).padStart(2,'0')}:${String(focusLeft%60).padStart(2,'0')}`;
            if (focusLeft <= 0) { clearInterval(focusTimer); focusTimer = null; focusRunning = false; log.totalMins += 25; wJson(K_FOCUS, log); notify('انتهت جلسة التركيز! خذ استراحة 🎉'); drawF(); }
          }, 1000);
          drawF();
        });
        document.getElementById('fcLogBtn').addEventListener('click', () => { log.totalMins += 25; wJson(K_FOCUS, log); notify('تم تسجيل +25 دقيقة مذاكرة ✓'); drawF(); });
      };
      drawF();
    } else if (activeTool === 'majors') {
      body.innerHTML = `<div class="space-y-3">${MAJORS_MAP.map(m => `
        <div class="card rounded-2xl p-4 space-y-1.5">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">${esc(m.name)}</div>
          <div class="text-xs"><strong>المواد:</strong> ${esc(m.subjects)}</div>
          <div class="text-xs"><strong>المهارات المطلوبة:</strong> ${esc(m.skills)}</div>
          <div class="text-xs text-[#C8A25A] font-bold"><strong>المسارات المهنية:</strong> ${esc(m.careers)}</div>
        </div>`).join('')}</div>`;
    } else if (activeTool === 'achievements') {
      const list = rJson(K_ACHIEVE, []);
      body.innerHTML = `
        <form id="achForm" class="card rounded-2xl p-4 space-y-2.5">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">أضف دورة أو شهادة أو مهارة أو إنجازاً</div>
          <input id="achTitle" required placeholder="عنوان الإنجاز / الشهادة / المهارة" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
          <div class="grid grid-cols-2 gap-2">
            <select id="achType" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs font-bold"><option>دورة تدريبية</option><option>شهادة</option><option>مهارة</option><option>إنجاز جامعي</option></select>
            <input id="achDate" type="date" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
          </div>
          <button class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">حفظ في سجل إنجازاتي</button>
        </form>
        <div class="space-y-2">${list.map((a, i) => `
          <div class="card rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div><div class="font-extrabold text-xs sm:text-sm">${esc(a.title)}</div><div class="text-[11px] text-[var(--muted)]">${esc(a.type)} ${a.date ? '· ' + esc(a.date) : ''}</div></div>
            <button type="button" data-del-ach="${i}" class="text-xs text-red-500 px-2 py-1 rounded-lg hover:bg-red-500/10">حذف</button>
          </div>`).join('') || '<div class="text-xs text-[var(--muted)] text-center p-4">سجل إنجازاتك فارغ — ابدأ بإضافة أول دورة أو مهارة!</div>'}
        </div>`;
      document.getElementById('achForm').addEventListener('submit', e => {
        e.preventDefault();
        list.unshift({ title: document.getElementById('achTitle').value.trim(), type: document.getElementById('achType').value, date: document.getElementById('achDate').value });
        wJson(K_ACHIEVE, list); notify('تمت إضافة الإنجاز لسجلك ✓'); renderActiveTool();
      });
      body.querySelectorAll('[data-del-ach]').forEach(b => b.addEventListener('click', () => { list.splice(Number(b.dataset.delAch), 1); wJson(K_ACHIEVE, list); renderActiveTool(); }));
    } else if (activeTool === 'expenses') {
      const list = rJson(K_EXPENSES, []);
      const total = list.reduce((s, x) => s + Number(x.amount || 0), 0);
      body.innerHTML = `
        <div class="space-y-2">
          <div class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">المنح الدراسية وفرص الدعم الطلابي</div>
          ${SCHOLARSHIPS.map(s => `<div class="card rounded-2xl p-3.5 space-y-1"><div class="flex items-center justify-between gap-2"><span class="font-extrabold text-xs sm:text-sm">${esc(s.name)}</span><span class="px-2 py-0.5 rounded-full bg-[#C8A25A]/15 text-[#C8A25A] text-[10px] font-bold whitespace-nowrap">${esc(s.type)}</span></div><div class="text-xs text-[var(--muted)]">${esc(s.note)}</div></div>`).join('')}
        </div>
        <form id="expTrkForm" class="card rounded-2xl p-4 space-y-2.5">
          <div class="flex items-center justify-between"><span class="font-display font-extrabold text-sm text-[#5B1A2A] dark:text-[#E8C58E]">تنظيم مصروفاتك</span><span class="text-xs font-extrabold text-[#C8A25A]">الإجمالي: ${total.toFixed(0)} ج.م</span></div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input id="exItem" required placeholder="البند (مثال: كتب، مواصلات)" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
            <input id="exAmt" required type="number" min="1" placeholder="المبلغ (ج.م)" class="px-3 py-2 rounded-xl bg-[var(--surface-alt)] border border-[var(--border)] text-xs" />
            <button class="px-4 py-2 rounded-xl bg-[#5B1A2A] text-[#FAF5F2] text-xs font-extrabold">إضافة</button>
          </div>
        </form>
        <div class="space-y-1.5">${list.map((x, i) => `
          <div class="card rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span class="font-bold">${esc(x.item)}</span>
            <div class="flex items-center gap-2"><span class="font-extrabold text-[#C8A25A]">${x.amount} ج.م</span><button type="button" data-del-ex="${i}" class="text-red-500">حذف</button></div>
          </div>`).join('')}
        </div>`;
      document.getElementById('expTrkForm').addEventListener('submit', e => {
        e.preventDefault();
        list.unshift({ item: document.getElementById('exItem').value.trim(), amount: Number(document.getElementById('exAmt').value) });
        wJson(K_EXPENSES, list); notify('تم تسجيل المصروف ✓'); renderActiveTool();
      });
      body.querySelectorAll('[data-del-ex]').forEach(b => b.addEventListener('click', () => { list.splice(Number(b.dataset.delEx), 1); wJson(K_EXPENSES, list); renderActiveTool(); }));
    }
  }

  window.openCampusHub = openCampusHub;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUI);
  else injectUI();
})();
