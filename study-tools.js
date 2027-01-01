/* ابن الأزهر — أدوات المذاكرة المتقدمة: Flashcards + دليل العَروض + نقاط الالتزام (v75) */
(function () {
  'use strict';

  var K_MASTERED = 'ia_flashcards_mastered_v1';
  var K_STREAK = 'ia_study_streak_v1';

  var FLASHCARDS = [
    { id: 'fc1', cat: 'النحو', q: 'ما علامة رفع جمع المذكر السالم؟', a: 'الواو نيابةً عن الضمة، ويُنصب ويُجر بالياء (مثل: المسلمون / المسلمين).' },
    { id: 'fc2', cat: 'النحو', q: 'ما حكم الاسم المقصور في الإعراب؟', a: 'تُقدَّر عليه جميع الحركات الثلاث (الضمة والفتحة والكسرة) للتعذّر، مثل: الفتى.' },
    { id: 'fc3', cat: 'النحو', q: 'ما شروط إعراب الأسماء الستة بالحروف؟', a: 'أن تكون: مفردة، مكبّرة، مضافة لغير ياء المتكلم (أب، أخ، حم، فو، ذو، هن).' },
    { id: 'fc4', cat: 'النحو', q: 'ما الفرق بين المعرب والمبني؟', a: 'المعرب يتغيّر آخره بتغيّر العوامل الداخلة عليه، والمبني يلزم حالة واحدة لا تتغيّر.' },
    { id: 'fc5', cat: 'الصرف', q: 'ما هو الميزان الصرفي الأساسي في العربية؟', a: 'فَعَلَ (الفاء للحرف الأول، والعين للثاني، واللام للثالث)، وتُزاد حروف الزيادة (سألتمونيها) بلفظها.' },
    { id: 'fc6', cat: 'الصرف', q: 'ما حروف الزيادة في اللغة العربية؟', a: 'عشرة أحرف مجموعة في كلمة: «سألتمونيها» أو «اليوم تنساه».' },
    { id: 'fc7', cat: 'الصرف', q: 'ما الفعل المجرد والفعل المزيد؟', a: 'المجرد ما كانت جميع حروفه أصلية (ثلاثي أو رباعي)، والمزيد ما زيد فيه حرف أو أكثر على أصوله.' },
    { id: 'fc8', cat: 'البلاغة', q: 'ما أقسام علم البلاغة الثلاثة؟', a: '1) علم المعاني، 2) علم البيان (التشبيه والمجاز والكناية)، 3) علم البديع (المحسنات اللفظية والمعنوية).' },
    { id: 'fc9', cat: 'البلاغة', q: 'ما الفرق بين الخبر والإنشاء؟', a: 'الخبر كلام يحتمل الصدق والكذب لذاته، والإنشاء لا يحتمل الصدق والكذب (مثل الأمر والنهي والاستفهام).' },
    { id: 'fc10', cat: 'البلاغة', q: 'ما المقصود بالفصاحة في الكلام؟', a: 'خلوّه من تنافر الكلمات وضعف التأليف والتعقيد اللفظي والمعنوي مع فصاحة مفرداته.' },
    { id: 'fc11', cat: 'الأدب الجاهلي', q: 'ما سبب تسمية العصر الجاهلي بهذا الاسم؟', a: 'نسبةً إلى الجهالة (الطيش والحمق والسفه والعصبية) وليس الجهل بالقراءة والكتابة.' },
    { id: 'fc12', cat: 'الأدب الجاهلي', q: 'ما هي المعلّقات؟', a: 'قصائد طوال من أجود الشعر الجاهلي، عُلّقت بأذهان العرب (وقيل كُتبت بماء الذهب وعُلّقت بأستار الكعبة).' },
    { id: 'fc13', cat: 'الأدب الجاهلي', q: 'من أشهر شعراء المعلّقات؟', a: 'امرؤ القيس، طرفة بن العبد، زهير بن أبي سلمى، لبيد بن ربيعة، عمرو بن كلثوم، عنترة بن شداد، والحارث بن حلزة.' },
    { id: 'fc14', cat: 'الأدب الجاهلي', q: 'ما أشهر أغراض الشعر الجاهلي؟', a: 'الفخر، الحماسة، الغزل، الوصف، المدح، الهجاء، الرثاء، والاعتذار.' }
  ];

  var PROSODY_METERS = [
    { name: 'الطويل', key: 'طويلٌ له دون البحور فضائلُ', pattern: 'فعولن مفاعيلن فعولن مفاعيلن' },
    { name: 'المديد', key: 'لمديد الشعر عندي صفاتُ', pattern: 'فاعلاتن فاعلن فاعلاتن' },
    { name: 'البسيط', key: 'إن البسيط لديه يُبسط الأملُ', pattern: 'مستفعلن فاعلن مستفعلن فاعلن' },
    { name: 'الوافر', key: 'بحور الشعر وافرها جميلُ', pattern: 'مفاعلتن مفاعلتن فعولن' },
    { name: 'الكامل', key: 'كمل الجمال من البحور الكاملُ', pattern: 'متفاعلن متفاعلن متفاعلن' },
    { name: 'الهزج', key: 'على الأهزاج تسهيلُ', pattern: 'مفاعيلن مفاعيلن' },
    { name: 'الرجز', key: 'في أبحر الأرجاز بحرٌ يسهلُ', pattern: 'مستفعلن مستفعلن مستفعلن' },
    { name: 'الرمل', key: 'رمل الأبحر ترويه الثقاتُ', pattern: 'فاعلاتن فاعلاتن فاعلاتن' },
    { name: 'السريع', key: 'بحرٌ سريعٌ ما له ساحلُ', pattern: 'مستفعلن مستفعلن فاعلن' },
    { name: 'المنسرح', key: 'منسرحٌ فيه يُضرب المثلُ', pattern: 'مستفعلن مفعولاتُ مستفعلن' },
    { name: 'الخفيف', key: 'يا خفيفاً خفّت به الحركاتُ', pattern: 'فاعلاتن مستفعلن فاعلاتن' },
    { name: 'المضارع', key: 'تُعدّ المضارعاتُ', pattern: 'مفاعيلن فاعلاتن' },
    { name: 'المقتضب', key: 'اقتضب كما سألوا', pattern: 'مفعولاتُ مستفعلن' },
    { name: 'المجتث', key: 'إن جُثّت الحركاتُ', pattern: 'مستفعلن فاعلاتن' },
    { name: 'المتقارب', key: 'عن المتقارب قال الخليلُ', pattern: 'فعولن فعولن فعولن فعولن' },
    { name: 'المتدارك (الخبب)', key: 'حركات المُحدث تنتقلُ', pattern: 'فاعلن فاعلن فاعلن فاعلن' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getJson(k, fb) {
    try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fb : v; } catch (e) { return fb; }
  }
  function setJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function updateStreak() {
    var today = new Date().toISOString().slice(0, 10);
    var st = getJson(K_STREAK, { days: 0, last: '', points: 0 });
    if (st.last !== today) {
      var yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      st.days = (st.last === yest) ? (st.days + 1) : 1;
      st.last = today;
      st.points = (st.points || 0) + 5;
      setJson(K_STREAK, st);
    }
    return st;
  }

  function addPoints(n) {
    var st = updateStreak();
    st.points = (st.points || 0) + n;
    setJson(K_STREAK, st);
    updateStreakChip();
  }

  function updateStreakChip() {
    var el = document.getElementById('iaStreakBadgeText');
    if (!el) return;
    var st = getJson(K_STREAK, { days: 1, points: 0 });
    el.textContent = st.days + ' يوم · ' + (st.points || 0) + ' نقطة';
  }

  function injectStyles() {
    if (document.getElementById('iaStudyToolsStyle')) return;
    var st = document.createElement('style');
    st.id = 'iaStudyToolsStyle';
    st.textContent = [
      '.ia-st-overlay { position: fixed; inset: 0; z-index: 92; background: rgba(14,6,9,0.78); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); display: none; align-items: flex-end; justify-content: center; }',
      '.ia-st-overlay.open { display: flex; }',
      '@media (min-width: 640px) { .ia-st-overlay { align-items: center; padding: 16px; } }',
      '.ia-st-sheet { width: 100%; max-width: 640px; max-height: 90dvh; display: flex; flex-direction: column; border-radius: 24px 24px 0 0; overflow: hidden; border: 1px solid rgba(200,162,90,0.42); background: var(--bg, #FAF6F1); color: var(--text, #240D14); box-shadow: 0 24px 60px rgba(0,0,0,0.4); }',
      '@media (min-width: 640px) { .ia-st-sheet { border-radius: 24px; } }',
      'html.dark .ia-st-sheet { background: linear-gradient(180deg, #1A0D13 0%, #10070B 100%); color: #FAF3E8; border-color: rgba(217,181,108,0.34); }',
      '.ia-st-head { background: linear-gradient(135deg, #4A1523 0%, #5B1A2A 100%); color: #FAF6F1; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 1px solid rgba(200,162,90,0.4); flex-shrink: 0; }',
      '.ia-st-close { min-height: 34px; padding: 5px 12px; border-radius: 10px; background: rgba(255,255,255,0.12); border: 1px solid rgba(240,213,148,0.34); color: #FAF6F1; font-size: 11.5px; font-weight: 800; cursor: pointer; }',
      '.ia-st-body { padding: 16px; overflow-y: auto; flex: 1; }',
      '.ia-fc-box { min-height: 190px; border-radius: 20px; padding: 22px 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; cursor: pointer; border: 1px solid rgba(200,162,90,0.48); background: linear-gradient(145deg, #5B1A2A 0%, #3E101C 100%); color: #FAF6F1; transition: transform .14s ease; }',
      '.ia-fc-box.flipped { background: var(--surface, #FFFDFB); color: var(--text, #240D14); }',
      'html.dark .ia-fc-box.flipped { background: rgba(38,19,27,0.92); color: #FAF3E8; }',
      '.ia-fc-box:active { transform: scale(0.985); }',
      '.ia-st-pill { padding: 6px 11px; border-radius: 999px; border: 1px solid rgba(200,162,90,0.35); background: var(--surface-alt, #F5EFE9); color: var(--text, #4A1523); font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }',
      '.ia-st-pill.active { background: #5B1A2A; color: #F0D594; border-color: #C8A25A; }',
      'html.dark .ia-st-pill { background: rgba(42,20,29,0.8); color: #F2E4D1; }',
      'html.dark .ia-st-pill.active { background: #6E2135; color: #F0D594; }',
      '.ia-st-btn { min-height: 40px; padding: 8px 14px; border-radius: 12px; font-size: 12px; font-weight: 800; cursor: pointer; border: 1px solid rgba(200,162,90,0.42); }',
      '.ia-st-meter { border-radius: 14px; padding: 12px 14px; border: 1px solid rgba(200,162,90,0.28); background: var(--surface, #FFFDFB); }',
      'html.dark .ia-st-meter { background: rgba(30,15,21,0.85); border-color: rgba(217,181,108,0.26); }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureModal(id, title, sub) {
    var m = document.getElementById(id);
    if (m) return m;
    m = document.createElement('div');
    m.id = id;
    m.className = 'ia-st-overlay p36-modal';
    m.innerHTML = [
      '<div class="ia-st-sheet">',
      '  <div class="ia-st-head">',
      '    <div><div style="font-size:15px;font-weight:900;">' + esc(title) + '</div><div style="font-size:11px;color:#F0D594;">' + esc(sub) + '</div></div>',
      '    <button type="button" class="ia-st-close" data-st-close="1">إغلاق ✕</button>',
      '  </div>',
      '  <div class="ia-st-body" data-st-body="1"></div>',
      '</div>'
    ].join('');
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-st-close]')) m.classList.remove('open'); });
    return m;
  }

  /* ── Flashcards Modal ── */
  function openFlashcards() {
    injectStyles();
    var m = ensureModal('iaFlashcardsModal', 'بطاقات المراجعة السريعة', 'اضغط على البطاقة لقلبها ورؤية الإجابة');
    var body = m.querySelector('[data-st-body]');
    var cat = 'الكل';
    var idx = 0;
    var flipped = false;

    function getList() {
      return cat === 'الكل' ? FLASHCARDS : FLASHCARDS.filter(function (c) { return c.cat === cat; });
    }

    function render() {
      var mastered = getJson(K_MASTERED, []);
      var list = getList();
      if (idx >= list.length) idx = 0;
      if (idx < 0) idx = list.length - 1;
      var card = list[idx];
      var isDone = card && mastered.indexOf(card.id) !== -1;
      var cats = ['الكل', 'النحو', 'الصرف', 'البلاغة', 'الأدب الجاهلي'];

      body.innerHTML = [
        '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;">',
        cats.map(function (c) { return '<button type="button" class="ia-st-pill ' + (c === cat ? 'active' : '') + '" data-fc-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join(''),
        '</div>',
        '<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:var(--muted,#7A6369);margin-bottom:10px;">',
        '  <span>بطاقة ' + (idx + 1) + ' من ' + list.length + ' · ' + esc(card.cat) + '</span>',
        '  <span style="color:#C8A25A;">محفوظ: ' + mastered.length + '/' + FLASHCARDS.length + '</span>',
        '</div>',
        '<div class="ia-fc-box ' + (flipped ? 'flipped' : '') + '" id="iaFcCard">',
        '  <div style="font-size:10.5px;font-weight:800;color:' + (flipped ? '#C8A25A' : '#F0D594') + ';margin-bottom:10px;">' + (flipped ? 'الإجابة' : 'السؤال — اضغط للقلب') + '</div>',
        '  <div style="font-size:15.5px;font-weight:800;line-height:1.65;">' + esc(flipped ? card.a : card.q) + '</div>',
        '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">',
        '  <button type="button" id="iaFcPrev" class="ia-st-btn" style="background:var(--surface-alt,#F5EFE9);color:var(--text,#4A1523);">السابق</button>',
        '  <button type="button" id="iaFcNext" class="ia-st-btn" style="background:var(--surface-alt,#F5EFE9);color:var(--text,#4A1523);">التالي ←</button>',
        '</div>',
        '<button type="button" id="iaFcMasterBtn" class="ia-st-btn" style="width:100%;margin-top:8px;background:' + (isDone ? '#2F5D50' : '#5B1A2A') + ';color:#FAF6F1;">' + (isDone ? '✓ تم حفظها (اضغط للإلغاء)' : 'علّم عليها «اتحفظت» (+10 نقاط)') + '</button>'
      ].join('');

      body.querySelectorAll('[data-fc-cat]').forEach(function (b) {
        b.addEventListener('click', function () { cat = b.getAttribute('data-fc-cat'); idx = 0; flipped = false; render(); });
      });
      body.querySelector('#iaFcCard').addEventListener('click', function () { flipped = !flipped; render(); });
      body.querySelector('#iaFcPrev').addEventListener('click', function () { idx--; flipped = false; render(); });
      body.querySelector('#iaFcNext').addEventListener('click', function () { idx++; flipped = false; render(); });
      body.querySelector('#iaFcMasterBtn').addEventListener('click', function () {
        var arr = getJson(K_MASTERED, []);
        var pos = arr.indexOf(card.id);
        if (pos === -1) { arr.push(card.id); addPoints(10); }
        else arr.splice(pos, 1);
        setJson(K_MASTERED, arr);
        render();
      });
    }

    render();
    m.classList.add('open');
  }

  /* ── Prosody Guide Modal (البحور الستة عشر) ── */
  function openProsody() {
    injectStyles();
    var m = ensureModal('iaProsodyModal', 'دليل العَروض والبحور', 'البحور الستة عشر بمفاتيحها وتفعيلاتها');
    var body = m.querySelector('[data-st-body]');
    body.innerHTML = [
      '<input id="iaProsodySearch" type="search" placeholder="ابحث باسم البحر أو التفعيلة..." style="width:100%;min-height:40px;padding:8px 12px;border-radius:12px;border:1px solid rgba(200,162,90,0.35);background:var(--surface,#FFFDFB);color:var(--text,#240D14);font-size:12.5px;margin-bottom:10px;outline:none;" />',
      '<div id="iaProsodyList" style="display:grid;gap:8px;"></div>'
    ].join('');

    var inp = body.querySelector('#iaProsodySearch');
    var listEl = body.querySelector('#iaProsodyList');

    function renderList() {
      var q = (inp.value || '').trim().toLowerCase();
      var rows = q ? PROSODY_METERS.filter(function (x) { return (x.name + ' ' + x.key + ' ' + x.pattern).toLowerCase().indexOf(q) !== -1; }) : PROSODY_METERS;
      listEl.innerHTML = rows.length ? rows.map(function (x) {
        return [
          '<div class="ia-st-meter">',
          '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
          '    <div style="font-size:14px;font-weight:900;color:#C8A25A;">بحر ' + esc(x.name) + '</div>',
          '    <span style="font-size:10px;font-weight:700;opacity:.75;">وزن</span>',
          '  </div>',
          '  <div style="font-size:12px;font-weight:700;margin-top:4px;line-height:1.5;">' + esc(x.key) + '</div>',
          '  <div style="font-size:11.5px;color:var(--muted,#7A6369);margin-top:4px;">' + esc(x.pattern) + '</div>',
          '</div>'
        ].join('');
      }).join('') : '<div style="text-align:center;padding:24px;font-size:12px;opacity:.75;">لا توجد نتائج مطابقة</div>';
    }

    inp.addEventListener('input', renderList);
    renderList();
    m.classList.add('open');
  }

  /* ── Inject compact royal 2-card strip on Home ── */
  function injectHomeStrip() {
    if (document.getElementById('iaStudyToolsStrip')) return;
    var anchor = document.getElementById('homeOpenCollegeBooksBtn');
    if (!anchor || !anchor.parentNode) return;
    injectStyles();
    var st = updateStreak();

    var wrap = document.createElement('div');
    wrap.id = 'iaStudyToolsStrip';
    wrap.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;';
    wrap.innerHTML = [
      '<button type="button" id="iaOpenFlashcardsBtn" class="card rounded-2xl p-3 text-right flex items-center gap-2.5 transition active:scale-[0.98]">',
      '  <span class="ico3d w-10 h-10 rounded-xl shrink-0 inline-flex items-center justify-center" style="background:rgba(91,26,42,0.08);color:#5B1A2A;border:1px solid rgba(200,162,90,0.32);">',
      '    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="16" height="12" rx="2"/><path d="M6 2h14a2 2 0 0 1 2 2v10"/></svg>',
      '  </span>',
      '  <span style="min-width:0;">',
      '    <span style="display:block;font-size:12.5px;font-weight:800;line-height:1.3;">بطاقات المراجعة</span>',
      '    <span id="iaStreakBadgeText" style="display:block;font-size:10px;color:#C8A25A;font-weight:700;margin-top:1px;">' + st.days + ' يوم · ' + (st.points || 0) + ' نقطة</span>',
      '  </span>',
      '</button>',
      '<button type="button" id="iaOpenProsodyBtn" class="card rounded-2xl p-3 text-right flex items-center gap-2.5 transition active:scale-[0.98]">',
      '  <span class="ico3d w-10 h-10 rounded-xl shrink-0 inline-flex items-center justify-center" style="background:rgba(91,26,42,0.08);color:#5B1A2A;border:1px solid rgba(200,162,90,0.32);">',
      '    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M12 6v6l4 2"/></svg>',
      '  </span>',
      '  <span style="min-width:0;">',
      '    <span style="display:block;font-size:12.5px;font-weight:800;line-height:1.3;">دليل العَروض</span>',
      '    <span style="display:block;font-size:10px;opacity:.72;margin-top:1px;">البحور والتفعيلات</span>',
      '  </span>',
      '</button>'
    ].join('');

    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    document.getElementById('iaOpenFlashcardsBtn').addEventListener('click', openFlashcards);
    document.getElementById('iaOpenProsodyBtn').addEventListener('click', openProsody);
  }

  window.__iaOpenFlashcards = openFlashcards;
  window.__iaOpenProsody = openProsody;

  function init() {
    if (document.getElementById('apanel-lectures')) return; /* student site only */
    updateStreak();
    injectHomeStrip();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
