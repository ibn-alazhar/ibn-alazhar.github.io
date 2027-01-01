/* ابن الأزهر — Royal Admin OS Wallpaper, App Launcher & PDF↔Word Studio (v65) */
(function () {
  'use strict';

  var WP_KEY = 'ia_admin_wallpaper_v1';
  var PRESETS = [
    { id: 'azhar', name: 'الأزهر الملكي', css: 'linear-gradient(160deg, rgba(28,8,15,0.72) 0%, rgba(74,20,35,0.68) 52%, rgba(20,6,11,0.82) 100%), url("bg-azhar.jpg") center/cover fixed no-repeat' },
    { id: 'burg', name: 'عنابي عميق', css: 'radial-gradient(ellipse at 20% 10%, rgba(217,181,108,0.22) 0%, transparent 50%), linear-gradient(155deg, #2A0B14 0%, #5B1A2A 55%, #1A070D 100%)' },
    { id: 'night', name: 'ليل ذهبي', css: 'radial-gradient(ellipse at 80% 0%, rgba(200,162,90,0.26) 0%, transparent 45%), linear-gradient(160deg, #100D16 0%, #261522 60%, #0D0A11 100%)' },
    { id: 'emerald', name: 'زمردي وقور', css: 'radial-gradient(ellipse at 30% 0%, rgba(200,162,90,0.22) 0%, transparent 48%), linear-gradient(160deg, #0E231D 0%, #1E463B 58%, #0A1914 100%)' }
  ];

  var ICONS = {
    lectures: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    pdfstore: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    quiz: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    announce: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    students: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>',
    chats: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    messages: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    security: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    owner: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    super: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    p2w: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h6M12 12l3 3-3 3"/></svg>',
    w2p: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M15 15H9M12 12l-3 3 3 3"/></svg>',
    wp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    backup: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
  };

  function injectStyles() {
    if (document.getElementById('iaStudioV65Style')) return;
    var st = document.createElement('style');
    st.id = 'iaStudioV65Style';
    st.textContent = [
      'body.ia-has-wp { background: #1A070D !important; }',
      '#iaAdminWallpaper { position: fixed; inset: 0; z-index: 0; pointer-events: none; transition: background .35s ease; }',
      '#adminApp { position: relative; z-index: 1; min-height: 100vh; }',
      '#adminApp main .card, #adminApp main .kpi-card { background: rgba(255, 252, 248, 0.90) !important; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-color: rgba(217, 181, 108, 0.42) !important; box-shadow: 0 10px 30px rgba(18, 5, 10, 0.22); }',
      '.ia-topnav { background: rgba(34, 10, 18, 0.78) !important; border-bottom-color: rgba(217, 181, 108, 0.35) !important; }',
      '.ia-top-pill { background: rgba(255,255,255,0.10) !important; border-color: rgba(217,181,108,0.32) !important; color: #F7ECDE !important; }',
      '.ia-top-pill.active { background: linear-gradient(135deg, #D9B56C, #B99043) !important; color: #240B13 !important; border-color: #E7C983 !important; }',
      '.ia-app-launcher { margin-bottom: 14px; padding: 14px; border-radius: 24px; background: rgba(26, 8, 14, 0.48); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid rgba(217, 181, 108, 0.35); box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28); }',
      '.ia-app-launcher-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; color: #F9EBCE; }',
      '.ia-apps-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }',
      '@media (min-width: 640px) { .ia-apps-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; } }',
      '@media (min-width: 900px) { .ia-apps-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }',
      '.ia-app-tile { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; padding: 13px 6px; border-radius: 18px; border: 1px solid rgba(217, 181, 108, 0.34); background: rgba(255, 250, 244, 0.12); color: #FFF8EE; cursor: pointer; transition: transform .14s ease, background .18s ease, border-color .18s ease; text-align: center; }',
      '.ia-app-tile:hover { background: rgba(217, 181, 108, 0.22); border-color: #E7C983; transform: translateY(-2px); }',
      '.ia-app-tile:active { transform: scale(0.95); }',
      '.ia-app-ico { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: linear-gradient(145deg, rgba(217,181,108,0.28), rgba(91,26,42,0.55)); border: 1px solid rgba(240,213,148,0.55); color: #F5DA9A; box-shadow: 0 6px 14px rgba(0,0,0,0.22); }',
      '.ia-app-lbl { font-size: 11px; font-weight: 800; line-height: 1.25; }',
      '.ia-studio-modal { position: fixed; inset: 0; z-index: 100; background: rgba(16, 5, 10, 0.78); backdrop-filter: blur(8px); display: none; align-items: center; justify-content: center; padding: 12px; }',
      '.ia-studio-modal.open { display: flex; }',
      '.ia-studio-box { width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; border-radius: 24px; padding: 18px; background: #FFFDFB; border: 1.5px solid rgba(200,162,90,0.55); box-shadow: 0 24px 64px rgba(0,0,0,0.42); color: #2B161C; }',
      '.ia-dropzone { border: 2px dashed #C8A25A; background: #FAF4EC; border-radius: 18px; padding: 22px 14px; text-align: center; cursor: pointer; transition: background .15s; }',
      '.ia-dropzone:hover { background: #F4E9DA; }',
      '@media print { body * { visibility: hidden !important; } #iaW2pPrintArea, #iaW2pPrintArea * { visibility: visible !important; } #iaW2pPrintArea { position: fixed !important; inset: 0 !important; background: #FFF !important; padding: 24px !important; z-index: 99999 !important; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── 1. Wallpaper Engine ── */
  function applyWallpaper(val) {
    var bg = document.getElementById('iaAdminWallpaper');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'iaAdminWallpaper';
      document.body.insertBefore(bg, document.body.firstChild);
    }
    document.body.classList.add('ia-has-wp');
    if (val && val.indexOf('data:image/') === 0) {
      bg.style.background = 'linear-gradient(160deg, rgba(22,7,12,0.55), rgba(42,11,20,0.68)), url("' + val + '") center/cover fixed no-repeat';
    } else {
      var found = PRESETS.find(function (p) { return p.id === val; }) || PRESETS[0];
      bg.style.background = found.css;
    }
  }

  function loadSavedWallpaper() {
    try { return localStorage.getItem(WP_KEY) || 'azhar'; } catch (e) { return 'azhar'; }
  }
  function saveWallpaper(v) {
    try { localStorage.setItem(WP_KEY, v); } catch (e) {}
    applyWallpaper(v);
  }

  /* ── 2. App Launcher Floating on Wallpaper ── */
  function injectAppLauncher() {
    var main = document.querySelector('#adminApp > main');
    if (!main || document.getElementById('iaAppLauncher')) return;

    var APPS = [
      { id: 'lectures', lbl: 'المحاضرات', ico: ICONS.lectures, run: function () { jumpTab('lectures'); } },
      { id: 'pdfstore', lbl: 'متجر PDF', ico: ICONS.pdfstore, run: function () { jumpTab('pdfstore'); } },
      { id: 'quiz', lbl: 'الاختبارات', ico: ICONS.quiz, run: function () { jumpTab('quiz'); } },
      { id: 'announce', lbl: 'التنبيهات والجدول', ico: ICONS.announce, run: function () { jumpTab('announce'); } },
      { id: 'students', lbl: 'الطلاب المسجلون', ico: ICONS.students, run: function () { jumpTab('students'); } },
      { id: 'chats', lbl: 'محادثات الطلاب', ico: ICONS.chats, run: function () { jumpTab('chats'); } },
      { id: 'messages', lbl: 'الرسائل والمقترحات', ico: ICONS.messages, run: function () { jumpTab('messages'); } },
      { id: 'p2w', lbl: 'PDF إلى Word', ico: ICONS.p2w, run: function () { openPdfToWord(); } },
      { id: 'w2p', lbl: 'Word إلى PDF', ico: ICONS.w2p, run: function () { openWordToPdf(); } },
      { id: 'super', lbl: 'تطوير ومميزات', ico: ICONS.super, run: function () { if (window.__iaOpenSuperAdmin) window.__iaOpenSuperAdmin(); else clickId('iaOpenSuperCenterBtn'); } },
      { id: 'owner', lbl: 'تحكم المالك', ico: ICONS.owner, run: function () { if (window.__iaOpenSiteConfig) window.__iaOpenSiteConfig(); else clickId('iaSiteConfigBtn'); } },
      { id: 'wp', lbl: 'تغيير الخلفية', ico: ICONS.wp, run: function () { openWallpaperPicker(); } }
    ];

    function jumpTab(t) {
      var b = document.querySelector('[data-atab="' + t + '"]');
      if (b) b.click();
      var el = document.getElementById('apanel-' + t);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function clickId(id) {
      var el = document.getElementById(id);
      if (el) el.click();
    }

    var box = document.createElement('section');
    box.id = 'iaAppLauncher';
    box.className = 'ia-app-launcher';
    box.innerHTML = [
      '<div class="ia-app-launcher-head">',
        '<div>',
          '<div style="font-size:13.5px;font-weight:900;">تطبيقات وأدوات إدارة ابن الأزهر</div>',
          '<div style="font-size:10.5px;color:#E7CFA2;">اضغط على أي تطبيق لفتحه فوراً فوق الخلفية الملكية</div>',
        '</div>',
        '<div style="display:flex;gap:6px;flex-shrink:0;">' +
          '<button type="button" id="iaLauncherWpBtn" style="padding:6px 10px;border-radius:10px;border:1px solid rgba(217,181,108,0.5);background:rgba(217,181,108,0.18);color:#F7E5BF;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;">الخلفية</button>' +
          '<button type="button" id="iaLauncherToggleBtn" style="padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.10);color:#F7E5BF;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;">طيّ</button>' +
        '</div>',
      '</div>',
      '<div id="iaAppsGridBody" class="ia-apps-grid">',
        APPS.map(function (a, i) {
          return '<button type="button" class="ia-app-tile" data-ia-app="' + i + '">' +
            '<span class="ia-app-ico">' + a.ico + '</span>' +
            '<span class="ia-app-lbl">' + a.lbl + '</span>' +
          '</button>';
        }).join(''),
      '</div>'
    ].join('');

    main.insertBefore(box, main.firstChild);

    document.getElementById('iaLauncherWpBtn').addEventListener('click', openWallpaperPicker);
    var tBtn = document.getElementById('iaLauncherToggleBtn');
    var gBody = document.getElementById('iaAppsGridBody');
    if (tBtn && gBody) {
      tBtn.addEventListener('click', function () {
        var hidden = gBody.style.display === 'none';
        gBody.style.display = hidden ? '' : 'none';
        tBtn.textContent = hidden ? 'طيّ' : 'عرض';
      });
    }
    box.querySelectorAll('[data-ia-app]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var a = APPS[Number(btn.dataset.iaApp)];
        if (a && a.run) a.run();
      });
    });
  }

  /* ── 3. Wallpaper Picker Modal (Presets + Custom Upload) ── */
  function openWallpaperPicker() {
    var m = ensureStudioModal('iaWpModal', 'خلفية لوحة الإدارة', 'اختر خلفية جاهزة أو ارفع صورة من موبايلك');
    var body = m.querySelector('[data-studio-body]');
    var cur = loadSavedWallpaper();
    body.innerHTML = [
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px;">',
        PRESETS.map(function (p) {
          return '<button type="button" data-pick-wp="' + p.id + '" style="border-radius:14px;overflow:hidden;border:2px solid ' + (cur === p.id ? '#5B1A2A' : '#E5D6C9') + ';padding:0;cursor:pointer;background:#1A070D;">' +
            '<div style="height:74px;background:' + p.css + ';"></div>' +
            '<div style="padding:7px;font-size:11.5px;font-weight:800;color:#5B1A2A;background:#FFFDFB;">' + p.name + '</div>' +
          '</button>';
        }).join(''),
      '</div>',
      '<label class="ia-dropzone" style="display:block;">',
        '<input type="file" id="iaWpFileInp" accept="image/*" style="display:none;" />',
        '<div style="font-size:13px;font-weight:900;color:#5B1A2A;">رفع صورة خلفية خاصة من جهازك</div>',
        '<div style="font-size:11px;color:#7A665F;margin-top:4px;">تُحفظ محلياً داخل متصفحك فوراً بدون رفع خارجي</div>',
      '</label>'
    ].join('');
    body.querySelectorAll('[data-pick-wp]').forEach(function (b) {
      b.onclick = function () {
        saveWallpaper(b.dataset.pickWp);
        if (typeof toast === 'function') toast('تم تغيير الخلفية ✓');
        m.classList.remove('open');
      };
    });
    document.getElementById('iaWpFileInp').onchange = function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          saveWallpaper(String(reader.result));
          if (typeof toast === 'function') toast('تم تطبيق صورتك كخلفية ✓');
          m.classList.remove('open');
        } catch (e) {
          if (typeof toast === 'function') toast('الصورة كبيرة جداً — جرّب صورة أصغر حجماً');
        }
      };
      reader.readAsDataURL(f);
    };
    m.classList.add('open');
  }

  /* ── 4. Dynamic Script Loader (Keeps Admin Fast!) ── */
  function loadScriptOnce(src) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('script[src="' + src + '"]')) { resolve(); return; }
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('تعذّر تحميل المكتبة من الإنترنت')); };
      document.head.appendChild(s);
    });
  }

  /* ── 5. Real Working Tool: PDF → Word (.doc RTL) ── */
  function openPdfToWord() {
    var m = ensureStudioModal('iaP2wModal', 'تحويل PDF إلى Word', 'استخراج النص مباشرة داخل المتصفح (RTL عربي سليم) بدون رفع لخادم خارجي');
    var body = m.querySelector('[data-studio-body]');
    body.innerHTML = [
      '<label class="ia-dropzone" style="display:block;">',
        '<input type="file" id="iaP2wInp" accept="application/pdf,.pdf" style="display:none;" />',
        '<div style="font-size:13.5px;font-weight:900;color:#5B1A2A;">اختر ملف PDF لتحويله إلى Word</div>',
        '<div style="font-size:11px;color:#7A665F;margin-top:4px;">يعمل مع ملفات الـ PDF النصية (العربية والإنجليزية)</div>',
      '</label>',
      '<div id="iaP2wStatus" style="margin-top:12px;font-size:12px;font-weight:700;color:#5B1A2A;text-align:center;"></div>',
      '<textarea id="iaP2wPreview" placeholder="معاينة النص المستخرج ستظهر هنا..." style="display:none;width:100%;height:180px;margin-top:10px;padding:10px;border-radius:12px;border:1px solid #E2D4C6;font-size:12px;direction:rtl;"></textarea>',
      '<button type="button" id="iaP2wDownloadBtn" style="display:none;width:100%;margin-top:10px;min-height:42px;border-radius:12px;border:none;background:#5B1A2A;color:#FAF6F1;font-size:13px;font-weight:800;cursor:pointer;">تحميل ملف Word (.doc)</button>'
    ].join('');

    var inp = document.getElementById('iaP2wInp');
    var status = document.getElementById('iaP2wStatus');
    var prev = document.getElementById('iaP2wPreview');
    var dlBtn = document.getElementById('iaP2wDownloadBtn');
    var extractedHtml = '';
    var baseName = 'document';

    inp.onchange = async function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      baseName = file.name.replace(/\.pdf$/i, '') || 'document';
      status.textContent = 'جاري تحميل محرك قراءة PDF...';
      dlBtn.style.display = 'none';
      prev.style.display = 'none';
      try {
        await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        var buf = await file.arrayBuffer();
        var pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
        var allText = [];
        var htmlParts = [];
        for (var i = 1; i <= pdf.numPages; i++) {
          status.textContent = 'جاري استخراج صفحة ' + i + ' من ' + pdf.numPages + '...';
          var page = await pdf.getPage(i);
          var tc = await page.getTextContent();
          var line = tc.items.map(function (it) { return it.str; }).join(' ').replace(/\s+/g, ' ').trim();
          allText.push('--- صفحة ' + i + ' ---\n' + line);
          htmlParts.push('<h3 style="color:#5B1A2A;border-bottom:1px solid #C8A25A;padding-bottom:4px;">صفحة ' + i + '</h3><p style="line-height:1.9;">' + line.replace(/</g, '&lt;') + '</p>');
        }
        extractedHtml = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><style>body{font-family:Arial,sans-serif;direction:rtl;text-align:right;font-size:13pt;padding:24px;}</style></head><body>' + htmlParts.join('\n') + '</body></html>';
        prev.value = allText.join('\n\n');
        prev.style.display = 'block';
        dlBtn.style.display = 'block';
        status.textContent = 'تم استخراج ' + pdf.numPages + ' صفحة بنجاح ✓ (تقدر تعدّل النص قبل التحميل)';
      } catch (e) {
        status.textContent = 'تعذّر قراءة ملف الـ PDF — تأكد إنه ملف نصي وليس صوراً ممسوحة فقط.';
      }
    };

    dlBtn.onclick = function () {
      var edited = prev.value.split('\n').map(function (l) {
        return '<p style="line-height:1.8;margin:4px 0;">' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>';
      }).join('');
      var docContent = '\ufeff' + '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="ar" dir="rtl"><head><meta charset="UTF-8"><style>body{font-family:Arial,sans-serif;direction:rtl;text-align:right;font-size:13pt;}</style></head><body>' + (edited || extractedHtml) + '</body></html>';
      var blob = new Blob([docContent], { type: 'application/msword;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = baseName + '.doc';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    };

    m.classList.add('open');
  }

  /* ── 6. Real Working Tool: Word (.docx / .txt) → PDF ── */
  function openWordToPdf() {
    var m = ensureStudioModal('iaW2pModal', 'تحويل Word إلى PDF', 'تحويل ملفات .docx أو .txt إلى PDF عربي RTL جاهز للحفظ أو الطباعة');
    var body = m.querySelector('[data-studio-body]');
    body.innerHTML = [
      '<label class="ia-dropzone" style="display:block;">',
        '<input type="file" id="iaW2pInp" accept=".docx,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" style="display:none;" />',
        '<div style="font-size:13.5px;font-weight:900;color:#5B1A2A;">اختر ملف Word (.docx) أو نص (.txt)</div>',
        '<div style="font-size:11px;color:#7A665F;margin-top:4px;">سيظهر تنسيق RTL احترافي جاهز للحفظ كـ PDF</div>',
      '</label>',
      '<div id="iaW2pStatus" style="margin-top:12px;font-size:12px;font-weight:700;color:#5B1A2A;text-align:center;"></div>',
      '<div id="iaW2pPrintArea" style="display:none;margin-top:12px;padding:18px;border:1px solid #E2D4C6;border-radius:14px;background:#FFF;max-height:260px;overflow-y:auto;direction:rtl;text-align:right;font-size:13px;line-height:1.9;"></div>',
      '<button type="button" id="iaW2pPrintBtn" style="display:none;width:100%;margin-top:10px;min-height:42px;border-radius:12px;border:none;background:#5B1A2A;color:#FAF6F1;font-size:13px;font-weight:800;cursor:pointer;">حفظ / طباعة كـ PDF</button>'
    ].join('');

    var inp = document.getElementById('iaW2pInp');
    var status = document.getElementById('iaW2pStatus');
    var preview = document.getElementById('iaW2pPrintArea');
    var printBtn = document.getElementById('iaW2pPrintBtn');

    inp.onchange = async function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      status.textContent = 'جاري تجهيز الملف للتحويل إلى PDF...';
      printBtn.style.display = 'none';
      preview.style.display = 'none';
      try {
        if (/\.txt$/i.test(file.name)) {
          var txt = await file.text();
          preview.innerHTML = txt.split('\n').map(function (l) {
            return '<p style="margin:4px 0;">' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>';
          }).join('');
        } else {
          await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
          var buf = await file.arrayBuffer();
          var res = await window.mammoth.convertToHtml({ arrayBuffer: buf });
          preview.innerHTML = res.value || '<p>الملف فارغ.</p>';
        }
        preview.style.display = 'block';
        printBtn.style.display = 'block';
        status.textContent = 'جاهز ✓ اضغط «حفظ / طباعة كـ PDF» واختر Save as PDF';
      } catch (e) {
        status.textContent = 'تعذّر قراءة الملف — تأكد إنه بصيغة .docx أو .txt سليمة.';
      }
    };

    printBtn.onclick = function () {
      window.print();
    };

    m.classList.add('open');
  }

  function ensureStudioModal(id, title, sub) {
    var m = document.getElementById(id);
    if (!m) {
      m = document.createElement('div');
      m.id = id;
      m.className = 'ia-studio-modal';
      m.innerHTML = [
        '<div class="ia-studio-box">',
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">',
            '<div>',
              '<div style="font-size:15.5px;font-weight:900;color:#5B1A2A;">' + title + '</div>',
              '<div style="font-size:11px;color:#7A665F;">' + sub + '</div>',
            '</div>',
            '<button type="button" data-close-studio="1" style="min-height:32px;padding:4px 10px;border-radius:10px;border:1px solid #E2D4C6;background:#F6EFE8;color:#5B1A2A;font-weight:800;font-size:12px;cursor:pointer;">إغلاق</button>',
          '</div>',
          '<div data-studio-body="1"></div>',
        '</div>'
      ].join('');
      document.body.appendChild(m);
      m.querySelector('[data-close-studio]').addEventListener('click', function () { m.classList.remove('open'); });
      m.addEventListener('click', function (e) { if (e.target === m) m.classList.remove('open'); });
    }
    return m;
  }

  function init() {
    injectStyles();
    applyWallpaper(loadSavedWallpaper());
    injectAppLauncher();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 160); });
  } else {
    setTimeout(init, 160);
  }
})();
