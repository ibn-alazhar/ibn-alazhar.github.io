/* ابن الأزهر — Student Platform Royal Folders Organizer (v77) */
(function () {
  'use strict';

  var SVG = {
    study: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    practice: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>',
    community: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    islamic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    folder: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>'
  };

  function openModal(id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (typeof window.openHubModal === 'function') {
      try { window.openHubModal(id); return; } catch (e) {}
    }
    el.classList.remove('hidden');
    el.classList.add('flex');
  }

  function clickId(id) {
    var el = document.getElementById(id);
    if (el) el.click();
  }

  function goTab(t) {
    if (typeof window.switchTab === 'function') window.switchTab(t);
  }

  var FOLDERS = [
    {
      id: 'study',
      title: 'الدراسة والكتب',
      sub: 'الكتب PDF، الكليات، الجدول',
      icon: SVG.study,
      items: [
        { title: 'الكتب PDF', sub: 'كلية اللغة العربية', run: function () { if (window.__iaOpenCollegeBooks) window.__iaOpenCollegeBooks(); else clickId('homeOpenCollegeBooksBtn'); } },
        { title: 'كليات الأزهر', sub: 'المواد والمحاضرات', run: function () { openModal('facultiesModal'); } },
        { title: 'المساعد الذكي', sub: 'تلخيص وأسئلة', run: function () { openModal('smartAssistantModal'); } },
        { title: 'الجدول الدراسي', sub: 'مواعيد المحاضرات', run: function () { openModal('scheduleModal'); } },
        { title: 'التقويم الدراسي', sub: 'المواعيد والخطط', run: function () { openModal('calendarModal'); } },
        { title: 'مواد اللغة العربية', sub: 'فولدر المواد التمانية', run: function () { goTab('courses'); } }
      ]
    },
    {
      id: 'practice',
      title: 'المذاكرة والاختبارات',
      sub: 'بطاقات، عَروض، تركيز',
      icon: SVG.practice,
      items: [
        { title: 'بطاقات المراجعة', sub: 'مصطلحات ونقاط التزام', run: function () { if (window.__iaOpenFlashcards) window.__iaOpenFlashcards(); } },
        { title: 'دليل العَروض', sub: 'البحور الستة عشر', run: function () { if (window.__iaOpenProsody) window.__iaOpenProsody(); } },
        { title: 'الامتحانات', sub: 'العد التنازلي', run: function () { openModal('examsModal'); } },
        { title: 'اختبر نفسك', sub: 'بنك الأسئلة', run: function () { openModal('practiceHubModal'); } },
        { title: 'رفيق التركيز', sub: 'بومودورو وقفل الإشعارات', run: function () { openModal('pomodoroModal'); } },
        { title: 'ملاحظاتي السريعة', sub: 'تدوين وحفظ أفكارك', run: function () { openModal('notesModal'); } },
        { title: 'يلا نذاكر سوا', sub: 'غرف مذاكرة جماعية', run: function () { openModal('liveStudyModal'); } },
        { title: 'قاموس المصطلحات', sub: 'شروح علمية مبسطة', run: function () { openModal('glossaryModal'); } }
      ]
    },
    {
      id: 'community',
      title: 'الخدمات والمجتمع',
      sub: 'متجر PDF، خدمات، تواصل',
      icon: SVG.community,
      items: [
        { title: 'متجر الكتب PDF', sub: 'مذكرات وكتب مدفوعة', run: function () { if (typeof window.openPaidPdfStore === 'function') window.openPaidPdfStore(); else clickId('p36GoPaidPdf'); } },
        { title: 'تبادل الخدمات', sub: 'تصميم، شرح، ترجمة', run: function () { var b = document.querySelector('[data-p36-go="exchange"]'); if (b) b.click(); } },
        { title: 'راسل الإدارة', sub: 'شات مباشر مع المالك', run: function () { openModal('ownerChatModal'); } },
        { title: 'المقترحات والشكاوى', sub: 'أرسل ملاحظتك', run: function () { openModal('feedbackModal'); } }
      ]
    },
    {
      id: 'islamic',
      title: 'الإسلامي وحسابي',
      sub: 'القرآن، الصلاة، مستواي',
      icon: SVG.islamic,
      items: [
        { title: 'القرآن والأذكار', sub: 'المصحف والسبحة', run: function () { goTab('islamic'); } },
        { title: 'مواقيت الصلاة', sub: 'محافظات مصر', run: function () { openModal('prayerModal'); } },
        { title: 'لوحة تحكم الطالب', sub: 'ملخص نشاطك', run: function () { openModal('dashboardModal'); } },
        { title: 'متابعة مستواي', sub: 'نسبة الإنجاز', run: function () { openModal('progressModal'); } },
        { title: 'المحفوظات والمفضلة', sub: 'كل ما حفظته', run: function () { openModal('savedHubModal'); } }
      ]
    }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function injectStyles() {
    if (document.getElementById('iaFoldersV77Style')) return;
    var st = document.createElement('style');
    st.id = 'iaFoldersV77Style';
    st.textContent = [
      '#iaStudentFoldersBox { margin-top: 10px; display: grid; gap: 10px; }',
      '.ia-sf-head { display: flex; align-items: center; justify-content: space-between; padding: 0 2px; }',
      '.ia-sf-title { font-size: 12.5px; font-weight: 900; color: #5B1A2A; display: inline-flex; align-items: center; gap: 6px; }',
      'html.dark .ia-sf-title { color: #F0D594; }',
      '.ia-sf-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
      '.ia-sf-card { text-align: right; border-radius: 18px; padding: 14px; border: 1px solid rgba(200,162,90,0.34); background: rgba(255,253,251,0.82); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); display: flex; flex-direction: column; gap: 9px; cursor: pointer; transition: transform .13s ease, border-color .15s ease; }',
      '.ia-sf-card:active { transform: scale(0.975); }',
      '.ia-sf-card:hover { border-color: #C8A25A; }',
      'html.dark .ia-sf-card { background: linear-gradient(160deg, rgba(36,18,26,0.84) 0%, rgba(22,10,15,0.86) 100%); border-color: rgba(217,181,108,0.28); color: #FAF3E8; }',
      '.ia-sf-ico { width: 42px; height: 42px; border-radius: 13px; display: inline-flex; align-items: center; justify-content: center; background: #5B1A2A; color: #F0D594; border: 1px solid rgba(200,162,90,0.42); flex-shrink: 0; }',
      'html.dark .ia-sf-ico { background: linear-gradient(135deg, rgba(104,29,49,0.85), rgba(48,14,24,0.9)); border-color: rgba(240,213,148,0.38); }',
      '.ia-sf-badge { font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: rgba(200,162,90,0.16); color: #5B1A2A; border: 1px solid rgba(200,162,90,0.34); }',
      'html.dark .ia-sf-badge { color: #F0D594; background: rgba(200,162,90,0.12); }',
      '.ia-sf-overlay { position: fixed; inset: 0; z-index: 91; background: rgba(14,6,9,0.76); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); display: none; align-items: flex-end; justify-content: center; }',
      '.ia-sf-overlay.open { display: flex; }',
      '@media (min-width: 640px) { .ia-sf-overlay { align-items: center; padding: 16px; } }',
      '.ia-sf-sheet { width: 100%; max-width: 620px; max-height: 88dvh; display: flex; flex-direction: column; border-radius: 24px 24px 0 0; overflow: hidden; border: 1px solid rgba(200,162,90,0.42); background: var(--bg, #FAF6F1); color: var(--text, #240D14); box-shadow: 0 24px 60px rgba(0,0,0,0.42); }',
      '@media (min-width: 640px) { .ia-sf-sheet { border-radius: 24px; } }',
      'html.dark .ia-sf-sheet { background: linear-gradient(180deg, #1A0D13 0%, #10070B 100%); color: #FAF3E8; border-color: rgba(217,181,108,0.34); }',
      '.ia-sf-mhead { background: linear-gradient(135deg, #4A1523 0%, #5B1A2A 100%); color: #FAF6F1; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 1px solid rgba(200,162,90,0.38); }',
      '.ia-sf-mclose { min-height: 34px; padding: 5px 12px; border-radius: 10px; background: rgba(255,255,255,0.12); border: 1px solid rgba(240,213,148,0.34); color: #FAF6F1; font-size: 11.5px; font-weight: 800; cursor: pointer; }',
      '.ia-sf-mbody { padding: 16px; overflow-y: auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
      '.ia-sf-item { text-align: right; border-radius: 16px; padding: 13px 12px; border: 1px solid rgba(200,162,90,0.32); background: var(--surface, #FFFDFB); color: var(--text, #240D14); cursor: pointer; transition: transform .12s ease, border-color .15s ease; }',
      '.ia-sf-item:active { transform: scale(0.975); }',
      '.ia-sf-item:hover { border-color: #C8A25A; }',
      'html.dark .ia-sf-item { background: rgba(34,17,24,0.86); border-color: rgba(217,181,108,0.28); color: #FAF3E8; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureModal() {
    var m = document.getElementById('iaStudentFolderModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'iaStudentFolderModal';
    m.className = 'ia-sf-overlay p36-modal';
    m.innerHTML = [
      '<div class="ia-sf-sheet">',
      '  <div class="ia-sf-mhead">',
      '    <div><div id="iaSfModalTitle" style="font-size:15px;font-weight:900;"></div><div id="iaSfModalSub" style="font-size:11px;color:#F0D594;margin-top:1px;"></div></div>',
      '    <button type="button" class="ia-sf-mclose" data-sf-close="1">إغلاق ✕</button>',
      '  </div>',
      '  <div id="iaSfModalBody" class="ia-sf-mbody"></div>',
      '</div>'
    ].join('');
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('[data-sf-close]')) m.classList.remove('open');
    });
    return m;
  }

  function openFolder(folderId) {
    var f = FOLDERS.find(function (x) { return x.id === folderId; });
    if (!f) return;
    var m = ensureModal();
    document.getElementById('iaSfModalTitle').textContent = 'فولدر ' + f.title;
    document.getElementById('iaSfModalSub').textContent = f.items.length + ' أقسام منظمة داخل الفولدر';
    var body = document.getElementById('iaSfModalBody');
    body.innerHTML = f.items.map(function (it, i) {
      return [
        '<button type="button" class="ia-sf-item" data-sf-idx="' + i + '">',
        '  <div style="font-size:13px;font-weight:900;line-height:1.35;">' + esc(it.title) + '</div>',
        '  <div style="font-size:10.5px;color:var(--muted,#7A6369);margin-top:3px;">' + esc(it.sub) + '</div>',
        '</button>'
      ].join('');
    }).join('');
    body.querySelectorAll('[data-sf-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-sf-idx'));
        m.classList.remove('open');
        var item = f.items[idx];
        if (item && typeof item.run === 'function') item.run();
      });
    });
    m.classList.add('open');
  }

  function renderFolders() {
    if (document.getElementById('apanel-lectures')) return; /* student site only */
    if (document.getElementById('iaStudentFoldersBox')) return;
    var anchor = document.getElementById('homeOpenCollegeBooksBtn');
    if (!anchor || !anchor.parentNode) return;
    injectStyles();

    var box = document.createElement('section');
    box.id = 'iaStudentFoldersBox';
    box.setAttribute('aria-label', 'فولدرات منصة الطلاب');
    box.innerHTML = [
      '<div class="ia-sf-head">',
      '  <div class="ia-sf-title">' + SVG.folder + '<span>فولدرات المنصة</span></div>',
      '  <span class="ia-sf-badge">4 فولدرات منظمة</span>',
      '</div>',
      '<div class="ia-sf-grid">',
      FOLDERS.map(function (f) {
        return [
          '<button type="button" class="ia-sf-card" data-sf-open="' + esc(f.id) + '">',
          '  <div style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px;">',
          '    <span class="ia-sf-ico">' + f.icon + '</span>',
          '    <span class="ia-sf-badge">' + f.items.length + ' أقسام</span>',
          '  </div>',
          '  <div>',
          '    <div style="font-size:13.5px;font-weight:900;line-height:1.3;">' + esc(f.title) + '</div>',
          '    <div style="font-size:10.5px;color:var(--muted,#7A6369);margin-top:2px;">' + esc(f.sub) + '</div>',
          '  </div>',
          '</button>'
        ].join('');
      }).join(''),
      '</div>'
    ].join('');

    /* Insert cleanly right below the study-tools strip if present, else right after PDF books button */
    var strip = document.getElementById('iaStudyToolsStrip');
    var target = strip || anchor;
    target.parentNode.insertBefore(box, target.nextSibling);

    box.querySelectorAll('[data-sf-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openFolder(btn.getAttribute('data-sf-open'));
      });
    });
  }

  window.__iaOpenStudentFolder = openFolder;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderFolders);
  else renderFolders();
})();
