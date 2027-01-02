/* ابن الأزهر — Ultra-Clean Luxury Homepage Organizer (v82.2)
 * - Full-screen folder pages (100vw x 100dvh) with Royal Burgundy header + رجوع ←
 * - Adaptive Light Mode (الإضاءة العادية) & Obsidian Dark Mode (html.dark) colors
 */
(function () {
  'use strict';

  var FOLDERS = [
    {
      id: 'study',
      icon: '📚',
      title: 'الدراسة والكتب',
      sub: 'الكتب PDF · المواد · الجدول',
      items: [
        { icon: '📖', title: 'كتب اللغة العربية PDF', sub: '4 فرق · قراءة مباشرة وحفظ', action: function () { if (window.__iaOpenArabicYears) window.__iaOpenArabicYears(); else clickEl('#homeOpenCollegeBooksBtn'); } },
        { icon: '🎓', title: 'كليات الأزهر', sub: 'اللغة العربية', action: function () { clickEl('#homeOpenFacultiesBtn') || (window.__iaOpenCollegeBooks && window.__iaOpenCollegeBooks()); } },
        { icon: '✨', title: 'المساعد الذكي', sub: 'تلخيص وأسئلة', action: function () { clickEl('#homeOpenAssistantBtn'); } },
        { icon: '🗓', title: 'الجدول الدراسي', sub: 'مواعيد المحاضرات', action: function () { clickEl('#openScheduleModalBtn'); } },
        { icon: '📆', title: 'التقويم الدراسي', sub: 'الأحداث والمواعيد', action: function () { openById('calendarModal'); } }
      ]
    },
    {
      id: 'practice',
      icon: '📝',
      title: 'المذاكرة والاختبارات',
      sub: 'بنك الأسئلة · البطاقات · العَروض',
      items: [
        { icon: '❓', title: 'بنك الأسئلة والامتحانات', sub: 'تصحيح فوري وشرح', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('quiz'); } },
        { icon: '🗂', title: 'بطاقات المراجعة', sub: '14 بطاقة سريعة', action: function () { clickEl('#homeOpenFlashcardsBtn') || clickEl('#openFlashcardsBtn'); } },
        { icon: '✒', title: 'دليل العَروض', sub: '16 بحراً شعرياً', action: function () { clickEl('#homeOpenArudBtn') || clickEl('#openArudBtn'); } },
        { icon: '⏱', title: 'رفيق التركيز', sub: 'مؤقت بومودورو', action: function () { openById('pomodoroModal'); } },
        { icon: '📒', title: 'ملاحظاتي السريعة', sub: 'حفظ وتعديل الملاحظات', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('notes'); } },
        { icon: '📅', title: 'مواعيد الامتحانات', sub: 'العدّاد التنازلي', action: function () { clickEl('#openExamsModalBtn'); } }
      ]
    },
    {
      id: 'community',
      icon: '🤝',
      title: 'المجتمع والخدمات',
      sub: 'المنشورات · المجموعات · الدعم',
      items: [
        { icon: '✍', title: 'المنشورات الحديثة للطلاب', sub: 'انشر سؤالاً أو ملخصاً', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('community'); } },
        { icon: '👥', title: 'مجموعات المذاكرة', sub: 'انضم أو أنشئ مجموعة', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('groups'); } },
        { icon: '💬', title: 'الدعم والمقترحات', sub: 'أرسل تذكرة للإدارة', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('support'); } },
        { icon: '🔔', title: 'الإشعارات والتنبيهات', sub: 'إشعارات الموبايل بصوت', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('notifs'); } },
        { icon: '📄', title: 'متجر الكتب PDF', sub: 'المذكرات المدفوعة', action: function () { clickEl('[data-open-store]') || clickEl('#openFeedbackModalBtn'); } }
      ]
    },
    {
      id: 'account',
      icon: '🕌',
      title: 'الإسلامي وحسابي',
      sub: 'ملفي · القرآن · الصلاة',
      items: [
        { icon: '🎓', title: 'ملفي الأكاديمي', sub: 'الفرقة والتقدم', action: function () { window.IA_STUDENT_V80 && window.IA_STUDENT_V80.open('profile'); } },
        { icon: '🌙', title: 'القرآن والأذكار', sub: 'ورد اليوم والأذكار', action: function () { switchBottomTab('dhikr'); } },
        { icon: '🕰', title: 'مواقيت الصلاة', sub: 'المواعيد المحلية', action: function () { openById('prayerModal'); } },
        { icon: '⭐', title: 'المحفوظات والمفضلة', sub: 'عناصرك المحفوظة', action: function () { openById('savedHubModal'); } },
        { icon: '📈', title: 'متابعة مستواي', sub: 'إحصائيات الإنجاز', action: function () { openById('progressModal'); } }
      ]
    }
  ];

  function clickEl(sel) { var el = document.querySelector(sel); if (el) { el.click(); return true; } return false; }
  function openById(id) { var m = document.getElementById(id); if (m) { m.classList.add('open'); m.style.display = 'flex'; } }
  function switchBottomTab(tab) { var btn = document.querySelector('[data-tab="' + tab + '"], #tab-' + tab); if (btn) btn.click(); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function injectStyles() {
    if (document.getElementById('iaHomeCleanV82Styles')) return;
    var st = document.createElement('style');
    st.id = 'iaHomeCleanV82Styles';
    st.textContent =
      '#view-home > *:not(#iaCleanHomeV82):not(footer):not(.ia-site-footer):not(#iaSignatureFooter):not(#iaDynamicSectionsHost):not(#iacmsHomeHost):not(#iacmsMenuBar) { display: none !important; }' +
      '#iaCleanHomeV82 { display:flex; flex-direction:column; gap:14px; margin:8px 0 18px; }' +
      '.iah82-posts-btn { width:100%; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px 18px; border-radius:20px; border:1px solid rgba(200,162,90,0.52); background:linear-gradient(135deg,#4A1422 0%,#5B1A2A 55%,#350D17 100%); color:#FFF8EE; box-shadow:0 10px 24px rgba(58,14,25,.24); cursor:pointer; text-align:right; font-family:inherit; }' +
      '.iah82-posts-btn:active { transform:scale(.985); }' +
      '.iah82-posts-t { font-size:15px; font-weight:900; color:#F5DC96; }' +
      '.iah82-posts-s { font-size:11.5px; opacity:.88; margin-top:2px; color:#FAF2E8; }' +
      '.iah82-posts-badge { padding:6px 12px; border-radius:999px; background:rgba(212,175,55,.22); border:1px solid rgba(212,175,55,.5); color:#F5DC96; font-size:11.5px; font-weight:800; white-space:nowrap; }' +

      '/* Light Mode (الإضاءة العادية) defaults */' +
      '.iah82-sec-title { font-size:14px; font-weight:900; color:#4A1523; padding:0 4px; display:flex; justify-content:space-between; align-items:center; }' +
      '.iah82-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }' +
      '.iah82-folder { background:#FFFFFF; border:1px solid rgba(176,136,64,0.32); border-radius:18px; padding:16px 13px; text-align:right; color:#2B141A; cursor:pointer; display:flex; flex-direction:column; gap:8px; font-family:inherit; box-shadow:0 6px 18px rgba(58,14,25,0.08); transition:border-color .15s, transform .12s; }' +
      '.iah82-folder:active { transform:scale(.97); border-color:#B8893A; }' +
      '.iah82-f-ico { width:44px; height:44px; border-radius:13px; background:linear-gradient(135deg,#5B1A2A,#320C16); border:1px solid rgba(212,175,55,.45); display:flex; align-items:center; justify-content:center; font-size:20px; }' +
      '.iah82-f-t { font-size:14px; font-weight:900; color:#4A1523; }' +
      '.iah82-f-s { font-size:11.5px; color:#664E55; line-height:1.4; }' +

      '/* Full-screen folder page — Light Mode */' +
      '#iah82Sheet { position:fixed; inset:0; z-index:9996; background:#F8F2EA; display:none; flex-direction:column; direction:rtl; font-family:inherit; }' +
      '#iah82Sheet.open { display:flex; }' +
      '.iah82-sheet-box { width:100%; height:100dvh; display:flex; flex-direction:column; background:#F8F2EA; color:#2B141A; }' +
      '.iah82-sheet-h { display:flex; justify-content:space-between; align-items:center; padding:16px 16px; background:linear-gradient(135deg,#4A1422,#641E30); color:#FFF8EE; border-bottom:1.5px solid rgba(212,175,55,.42); flex-shrink:0; box-shadow:0 6px 20px rgba(42,10,19,.20); }' +
      '.iah82-sheet-close { background:rgba(245,220,150,.18); color:#F5DC96; border:1px solid rgba(245,220,150,.45); border-radius:11px; padding:7px 14px; font-weight:800; font-size:12.5px; cursor:pointer; }' +
      '.iah82-item-grid { flex:1; overflow-y:auto; padding:14px; display:grid; grid-template-columns:1fr 1fr; gap:10px; align-content:start; max-width:760px; width:100%; margin:0 auto; box-sizing:border-box; }' +
      '.iah82-item { background:#FFFFFF; border:1px solid rgba(176,136,64,0.28); border-radius:16px; padding:15px 12px; text-align:right; color:#2B141A; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:5px; box-shadow:0 4px 14px rgba(58,14,25,0.06); }' +
      '.iah82-item:active { transform:scale(.97); border-color:#5B1A2A; }' +
      '.iah82-item strong { font-size:13.5px; color:#4A1523; font-weight:800; }' +
      '.iah82-item span { font-size:11px; color:#664E55; line-height:1.4; }' +

      '/* Dark Mode (Obsidian Luxury) overrides */' +
      'html.dark .iah82-sec-title { color:#F3DC93; }' +
      'html.dark .iah82-folder { background:rgba(21,16,19,0.92); border-color:rgba(212,175,55,0.22); color:#FFF8EE; box-shadow:none; }' +
      'html.dark .iah82-f-t { color:#F8EFE2; }' +
      'html.dark .iah82-f-s { color:rgba(255,248,238,0.74); }' +
      'html.dark #iah82Sheet, html.dark .iah82-sheet-box { background:#0D090C; color:#FFF8EE; }' +
      'html.dark .iah82-item { background:rgba(255,255,255,.045); border-color:rgba(212,175,55,.16); color:#FFF8EE; box-shadow:none; }' +
      'html.dark .iah82-item strong { color:#F5DC96; }' +
      'html.dark .iah82-item span { color:rgba(255,248,238,0.72); }';
    document.head.appendChild(st);
  }

  function openFolder(folder) {
    var sheet = document.getElementById('iah82Sheet');
    if (!sheet) return;
    sheet.innerHTML =
      '<div class="iah82-sheet-box">' +
        '<div class="iah82-sheet-h">' +
          '<div><div style="font-size:16px;font-weight:900;color:#F5DC96;">' + esc(folder.icon) + ' ' + esc(folder.title) + '</div><div style="font-size:11px;opacity:.82;">' + folder.items.length + ' أدوات داخل القسم</div></div>' +
          '<button type="button" class="iah82-sheet-close" id="iah82CloseBtn">رجوع ←</button>' +
        '</div>' +
        '<div class="iah82-item-grid">' +
          folder.items.map(function (it, i) {
            return '<button type="button" class="iah82-item" data-item-idx="' + i + '"><strong>' + esc(it.icon) + ' ' + esc(it.title) + '</strong><span>' + esc(it.sub) + '</span></button>';
          }).join('') +
        '</div>' +
      '</div>';
    sheet.classList.add('open');
    sheet.querySelector('#iah82CloseBtn').onclick = function () { sheet.classList.remove('open'); };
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
      '<button type="button" class="iah82-posts-btn" id="iah82OpenPostsBtn">' +
        '<div>' +
          '<div class="iah82-posts-t">✍ المنشورات الحديثة للطلاب</div>' +
          '<div class="iah82-posts-s">انشر سؤالاً أو ملخصاً أو نصيحة وتفاعل مع زملائك</div>' +
        '</div>' +
        '<span class="iah82-posts-badge">نشر وتصفح ←</span>' +
      '</button>' +
      '<div class="iah82-sec-title"><span>أقسام المنصة</span><span style="font-size:11.5px;opacity:.78;">4 أقسام منظمة</span></div>' +
      '<div class="iah82-grid">' +
        FOLDERS.map(function (f) {
          return '<button type="button" class="iah82-folder" data-folder-id="' + f.id + '">' +
            '<div class="iah82-f-ico">' + f.icon + '</div>' +
            '<div class="iah82-f-t">' + esc(f.title) + '</div>' +
            '<div class="iah82-f-s">' + esc(f.sub) + '</div>' +
          '</button>';
        }).join('') +
      '</div>';

    var footer = home.querySelector('footer, #iaSignatureFooter');
    if (footer) home.insertBefore(wrap, footer);
    else home.insertBefore(wrap, home.firstChild);

    var sheet = document.createElement('div');
    sheet.id = 'iah82Sheet';
    document.body.appendChild(sheet);

    document.getElementById('iah82OpenPostsBtn').onclick = function () {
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

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 250); });
  else setTimeout(mount, 250);
})();
