/* ابن الأزهر — Clean Luxury Homepage Organizer (v82)
 * Declutters the homepage into:
 * 1) Prominent button: «المنشورات الحديثة للطلاب»
 * 2) 4 sleek organized royal folders covering EVERY tool (no deletions, no broken handlers!)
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

  function clickEl(sel) {
    var el = document.querySelector(sel);
    if (el) { el.click(); return true; }
    return false;
  }

  function openById(id) {
    var m = document.getElementById(id);
    if (m) { m.classList.add('open'); m.style.display = 'flex'; }
  }

  function switchBottomTab(tab) {
    var btn = document.querySelector('[data-tab="' + tab + '"], #tab-' + tab);
    if (btn) btn.click();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function injectStyles() {
    if (document.getElementById('iaHomeCleanV82Styles')) return;
    var st = document.createElement('style');
    st.id = 'iaHomeCleanV82Styles';
    st.textContent =
      '/* Hide cluttered loose homepage cards (kept in DOM so folder actions still work) */' +
      '#view-home #homeOpenCollegeBooksBtn,' +
      '#view-home #homeOpenFlashcardsBtn,' +
      '#view-home #homeOpenArudBtn,' +
      '#view-home #homeOpenAssistantBtn,' +
      '#view-home #iav80LaunchRow,' +
      '#view-home #iaStudentFoldersHost,' +
      '#view-home #iaStudentFoldersSection,' +
      '#view-home #iaDynamicSectionsHost,' +
      '#view-home .ia-cb-home-banner,' +
      '#view-home .ia-st-row { display: none !important; }' +
      '#iaCleanHomeV82 { display:flex; flex-direction:column; gap:14px; margin:12px 0 18px; }' +
      '.iah82-posts-btn { width:100%; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px 18px; border-radius:20px; border:1px solid rgba(212,175,55,0.48); background:linear-gradient(135deg,#4A1422 0%,#5B1A2A 55%,#350D17 100%); color:#FFF8EE; box-shadow:0 12px 28px rgba(0,0,0,.38); cursor:pointer; text-align:right; font-family:inherit; }' +
      '.iah82-posts-btn:active { transform:scale(.985); }' +
      '.iah82-posts-t { font-size:15px; font-weight:900; color:#F5DC96; }' +
      '.iah82-posts-s { font-size:11.5px; opacity:.86; margin-top:2px; }' +
      '.iah82-posts-badge { padding:6px 12px; border-radius:999px; background:rgba(212,175,55,.20); border:1px solid rgba(212,175,55,.45); color:#F5DC96; font-size:11.5px; font-weight:800; white-space:nowrap; }' +
      '.iah82-sec-title { font-size:13px; font-weight:800; color:#F3DC93; padding:0 4px; display:flex; justify-content:space-between; align-items:center; }' +
      '.iah82-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }' +
      '.iah82-folder { background:rgba(21,16,19,0.92); border:1px solid rgba(212,175,55,0.22); border-radius:18px; padding:15px 12px; text-align:right; color:#FFF8EE; cursor:pointer; display:flex; flex-direction:column; gap:7px; font-family:inherit; transition:border-color .15s, transform .12s; }' +
      '.iah82-folder:active { transform:scale(.97); border-color:rgba(212,175,55,.55); }' +
      '.iah82-f-ico { width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg,#5B1A2A,#320C16); border:1px solid rgba(212,175,55,.35); display:flex; align-items:center; justify-content:center; font-size:18px; }' +
      '.iah82-f-t { font-size:13.5px; font-weight:900; color:#F8EFE2; }' +
      '.iah82-f-s { font-size:11px; opacity:.72; line-height:1.35; }' +
      '#iah82Sheet { position:fixed; inset:0; z-index:9996; background:rgba(10,8,10,.82); backdrop-filter:blur(8px); display:none; align-items:flex-end; justify-content:center; padding:12px; direction:rtl; font-family:inherit; }' +
      '#iah82Sheet.open { display:flex; }' +
      '.iah82-sheet-box { width:100%; max-width:560px; max-height:84vh; overflow-y:auto; background:#140F12; border:1px solid rgba(212,175,55,.3); border-radius:22px; padding:14px; color:#FFF8EE; }' +
      '.iah82-sheet-h { display:flex; justify-content:space-between; align-items:center; padding-bottom:10px; border-bottom:1px solid rgba(255,255,255,.08); margin-bottom:10px; }' +
      '.iah82-sheet-close { background:rgba(255,255,255,.08); color:#F3DC93; border:1px solid rgba(212,175,55,.3); border-radius:10px; padding:5px 11px; font-weight:800; font-size:12px; cursor:pointer; }' +
      '.iah82-item-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }' +
      '.iah82-item { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.09); border-radius:14px; padding:11px 10px; text-align:right; color:#FFF8EE; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:3px; }' +
      '.iah82-item strong { font-size:12.5px; color:#F5DC96; }' +
      '.iah82-item span { font-size:10.5px; opacity:.72; }';
    document.head.appendChild(st);
  }

  function openFolder(folder) {
    var sheet = document.getElementById('iah82Sheet');
    if (!sheet) return;
    sheet.innerHTML =
      '<div class="iah82-sheet-box">' +
        '<div class="iah82-sheet-h">' +
          '<div><div style="font-size:15px;font-weight:900;color:#F5DC96;">' + esc(folder.icon) + ' ' + esc(folder.title) + '</div><div style="font-size:11px;opacity:.7;">' + folder.items.length + ' أدوات داخل القسم</div></div>' +
          '<button type="button" class="iah82-sheet-close" id="iah82CloseBtn">إغلاق ×</button>' +
        '</div>' +
        '<div class="iah82-item-grid">' +
          folder.items.map(function (it, i) {
            return '<button type="button" class="iah82-item" data-item-idx="' + i + '"><strong>' + esc(it.icon) + ' ' + esc(it.title) + '</strong><span>' + esc(it.sub) + '</span></button>';
          }).join('') +
        '</div>' +
      '</div>';
    sheet.classList.add('open');
    sheet.querySelector('#iah82CloseBtn').onclick = function () { sheet.classList.remove('open'); };
    sheet.onclick = function (e) { if (e.target === sheet) sheet.classList.remove('open'); };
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
      '<div class="iah82-sec-title"><span>أقسام المنصة</span><span style="font-size:11px;opacity:.7;">4 أقسام منظمة</span></div>' +
      '<div class="iah82-grid">' +
        FOLDERS.map(function (f) {
          return '<button type="button" class="iah82-folder" data-folder-id="' + f.id + '">' +
            '<div class="iah82-f-ico">' + f.icon + '</div>' +
            '<div class="iah82-f-t">' + esc(f.title) + '</div>' +
            '<div class="iah82-f-s">' + esc(f.sub) + '</div>' +
          '</button>';
        }).join('') +
      '</div>';

    // Insert cleanly near top of #view-home (after search/banner if present)
    var footer = home.querySelector('footer');
    if (footer) home.insertBefore(wrap, footer);
    else home.appendChild(wrap);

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
