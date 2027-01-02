/* ابن الأزهر — Complete Professional Homepage Design System (v83)
 * - 100% crisp inline SVG icons (zero emojis)
 * - Strict Royal Al-Azhar palette (Burgundy primary, Gold detail accents, Ivory/Obsidian surfaces)
 * - High-contrast Light & Dark mode, calm low-opacity backdrop scrim, no overlapping/truncated items
 * - Compact Recent Student Posts card, equal-height 2x2 section grid, polished header, bottom nav & footer
 * - Preserves 100% of existing DOM handlers, links, database connections & full-screen folder pages
 */
(function () {
  'use strict';

  var SVG = {
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/><path d="m9 14 2 2 4-4"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    feather: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>',
    timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>'
  };

  var FOLDERS = [
    {
      id: 'study',
      icon: SVG.book,
      title: 'الدراسة والكتب',
      sub: 'الكتب PDF، المواد، والجدول',
      items: [
        { icon: SVG.book, title: 'كتب اللغة العربية PDF', sub: 'أربع فرق دراسية وقراءة مباشرة', action: function () { if (window.__iaOpenArabicYears) window.__iaOpenArabicYears(); else clickEl('#homeOpenCollegeBooksBtn'); } },
        { icon: SVG.cap, title: 'كليات الأزهر', sub: 'كلية اللغة العربية', action: function () { clickEl('#homeOpenFacultiesBtn') || (window.__iaOpenCollegeBooks && window.__iaOpenCollegeBooks()); } },
        { icon: SVG.spark, title: 'المساعد الذكي', sub: 'تلخيص الدروس وأسئلة المراجعة', action: function () { clickEl('#homeOpenAssistantBtn'); } },
        { icon: SVG.calendar, title: 'الجدول الدراسي', sub: 'مواعيد المحاضرات الأسبوعية', action: function () { clickEl('#openScheduleModalBtn'); } },
        { icon: SVG.clock, title: 'التقويم الدراسي', sub: 'الأحداث والمواعيد المهمة', action: function () { openById('calendarModal'); } }
      ]
    },
    {
      id: 'practice',
      icon: SVG.check,
      title: 'المذاكرة والاختبارات',
      sub: 'بنك الأسئلة، البطاقات، والعَروض',
      items: [
        { icon: SVG.check, title: 'بنك الأسئلة والامتحانات', sub: 'تصحيح فوري مع شرح الإجابة', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('quiz'); } },
        { icon: SVG.layers, title: 'بطاقات المراجعة', sub: '14 بطاقة مراجعة سريعة', action: function () { clickEl('#homeOpenFlashcardsBtn') || clickEl('#openFlashcardsBtn'); } },
        { icon: SVG.feather, title: 'دليل العَروض', sub: '16 بحراً شعرياً بالتفعيلات', action: function () { clickEl('#homeOpenArudBtn') || clickEl('#openArudBtn'); } },
        { icon: SVG.timer, title: 'رفيق التركيز', sub: 'مؤقت جلسات المذاكرة', action: function () { openById('pomodoroModal'); } },
        { icon: SVG.note, title: 'ملاحظاتي السريعة', sub: 'حفظ وتعديل الملاحظات الشخصية', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('notes'); } },
        { icon: SVG.calendar, title: 'مواعيد الامتحانات', sub: 'العدّاد التنازلي للاختبارات', action: function () { clickEl('#openExamsModalBtn'); } }
      ]
    },
    {
      id: 'community',
      icon: SVG.users,
      title: 'المجتمع والخدمات',
      sub: 'المنشورات، المجموعات، والدعم',
      items: [
        { icon: SVG.pen, title: 'المنشورات الحديثة للطلاب', sub: 'انشر سؤالاً أو ملخصاً لزملائك', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('community'); } },
        { icon: SVG.users, title: 'مجموعات المذاكرة', sub: 'انضم أو أنشئ مجموعة جديدة', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('groups'); } },
        { icon: SVG.chat, title: 'الدعم والمقترحات', sub: 'إرسال تذكرة ومتابعة رد الإدارة', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('support'); } },
        { icon: SVG.bell, title: 'الإشعارات والتنبيهات', sub: 'تنبيهات المنصة الصوتية للهاتف', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('notifs'); } },
        { icon: SVG.bag, title: 'متجر الكتب PDF', sub: 'المذكرات والكتب المدفوعة', action: function () { clickEl('[data-open-store]') || clickEl('#openFeedbackModalBtn'); } }
      ]
    },
    {
      id: 'account',
      icon: SVG.moon,
      title: 'الإسلامي وحسابي',
      sub: 'الملف الأكاديمي، القرآن، والصلاة',
      items: [
        { icon: SVG.user, title: 'ملفي الأكاديمي', sub: 'الفرقة، الهدف، وتقدم المواد', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('profile'); } },
        { icon: SVG.moon, title: 'القرآن والأذكار', sub: 'الورد اليومي والأذكار المأثورة', action: function () { switchBottomTab('dhikr'); } },
        { icon: SVG.clock, title: 'مواقيت الصلاة', sub: 'المواعيد المحلية اليومية', action: function () { openById('prayerModal'); } },
        { icon: SVG.star, title: 'المحفوظات والمفضلة', sub: 'العناصر والكتب المحفوظة', action: function () { openById('savedHubModal'); } },
        { icon: SVG.chart, title: 'متابعة مستواي', sub: 'إحصائيات الإنجاز والمراجعة', action: function () { openById('progressModal'); } }
      ]
    }
  ];

  function clickEl(sel) { var el = document.querySelector(sel); if (el) { el.click(); return true; } return false; }
  function openById(id) { var m = document.getElementById(id); if (m) { m.classList.add('open'); m.style.display = 'flex'; } }
  function switchBottomTab(tab) { var btn = document.querySelector('[data-tab="' + tab + '"], #tab-' + tab); if (btn) btn.click(); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function injectStyles() {
    if (document.getElementById('iaDesignSystemV83')) return;
    var st = document.createElement('style');
    st.id = 'iaDesignSystemV83';
    st.textContent =
      '/* ===== 1. Unified Design Tokens (Light & Dark) ===== */' +
      ':root {' +
        '--ia83-bg: #F8F4EE;' +
        '--ia83-surface: #FFFFFF;' +
        '--ia83-surface-2: #FBF8F4;' +
        '--ia83-burg: #5B1A2A;' +
        '--ia83-burg-deep: #3E101C;' +
        '--ia83-burg-soft: rgba(91, 26, 42, 0.08);' +
        '--ia83-gold: #B89143;' +
        '--ia83-gold-soft: rgba(184, 145, 67, 0.14);' +
        '--ia83-text: #231317;' +
        '--ia83-muted: #665459;' +
        '--ia83-border: #E8DFD5;' +
        '--ia83-shadow: 0 4px 16px rgba(42, 16, 23, 0.055);' +
        '--ia83-scrim: rgba(248, 244, 238, 0.90);' +
      '}' +
      'html.dark {' +
        '--ia83-bg: #0D0A0C;' +
        '--ia83-surface: #171215;' +
        '--ia83-surface-2: #1E171B;' +
        '--ia83-burg: #5B1A2A;' +
        '--ia83-burg-deep: #2A0C14;' +
        '--ia83-burg-soft: rgba(201, 74, 103, 0.14);' +
        '--ia83-gold: #D9B56C;' +
        '--ia83-gold-soft: rgba(217, 181, 108, 0.14);' +
        '--ia83-text: #F6EFE6;' +
        '--ia83-muted: #B6A6AA;' +
        '--ia83-border: rgba(255, 255, 255, 0.09);' +
        '--ia83-shadow: 0 8px 24px rgba(0, 0, 0, 0.32);' +
        '--ia83-scrim: rgba(13, 10, 12, 0.91);' +
      '}' +

      '/* ===== 2. Calm Backdrop & Remove Heavy Calligraphy Noise ===== */' +
      'html, body { background-color: var(--ia83-bg) !important; color: var(--ia83-text) !important; }' +
      'body::before { opacity: 0.14 !important; filter: saturate(0.7) !important; }' +
      'body::after {' +
        'content: "" !important; position: fixed !important; inset: 0 !important; z-index: -1 !important;' +
        'background: var(--ia83-scrim) !important; pointer-events: none !important;' +
      '}' +
      '/* Hide giant background decorative calligraphy text if present */' +
      '[class*="watermark"], .bg-calligraphy, #iaBgWatermark { display: none !important; opacity: 0 !important; }' +

      '/* ===== 3. Clean Sticky Top Header ===== */' +
      'header {' +
        'position: sticky !important; top: 0 !important; z-index: 40 !important;' +
        'background: var(--ia83-surface) !important;' +
        'border-bottom: 1px solid var(--ia83-border) !important;' +
        'box-shadow: 0 2px 10px rgba(0,0,0,0.04) !important;' +
        'backdrop-filter: blur(12px) !important;' +
      '}' +
      'html.dark header {' +
        'background: rgba(20, 15, 18, 0.94) !important;' +
        'border-bottom-color: var(--ia83-border) !important;' +
      '}' +
      'header button {' +
        'min-width: 36px !important; height: 36px !important; border-radius: 10px !important;' +
        'box-shadow: none !important; transition: background .15s ease, transform .12s ease !important;' +
      '}' +
      'header button:active { transform: scale(0.95) !important; }' +

      '/* ===== 4. Clean Bottom Navigation Bar ===== */' +
      'nav.bottom-nav {' +
        'background: var(--ia83-surface) !important;' +
        'border-top: 1px solid var(--ia83-border) !important;' +
        'padding-bottom: max(6px, env(safe-area-inset-bottom)) !important;' +
        'box-shadow: 0 -4px 18px rgba(0,0,0,0.04) !important;' +
      '}' +
      'html.dark nav.bottom-nav { background: rgba(18, 13, 16, 0.96) !important; }' +
      'nav.bottom-nav button {' +
        'transition: color .18s ease, transform .14s ease !important;' +
      '}' +
      'nav.bottom-nav button svg { width: 20px !important; height: 20px !important; }' +
      'nav.bottom-nav button.active, nav.bottom-nav button[aria-current="page"] {' +
        'color: var(--ia83-burg) !important; font-weight: 800 !important;' +
      '}' +
      'html.dark nav.bottom-nav button.active, html.dark nav.bottom-nav button[aria-current="page"] {' +
        'color: var(--ia83-gold) !important;' +
      '}' +

      '/* ===== 5. Ultra-Clean Homepage Container ===== */' +
      '#view-home { padding-bottom: 92px !important; }' +
      '#view-home > *:not(#iaCleanHomeV82):not(footer):not(.ia-site-footer):not(#iaSignatureFooter):not(#iaDynamicSectionsHost):not(#iacmsHomeHost):not(#iacmsMenuBar) { display: none !important; }' +
      '#iaCleanHomeV82 { display: flex; flex-direction: column; gap: 18px; padding: 10px 2px 12px; max-width: 680px; margin: 0 auto; width: 100%; box-sizing: border-box; }' +

      '/* ===== 6. Compact Recent Student Posts Card ===== */' +
      '.ia83-posts-card {' +
        'width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px;' +
        'padding: 13px 14px; border-radius: 16px;' +
        'background: linear-gradient(135deg, #4A1422 0%, #5B1A2A 100%);' +
        'border: 1px solid rgba(184, 145, 67, 0.35);' +
        'box-shadow: 0 6px 18px rgba(74, 20, 34, 0.18);' +
        'color: #FFFFFF; cursor: pointer; text-align: right; font-family: inherit;' +
        'transition: transform .13s ease, opacity .15s ease;' +
      '}' +
      '.ia83-posts-card:active { transform: scale(0.985); }' +
      '.ia83-posts-main { display: flex; align-items: center; gap: 11px; min-width: 0; }' +
      '.ia83-posts-ico {' +
        'width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0;' +
        'display: flex; align-items: center; justify-content: center;' +
        'background: rgba(255, 255, 255, 0.12); border: 1px solid rgba(217, 181, 108, 0.38); color: #F1D592;' +
      '}' +
      '.ia83-posts-ico svg { width: 19px; height: 19px; }' +
      '.ia83-posts-title { font-size: 14px; font-weight: 800; color: #FFFFFF; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
      '.ia83-posts-sub { font-size: 11px; color: rgba(255, 245, 232, 0.80); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
      '.ia83-posts-cta {' +
        'flex-shrink: 0; padding: 6px 12px; border-radius: 10px;' +
        'background: rgba(217, 181, 108, 0.22); border: 1px solid rgba(217, 181, 108, 0.48);' +
        'color: #F6DF9F; font-size: 11px; font-weight: 800; white-space: nowrap;' +
      '}' +

      '/* ===== 7. Main 4 Sections Grid (Equal Height, Strict Contrast) ===== */' +
      '.ia83-sec-head { display: flex; align-items: center; justify-content: space-between; padding: 0 2px; margin-bottom: -6px; }' +
      '.ia83-sec-title { font-size: 14.5px; font-weight: 800; color: var(--ia83-burg); }' +
      'html.dark .ia83-sec-title { color: var(--ia83-text); }' +
      '.ia83-sec-badge { font-size: 11px; font-weight: 700; color: var(--ia83-muted); background: var(--ia83-surface); border: 1px solid var(--ia83-border); padding: 3px 9px; border-radius: 999px; }' +
      '.ia83-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; align-items: stretch; }' +
      '.ia83-card {' +
        'height: 100%; min-height: 136px; box-sizing: border-box;' +
        'display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 10px;' +
        'padding: 15px 13px; border-radius: 16px;' +
        'background: var(--ia83-surface); border: 1px solid var(--ia83-border);' +
        'box-shadow: var(--ia83-shadow); text-align: right; cursor: pointer; font-family: inherit;' +
        'transition: transform .13s ease, border-color .16s ease, box-shadow .16s ease;' +
      '}' +
      '.ia83-card:active { transform: scale(0.975); border-color: var(--ia83-gold); }' +
      '.ia83-card-ico {' +
        'width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;' +
        'display: flex; align-items: center; justify-content: center;' +
        'background: var(--ia83-burg-soft); border: 1px solid rgba(184, 145, 67, 0.25); color: var(--ia83-burg);' +
      '}' +
      'html.dark .ia83-card-ico { background: rgba(91, 26, 42, 0.45); color: #F1D592; border-color: rgba(217, 181, 108, 0.28); }' +
      '.ia83-card-ico svg { width: 20px; height: 20px; }' +
      '.ia83-card-title { font-size: 13.5px; font-weight: 800; color: var(--ia83-text); line-height: 1.3; }' +
      '.ia83-card-sub { font-size: 11px; color: var(--ia83-muted); line-height: 1.45; margin-top: 2px; }' +

      '/* ===== 8. Compact Clean Footer ===== */' +
      '#view-home footer, #iaSignatureFooter {' +
        'background: transparent !important; border-top: 1px solid var(--ia83-border) !important;' +
        'margin-top: 18px !important; padding: 14px 8px 10px !important; text-align: center !important;' +
        'color: var(--ia83-muted) !important; font-size: 11.5px !important; line-height: 1.7 !important;' +
        'box-shadow: none !important;' +
      '}' +

      '/* ===== 9. Full-Screen Folder Page (Light & Dark Adaptive) ===== */' +
      '#iah82Sheet { position: fixed; inset: 0; z-index: 9996; background: var(--ia83-bg); display: none; flex-direction: column; direction: rtl; font-family: inherit; }' +
      '#iah82Sheet.open { display: flex; }' +
      '.ia83-page-head {' +
        'display: flex; align-items: center; justify-content: space-between; gap: 10px;' +
        'padding: 14px 16px; background: var(--ia83-surface); color: var(--ia83-text);' +
        'border-bottom: 1px solid var(--ia83-border); flex-shrink: 0;' +
      '}' +
      '.ia83-page-title { display: flex; align-items: center; gap: 10px; }' +
      '.ia83-page-title-ico { width: 38px; height: 38px; border-radius: 11px; display: flex; align-items: center; justify-content: center; background: var(--ia83-burg-soft); color: var(--ia83-burg); }' +
      'html.dark .ia83-page-title-ico { background: rgba(91,26,42,.5); color: #F1D592; }' +
      '.ia83-page-title-ico svg { width: 19px; height: 19px; }' +
      '.ia83-back-btn {' +
        'display: inline-flex; align-items: center; gap: 5px; padding: 7px 12px; border-radius: 10px;' +
        'background: var(--ia83-burg-soft); border: 1px solid var(--ia83-border);' +
        'color: var(--ia83-burg); font-size: 12px; font-weight: 800; cursor: pointer; font-family: inherit;' +
      '}' +
      'html.dark .ia83-back-btn { color: #F1D592; background: rgba(255,255,255,0.06); }' +
      '.ia83-back-btn svg { width: 15px; height: 15px; }' +
      '.ia83-page-grid {' +
        'flex: 1; overflow-y: auto; padding: 14px; display: grid; grid-template-columns: 1fr 1fr;' +
        'gap: 10px; align-content: start; max-width: 680px; width: 100%; margin: 0 auto; box-sizing: border-box;' +
      '}' +
      '.ia83-item {' +
        'height: 100%; min-height: 112px; box-sizing: border-box; display: flex; flex-direction: column; gap: 7px;' +
        'padding: 13px 12px; border-radius: 14px; background: var(--ia83-surface); border: 1px solid var(--ia83-border);' +
        'box-shadow: var(--ia83-shadow); text-align: right; cursor: pointer; font-family: inherit;' +
        'transition: transform .12s ease, border-color .15s ease;' +
      '}' +
      '.ia83-item:active { transform: scale(0.97); border-color: var(--ia83-gold); }' +
      '.ia83-item-ico { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: var(--ia83-gold-soft); color: var(--ia83-burg); }' +
      'html.dark .ia83-item-ico { color: #F1D592; }' +
      '.ia83-item-ico svg { width: 17px; height: 17px; }' +
      '.ia83-item strong { font-size: 12.5px; font-weight: 800; color: var(--ia83-text); line-height: 1.3; }' +
      '.ia83-item span { font-size: 11px; color: var(--ia83-muted); line-height: 1.4; }';
    document.head.appendChild(st);
  }

  function openFolder(folder) {
    var sheet = document.getElementById('iah82Sheet');
    if (!sheet) return;
    sheet.innerHTML =
      '<div class="ia83-page-head">' +
        '<div class="ia83-page-title">' +
          '<div class="ia83-page-title-ico">' + folder.icon + '</div>' +
          '<div><div style="font-size:15px;font-weight:800;">' + esc(folder.title) + '</div><div style="font-size:11px;color:var(--ia83-muted);">' + folder.items.length + ' خدمات متاحة</div></div>' +
        '</div>' +
        '<button type="button" class="ia83-back-btn" id="ia83BackBtn"><span>رجوع</span>' + SVG.arrowLeft + '</button>' +
      '</div>' +
      '<div class="ia83-page-grid">' +
        folder.items.map(function (it, i) {
          return '<button type="button" class="ia83-item" data-item-idx="' + i + '">' +
            '<div class="ia83-item-ico">' + it.icon + '</div>' +
            '<strong>' + esc(it.title) + '</strong>' +
            '<span>' + esc(it.sub) + '</span>' +
          '</button>';
        }).join('') +
      '</div>';
    sheet.classList.add('open');
    sheet.querySelector('#ia83BackBtn').onclick = function () { sheet.classList.remove('open'); };
    sheet.querySelectorAll('[data-item-idx]').forEach(function (btn) {
      btn.onclick = function () {
        sheet.classList.remove('open');
        var item = folder.items[Number(btn.getAttribute('data-item-idx'))];
        if (item && typeof item.action === 'function') item.action();
      };
    });
  }

  function mount() {
    if (location.pathname.indexOf('admin.html') !== -1) return;
    if (document.getElementById('iaCleanHomeV82')) return;
    var home = document.getElementById('view-home');
    if (!home) return;
    injectStyles();

    var wrap = document.createElement('section');
    wrap.id = 'iaCleanHomeV82';
    wrap.innerHTML =
      '<button type="button" class="ia83-posts-card" id="ia83OpenPostsBtn">' +
        '<div class="ia83-posts-main">' +
          '<div class="ia83-posts-ico">' + SVG.pen + '</div>' +
          '<div style="min-width:0;">' +
            '<div class="ia83-posts-title">المنشورات الحديثة للطلاب</div>' +
            '<div class="ia83-posts-sub">شارك سؤالاً أو ملخصاً مع زملائك</div>' +
          '</div>' +
        '</div>' +
        '<span class="ia83-posts-cta">نشر وتصفح</span>' +
      '</button>' +
      '<div class="ia83-sec-head">' +
        '<span class="ia83-sec-title">أقسام المنصة</span>' +
        '<span class="ia83-sec-badge">4 أقسام رئيسية</span>' +
      '</div>' +
      '<div class="ia83-grid">' +
        FOLDERS.map(function (f) {
          return '<button type="button" class="ia83-card" data-folder-id="' + f.id + '">' +
            '<div class="ia83-card-ico">' + f.icon + '</div>' +
            '<div>' +
              '<div class="ia83-card-title">' + esc(f.title) + '</div>' +
              '<div class="ia83-card-sub">' + esc(f.sub) + '</div>' +
            '</div>' +
          '</button>';
        }).join('') +
      '</div>';

    var footer = home.querySelector('footer, #iaSignatureFooter');
    if (footer) home.insertBefore(wrap, footer);
    else home.insertBefore(wrap, home.firstChild);

    var sheet = document.createElement('div');
    sheet.id = 'iah82Sheet';
    document.body.appendChild(sheet);

    document.getElementById('ia83OpenPostsBtn').onclick = function () {
      if (window.IA_STUDENT_V80) window.IA_STUDENT_V80.open('community');
    };
    wrap.querySelectorAll('[data-folder-id]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-folder-id');
        var hit = FOLDERS.find(function (x) { return x.id === id; });
        if (hit) openFolder(hit);
      };
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 220); });
  else setTimeout(mount, 220);
})();
