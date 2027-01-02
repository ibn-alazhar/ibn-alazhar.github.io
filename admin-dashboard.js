/* ابن الأزهر — Modern Admin Dashboard & Super Admin Control (v62) */
(function () {
  'use strict';

  var MAIN_API = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca55602e727c';
  var VERSION = 'v77';

  var SVG = {
    book: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    users: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    shield: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    sliders: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    gear: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    chev: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    layers: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    bell: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function sha256Hex(str) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  function injectDashboardStyles() {
    if (document.getElementById('iaDashV62Style')) return;
    var st = document.createElement('style');
    st.id = 'iaDashV62Style';
    st.textContent = [
      ':root { --ia-primary: #5B1A2A; --ia-gold: #C8A25A; --ia-bg: #FAF6F1; --ia-card: #FFFDFB; --ia-border: #E8DCD3; }',
      'body { overflow-x: clip; }',
      '.ia-dash-btn { min-height: 42px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 13px; border-radius: 12px; font-size: 12px; font-weight: 700; transition: transform .12s ease, background-color .16s ease, border-color .16s ease; cursor: pointer; }',
      '.ia-dash-btn:active { transform: scale(0.97); }',
      '.ia-dash-btn-primary { background: var(--ia-primary); color: #FAF6F1; border: 1px solid transparent; }',
      '.ia-dash-btn-gold { background: rgba(200,162,90,.16); color: #5B1A2A; border: 1px solid rgba(200,162,90,.55); }',
      '.ia-dash-btn-soft { background: #F5EFE9; color: #5B1A2A; border: 1px solid var(--ia-border); }',
      '.ia-dash-search-wrap { position: relative; }',
      '.ia-dash-search-wrap input { width: 100%; min-height: 42px; padding: 8px 38px 8px 14px; border-radius: 14px; border: 1px solid var(--ia-border); background: var(--ia-card); font-size: 12.5px; color: #2B1A1F; outline: none; transition: border-color .15s; }',
      '.ia-dash-search-wrap input:focus { border-color: var(--ia-gold); box-shadow: 0 0 0 3px rgba(200,162,90,.15); }',
      '.ia-dash-search-icon { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: #8A6F77; pointer-events: none; }',
      '.ia-dash-results { position: absolute; top: calc(100% + 6px); inset-x: 0; z-index: 45; background: #FFFDFB; border: 1px solid rgba(200,162,90,.45); border-radius: 14px; box-shadow: 0 14px 36px rgba(42,11,20,.14); padding: 6px; display: none; max-height: 280px; overflow-y: auto; }',
      '.ia-dash-results.open { display: grid; gap: 4px; }',
      '.ia-dash-results button { width: 100%; text-align: right; padding: 9px 12px; border-radius: 10px; font-size: 12px; font-weight: 700; color: #4A1C28; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; }',
      '.ia-dash-results button:hover { background: #F6EDE6; }',
      '.ia-acct-wrap { position: relative; }',
      '.ia-acct-menu { position: absolute; left: 0; top: calc(100% + 8px); z-index: 50; width: 220px; background: #FFFDFB; border: 1px solid rgba(200,162,90,.45); border-radius: 14px; box-shadow: 0 16px 38px rgba(32,9,16,.22); padding: 8px; display: none; color: #3A1D26; }',
      '.ia-acct-menu.open { display: block; }',
      '.ia-acct-item { width: 100%; text-align: right; padding: 8px 10px; border-radius: 9px; font-size: 12px; font-weight: 700; background: transparent; border: none; cursor: pointer; color: #4A1C28; display: flex; align-items: center; justify-content: space-between; }',
      '.ia-acct-item:hover { background: #F5EBE4; }',
      '.ia-extra-kpi { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
      '@media (min-width: 640px) { .ia-extra-kpi { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
      '.ia-collapse-head { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px; border-radius: 16px; border: 1px solid rgba(200,162,90,.38); background: linear-gradient(135deg, #FFFBF7, #F7EFE7); color: #5B1A2A; font-size: 12.5px; font-weight: 800; cursor: pointer; }',
      '.ia-collapse-body { margin-top: 8px; display: none; }',
      '.ia-collapse-body.open { display: block; }',
      '.ia-sa-overlay { position: fixed; inset: 0; z-index: 9995; background: rgba(20,6,12,.72); backdrop-filter: blur(5px); display: none; align-items: center; justify-content: center; padding: 12px; }',
      '.ia-sa-overlay.open { display: flex; }',
      '.ia-sa-box { width: 100%; max-width: 680px; max-height: 92vh; overflow-y: auto; background: #FFFDFB; border: 1px solid rgba(200,162,90,.55); border-radius: 24px; padding: 18px; box-shadow: 0 24px 60px rgba(0,0,0,.35); }',
      '.ia-sa-tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 12px; }',
      '.ia-sa-tab { white-space: nowrap; min-height: 36px; padding: 6px 12px; border-radius: 10px; border: 1px solid #E5D7CC; background: #F7F1EB; color: #5B1A2A; font-size: 11.5px; font-weight: 800; cursor: pointer; }',
      '.ia-sa-tab.active { background: #5B1A2A; color: #FAF6F1; border-color: #5B1A2A; }',
      '.ia-sa-card { background: #FAF5F0; border: 1px solid #E7D8CC; border-radius: 14px; padding: 12px; margin-bottom: 10px; }',
      '.ia-topnav { position: sticky; top: 70px; z-index: 25; background: rgba(250,246,241,0.96); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid #E6D8CC; padding: 8px 12px; }',
      '.ia-topnav-inner { max-width: 1024px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }',
      '.ia-top-pill { min-height: 38px; padding: 6px 6px; border-radius: 12px; border: 1px solid #E5D6C9; background: #FFFDFB; color: #5B1A2A; font-size: 11px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 4px; transition: all .15s ease; white-space: nowrap; }',
      '.ia-top-pill.active { background: #5B1A2A; color: #FAF6F1; border-color: #5B1A2A; box-shadow: 0 3px 10px rgba(91,26,42,.22); }',
      '.ia-top-pill svg { flex-shrink: 0; }',
      '.ia-sec-hidden { display: none !important; }',
      '.ia-badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 800; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── 1. Account Settings Dropdown in Header ── */
  function enhanceHeader() {
    var logoutBtn = document.getElementById('logoutBtn');
    if (!logoutBtn || document.getElementById('iaAcctWrap')) return;

    var wrap = document.createElement('div');
    wrap.id = 'iaAcctWrap';
    wrap.className = 'ia-acct-wrap';
    wrap.innerHTML = [
      '<button type="button" id="iaAcctToggle" aria-label="إعدادات الحساب" class="px-2.5 py-1.5 sm:py-2 rounded-xl border border-white/25 text-[#FFFBF4] hover:bg-white/10 text-[11px] font-bold flex items-center gap-1 transition">',
        SVG.gear,
        '<span class="hidden sm:inline">الحساب</span>',
      '</button>',
      '<div id="iaAcctMenu" class="ia-acct-menu">',
        '<div style="padding:6px 10px 8px;border-bottom:1px solid #ECE0D6;margin-bottom:4px;">',
          '<div style="font-size:12px;font-weight:900;color:#5B1A2A;">إدارة ابن الأزهر</div>',
          '<div id="iaAcctRole" style="font-size:10.5px;color:#7A665F;margin-top:2px;">الإصدار ' + VERSION + ' · متصل</div>',
        '</div>',
        '<button type="button" class="ia-acct-item" data-acct-act="security"><span>كلمات السر والحماية</span>' + SVG.shield + '</button>',
        '<button type="button" class="ia-acct-item" data-acct-act="super"><span>إدارة المميزات والتطوير</span>' + SVG.layers + '</button>',
        '<button type="button" class="ia-acct-item" data-acct-act="cfg"><span>تحكم المالك بالميزات</span>' + SVG.sliders + '</button>',
        '<button type="button" class="ia-acct-item" data-acct-act="logout" style="color:#9B1C2E;margin-top:4px;border-top:1px solid #ECE0D6;padding-top:8px;"><span>تسجيل الخروج</span></button>',
      '</div>'
    ].join('');

    logoutBtn.parentNode.insertBefore(wrap, logoutBtn);

    var toggle = document.getElementById('iaAcctToggle');
    var menu = document.getElementById('iaAcctMenu');
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) menu.classList.remove('open');
    });
    menu.querySelectorAll('[data-acct-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        menu.classList.remove('open');
        var act = b.dataset.acctAct;
        if (act === 'security') {
          var s = document.querySelector('[data-atab="security"]');
          if (s) s.click();
        } else if (act === 'super') {
          openSuperAdminCenter();
        } else if (act === 'cfg') {
          if (window.__iaOpenSiteConfig) window.__iaOpenSiteConfig();
        } else if (act === 'logout') {
          logoutBtn.click();
        }
      });
    });
  }

  /* ── 2. Extra Live KPIs (Tests/Questions + Alerts & Last Activity) ── */
  function injectExtraKpis() {
    var kpiLec = document.getElementById('kpiLectures');
    if (!kpiLec || document.getElementById('iaExtraKpis')) return;
    var kpiGrid = kpiLec.closest('.grid');
    if (!kpiGrid) return;

    var extra = document.createElement('div');
    extra.id = 'iaExtraKpis';
    extra.className = 'ia-extra-kpi';
    extra.innerHTML = [
      '<button type="button" data-jump-tab="quiz" class="kpi-card rounded-2xl p-3.5 text-right flex items-center justify-between gap-2">',
        '<div>',
          '<div class="text-[11px] font-bold text-[#755860]">أسئلة الاختبارات</div>',
          '<div id="iaKpiQuizCount" class="font-display text-xl font-extrabold text-[#5B1A2A]">0</div>',
        '</div>',
        '<span style="color:#C8A25A;">' + SVG.book + '</span>',
      '</button>',
      '<button type="button" data-jump-tab="announce" class="kpi-card rounded-2xl p-3.5 text-right flex items-center justify-between gap-2">',
        '<div style="min-width:0;">',
          '<div class="text-[11px] font-bold text-[#755860] flex items-center gap-1">' + SVG.bell + '<span>التنبيهات وآخر تحديث</span></div>',
          '<div id="iaKpiAnnState" class="text-xs font-extrabold text-[#5B1A2A] truncate mt-1">جارٍ القراءة...</div>',
          '<div id="iaKpiLastTime" class="text-[10px] text-[#8A6F77] mt-0.5 flex items-center gap-1">' + SVG.clock + '<span>—</span></div>',
        '</div>',
      '</button>'
    ].join('');
    kpiGrid.parentNode.insertBefore(extra, kpiGrid.nextSibling);

    extra.querySelectorAll('[data-jump-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = document.querySelector('[data-atab="' + btn.dataset.jumpTab + '"]');
        if (t) t.click();
      });
    });

    updateLiveExtraKpis();
  }

  async function updateLiveExtraKpis() {
    var qEl = document.getElementById('iaKpiQuizCount');
    var aEl = document.getElementById('iaKpiAnnState');
    var tEl = document.getElementById('iaKpiLastTime');
    if (!qEl || !aEl || !tEl) return;
    try {
      var res = await fetch(MAIN_API + '?t=' + Date.now());
      if (!res.ok) return;
      var j = await res.json();
      var d = j.data || {};
      var qCount = Array.isArray(d.customQuestions) ? d.customQuestions.length : 0;
      var exCount = Array.isArray(d.exams) ? d.exams.length : 0;
      qEl.textContent = qCount + (exCount ? (' · ' + exCount + ' امتحان') : '');
      var ann = d.announcement || {};
      aEl.textContent = (ann.active && ann.text) ? ('تنبيه نشط: ' + ann.text) : 'لا يوجد تنبيه نشط';
      var nowStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      tEl.innerHTML = SVG.clock + '<span>آخر تحديث: ' + nowStr + '</span>';
    } catch (e) {}
  }

  /* ── 3. Quick Search Bar Across Admin Sections & Owner Tools ── */
  function injectQuickSearch() {
    var extra = document.getElementById('iaExtraKpis');
    if (!extra || document.getElementById('iaAdminSearchWrap')) return;

    var ITEMS = [
      { label: 'المحاضرات والمحتوى', group: 'المحتوى والدراسة', act: function () { clickTab('lectures'); } },
      { label: 'الاختبارات والأسئلة', group: 'المحتوى والدراسة', act: function () { clickTab('quiz'); } },
      { label: 'التنبيهات والجدول الدراسي', group: 'المحتوى والدراسة', act: function () { clickTab('announce'); } },
      { label: 'متجر الكتب والمذكرات PDF', group: 'المحتوى والدراسة', act: function () { clickTab('pdfstore'); } },
      { label: 'الطلاب المسجلون', group: 'الطلاب والتواصل', act: function () { clickTab('students'); } },
      { label: 'محادثات الطلاب المباشرة', group: 'الطلاب والتواصل', act: function () { clickTab('chats'); } },
      { label: 'الرسائل والمقترحات', group: 'الطلاب والتواصل', act: function () { clickTab('messages'); } },
      { label: 'كلمات السر والحماية', group: 'الإدارة والأمان', act: function () { clickTab('security'); } },
      { label: 'إدارة المميزات والتطوير (Super Admin)', group: 'تحكم المالك', act: function () { openSuperAdminCenter(); } },
      { label: 'تحكم المالك بالميزات والإعلان', group: 'تحكم المالك', act: function () { clickId('iaSiteConfigBtn'); } },
      { label: 'تحديث وفحص الموقع', group: 'الإدارة والأمان', act: function () { clickId('iaSelfHealBtn'); } },
      { label: 'وضع الصيانة', group: 'الإدارة والأمان', act: function () { clickId('iaMaintBtn'); } },
      { label: 'النسخ الاحتياطي الكامل (JSON)', group: 'الإدارة والأمان', act: function () { clickId('iaBackupBtn'); } },
      { label: 'سجل الأمان والعمليات', group: 'الإدارة والأمان', act: function () { clickId('iaSecLogBtn'); } }
    ];

    function clickTab(t) { var el = document.querySelector('[data-atab="' + t + '"]'); if (el) el.click(); }
    function clickId(id) { var el = document.getElementById(id); if (el) el.click(); }

    var wrap = document.createElement('div');
    wrap.id = 'iaAdminSearchWrap';
    wrap.className = 'ia-dash-search-wrap';
    wrap.innerHTML = [
      '<span class="ia-dash-search-icon">' + SVG.search + '</span>',
      '<input id="iaAdminSearchInp" type="search" placeholder="بحث سريع في أقسام الإدارة وأدوات المالك..." autocomplete="off" />',
      '<div id="iaAdminSearchRes" class="ia-dash-results"></div>'
    ].join('');

    extra.parentNode.insertBefore(wrap, extra.nextSibling);

    var inp = document.getElementById('iaAdminSearchInp');
    var resEl = document.getElementById('iaAdminSearchRes');

    function render(q) {
      var term = (q || '').trim().toLowerCase();
      var matches = term
        ? ITEMS.filter(function (it) { return (it.label + ' ' + it.group).toLowerCase().indexOf(term) !== -1; })
        : [];
      if (!term) {
        resEl.classList.remove('open');
        resEl.innerHTML = '';
        return;
      }
      if (!matches.length) {
        resEl.innerHTML = '<div style="padding:10px;text-align:center;font-size:12px;color:#8A6F77;">مفيش نتيجة مطابقة</div>';
        resEl.classList.add('open');
        return;
      }
      resEl.innerHTML = matches.map(function (m, i) {
        return '<button type="button" data-ia-sidx="' + i + '"><span>' + esc(m.label) + '</span><span style="font-size:10px;color:#9B7A3B;">' + esc(m.group) + '</span></button>';
      }).join('');
      resEl.classList.add('open');
      resEl.querySelectorAll('[data-ia-sidx]').forEach(function (b) {
        b.addEventListener('click', function () {
          var item = matches[Number(b.dataset.iaSidx)];
          resEl.classList.remove('open');
          inp.value = '';
          if (item && item.act) item.act();
        });
      });
    }

    inp.addEventListener('input', function () { render(inp.value); });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) resEl.classList.remove('open');
    });
  }

  /* ── 4. Collapsible Sensitive Tools Panel + Super Admin Entry ── */
  function injectCollapsibleOwnerPanel() {
    var searchWrap = document.getElementById('iaAdminSearchWrap');
    var strip = document.getElementById('iaProStrip');
    if (!searchWrap || document.getElementById('iaSensitiveToggleWrap')) return;

    var box = document.createElement('div');
    box.id = 'iaSensitiveToggleWrap';
    box.innerHTML = [
      '<button type="button" id="iaSensitiveHead" class="ia-collapse-head">',
        '<span style="display:inline-flex;align-items:center;gap:8px;">' + SVG.layers + '<span>الإدارة المتقدمة وتحكم المالك (إعدادات حساسة)</span></span>',
        '<span id="iaSensitiveChev" style="transition:transform .2s;display:inline-flex;">' + SVG.chev + '</span>',
      '</button>',
      '<div id="iaSensitiveBody" class="ia-collapse-body">',
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-top:8px;">',
          '<button type="button" id="iaOpenSuperCenterBtn" class="ia-dash-btn ia-dash-btn-primary">' + SVG.layers + '<span>إدارة المميزات والتطوير</span></button>',
          '<button type="button" data-proxy-click="iaSiteConfigBtn" class="ia-dash-btn ia-dash-btn-gold">' + SVG.sliders + '<span>تحكم المالك بالميزات</span></button>',
          '<button type="button" data-proxy-click="iaSelfHealBtn" class="ia-dash-btn ia-dash-btn-soft">تحديث وفحص الموقع</button>',
          '<button type="button" data-proxy-click="iaMaintBtn" class="ia-dash-btn ia-dash-btn-soft">وضع الصيانة</button>',
          '<button type="button" data-proxy-click="iaBackupBtn" class="ia-dash-btn ia-dash-btn-soft">النسخ الاحتياطي</button>',
          '<button type="button" data-proxy-click="iaSecLogBtn" class="ia-dash-btn ia-dash-btn-soft">سجل الأمان</button>',
        '</div>',
      '</div>'
    ].join('');

    searchWrap.parentNode.insertBefore(box, searchWrap.nextSibling);

    if (strip) strip.style.display = 'none';

    var head = document.getElementById('iaSensitiveHead');
    var body = document.getElementById('iaSensitiveBody');
    var chev = document.getElementById('iaSensitiveChev');
    head.addEventListener('click', function () {
      var open = body.classList.toggle('open');
      chev.style.transform = open ? 'rotate(180deg)' : '';
    });

    document.getElementById('iaOpenSuperCenterBtn').addEventListener('click', function () {
      openSuperAdminCenter();
    });
    box.querySelectorAll('[data-proxy-click]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.proxyClick;
        if (id === 'iaSiteConfigBtn' && window.__iaOpenSiteConfig) { window.__iaOpenSiteConfig(); return; }
        if (id === 'iaSelfHealBtn' && window.__iaRunSelfHeal) { window.__iaRunSelfHeal(); return; }
        if (id === 'iaMaintBtn' && window.__iaOpenMaint) { window.__iaOpenMaint(); return; }
        if (id === 'iaBackupBtn' && window.__iaDownloadBackup) { window.__iaDownloadBackup(); return; }
        if (id === 'iaSecLogBtn' && window.__iaOpenSecLog) { window.__iaOpenSecLog(); return; }
        var target = document.getElementById(id);
        if (target) target.click();
      });
    });
  }


  /* ── 4B. Sticky Top Section Bar (Splits Admin Cleanly From The Top!) ── */
  function injectTopSectionBar() {
    var header = document.querySelector('#adminApp > header');
    var main = document.querySelector('#adminApp > main');
    if (!header || !main || document.getElementById('iaTopNavBar')) return;

    var bar = document.createElement('nav');
    bar.id = 'iaTopNavBar';
    bar.className = 'ia-topnav';
    bar.setAttribute('aria-label', 'أقسام الإدارة');
    bar.innerHTML = [
      '<div class="ia-topnav-inner">',
        '<button type="button" class="ia-top-pill active" data-top-sec="content">' + SVG.book + '<span>المحتوى</span></button>',
        '<button type="button" class="ia-top-pill" data-top-sec="students">' + SVG.users + '<span>الطلاب</span></button>',
        '<button type="button" class="ia-top-pill" data-top-sec="owner">' + SVG.shield + '<span>الأمان</span></button>',
        '<button type="button" class="ia-top-pill" data-top-sec="overview">' + SVG.sliders + '<span>نظرة عامة</span></button>',
      '</div>'
    ].join('');
    header.parentNode.insertBefore(bar, header.nextSibling);

    /* Identify the 3 section cards container */
    var cardsGrid = document.querySelector('[data-atab="lectures"]')?.closest('.md\\:grid-cols-3');
    var cardContent = cardsGrid ? cardsGrid.children[0] : null;
    var cardStudents = cardsGrid ? cardsGrid.children[1] : null;
    var cardSecurity = cardsGrid ? cardsGrid.children[2] : null;
    var kpiRow1 = document.getElementById('kpiLectures')?.closest('.grid');
    var kpiRow2 = document.getElementById('iaExtraKpis');
    var searchWrap = document.getElementById('iaAdminSearchWrap');
    var sensitiveWrap = document.getElementById('iaSensitiveToggleWrap');
    var sensitiveBody = document.getElementById('iaSensitiveBody');

    function showSection(sec) {
      bar.querySelectorAll('.ia-top-pill').forEach(function (b) {
        b.classList.toggle('active', b.dataset.topSec === sec);
      });

      var isOverview = (sec === 'overview');
      var isContent = (sec === 'content');
      var isStudents = (sec === 'students');
      var isOwner = (sec === 'owner');

      if (kpiRow1) kpiRow1.classList.toggle('ia-sec-hidden', !isOverview);
      if (kpiRow2) kpiRow2.classList.toggle('ia-sec-hidden', !isOverview);
      if (searchWrap) searchWrap.classList.toggle('ia-sec-hidden', !(isOverview || isContent || isStudents || isOwner));

      if (cardsGrid) cardsGrid.classList.toggle('ia-sec-hidden', isOverview);
      if (cardContent) cardContent.classList.toggle('ia-sec-hidden', !isContent);
      if (cardStudents) cardStudents.classList.toggle('ia-sec-hidden', !isStudents);
      if (cardSecurity) cardSecurity.classList.toggle('ia-sec-hidden', !isOwner);

      if (sensitiveWrap) {
        sensitiveWrap.classList.toggle('ia-sec-hidden', !isOwner);
        if (isOwner && sensitiveBody) sensitiveBody.classList.add('open');
      }

      /* Auto-focus first tab of chosen section */
      if (isContent) {
        var btn = document.querySelector('[data-atab="lectures"]');
        if (btn) btn.click();
      } else if (isStudents) {
        var btnS = document.querySelector('[data-atab="students"]');
        if (btnS) btnS.click();
      } else if (isOwner) {
        var btnSec = document.querySelector('[data-atab="security"]');
        if (btnSec) btnSec.click();
      }

      /* Hide active panel on overview so overview stays ultra-clean */
      ['lectures','announce','quiz','students','messages','chats','security','pdfstore'].forEach(function (k) {
        var p = document.getElementById('apanel-' + k);
        if (!p) return;
        if (isOverview) p.classList.add('hidden');
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    bar.querySelectorAll('.ia-top-pill').forEach(function (b) {
      b.addEventListener('click', function () {
        showSection(b.dataset.topSec);
      });
    });

    /* When KPI card on overview is clicked, jump to matching top section automatically */
    document.querySelectorAll('[data-jump-tab]').forEach(function (jb) {
      jb.addEventListener('click', function () {
        var t = jb.dataset.jumpTab;
        if (['students','messages','chats'].indexOf(t) !== -1) showSection('students');
        else if (['security'].indexOf(t) !== -1) showSection('owner');
        else showSection('content');
        setTimeout(function () {
          var target = document.querySelector('[data-atab="' + t + '"]');
          if (target) target.click();
        }, 20);
      });
    });

    /* Default start on Content section (clean & focused!) */
    showSection('content');
  }

  /* ── 5. Super Admin Control Center (Theme / Reorder / Snapshots / Sub-Admins / Roadmap) ── */
  async function requireMasterSafe(label) {
    if (typeof window.__iaRequireMaster === 'function') {
      return await window.__iaRequireMaster(label);
    }
    var entered = window.prompt('أدخل كلمة السر الداخلية العليا (المالك فقط):\n' + (label || ''));
    if (!entered) return false;
    var h = await sha256Hex(entered);
    if (typeof MASTER_SECURITY_HASH !== 'undefined' && h === MASTER_SECURITY_HASH) return true;
    if (typeof toast === 'function') toast('كلمة السر العليا غير صحيحة');
    return false;
  }

  window.__iaOpenSuperAdmin = openSuperAdminCenter;
  async function openSuperAdminCenter() {
    var ok = await requireMasterSafe('الدخول إلى إدارة المميزات والتطوير (Super Admin)');
    if (!ok) return;

    var modal = document.getElementById('iaSuperAdminModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'iaSuperAdminModal';
      modal.className = 'ia-sa-overlay';
      modal.innerHTML = [
        '<div class="ia-sa-box">',
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">',
            '<div>',
              '<div style="font-size:16px;font-weight:900;color:#5B1A2A;">إدارة المميزات والتطوير — ' + VERSION + '</div>',
              '<div style="font-size:11px;color:#7A665F;">تحكم المالك الكامل في المظهر، الترتيب، النسخ الاحتياطية، الصلاحيات، والتحديثات</div>',
            '</div>',
            '<button type="button" id="iaSaClose" class="ia-dash-btn ia-dash-btn-soft" style="min-height:34px;padding:4px 10px;">إغلاق</button>',
          '</div>',
          '<div class="ia-sa-tabs">',
            '<button type="button" class="ia-sa-tab active" data-sa-tab="order">ترتيب الأقسام</button>',
            '<button type="button" class="ia-sa-tab" data-sa-tab="theme">المظهر والألوان</button>',
            '<button type="button" class="ia-sa-tab" data-sa-tab="versions">الإصدارات والتراجع</button>',
            '<button type="button" class="ia-sa-tab" data-sa-tab="roles">المديرون والصلاحيات</button>',
            '<button type="button" class="ia-sa-tab" data-sa-tab="roadmap">خريطة الإضافات</button>',
          '</div>',
          '<div id="iaSaPane"></div>',
        '</div>'
      ].join('');
      document.body.appendChild(modal);
      document.getElementById('iaSaClose').addEventListener('click', function () { modal.classList.remove('open'); });
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
    }

    var fullData = {};
    var objName = 'sarh_alarabiya_db';
    try {
      var r = await fetch(MAIN_API + '?t=' + Date.now());
      if (r.ok) {
        var j = await r.json();
        objName = j.name || objName;
        fullData = j.data || {};
      }
    } catch (e) {}

    var cfg = fullData.siteConfig || {};
    if (!Array.isArray(cfg.customSections)) cfg.customSections = [];
    if (!cfg.theme) cfg.theme = { primary: '#5B1A2A', gold: '#C8A25A', label: 'العنابي الملكي' };
    if (!Array.isArray(cfg.snapshots)) cfg.snapshots = [];
    if (!Array.isArray(cfg.changelog)) cfg.changelog = [
      { v: 'v62', note: 'لوحة الإدارة الحديثة + إدارة المميزات والتطوير للمالك', at: new Date().toISOString().slice(0, 10) }
    ];
    if (!Array.isArray(cfg.subAdmins)) cfg.subAdmins = [];

    async function persist(reason, pushSnapshot) {
      if (pushSnapshot) {
        cfg.snapshots.unshift({
          id: 'snap_' + Date.now(),
          at: new Date().toLocaleString('ar-EG'),
          reason: reason || 'نسخة تلقائية',
          theme: Object.assign({}, cfg.theme),
          customSections: JSON.parse(JSON.stringify(cfg.customSections)),
          features: cfg.features ? Object.assign({}, cfg.features) : undefined
        });
        if (cfg.snapshots.length > 8) cfg.snapshots = cfg.snapshots.slice(0, 8);
      }
      fullData.siteConfig = cfg;
      var putRes = await fetch(MAIN_API, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: objName, data: fullData })
      });
      if (!putRes.ok) throw new Error('HTTP ' + putRes.status);
      if (typeof toast === 'function') toast('تم الحفظ لايف ✓ (' + (reason || 'تحديث') + ')');
    }

    var pane = document.getElementById('iaSaPane');
    var activeTab = 'order';

    function renderPane() {
      modal.querySelectorAll('.ia-sa-tab').forEach(function (t) {
        t.classList.toggle('active', t.dataset.saTab === activeTab);
      });

      if (activeTab === 'order') {
        if (!cfg.customSections.length) {
          pane.innerHTML = '<div class="ia-sa-card" style="text-align:center;color:#7A665F;font-size:12.5px;">لا توجد أقسام مضافة بعد. أضف قسماً من «تحكم المالك بالميزات» لتتمكن من إعادة ترتيبه وإظهاره أو إخفائه هنا.</div>';
          return;
        }
        pane.innerHTML = cfg.customSections.map(function (s, i) {
          return '<div class="ia-sa-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<div style="min-width:160px;flex:1;">' +
              '<div style="font-size:13px;font-weight:800;color:#5B1A2A;">' + esc(s.title) + ' ' + (s.active === false ? '<span class="ia-badge" style="background:#FEE2E2;color:#991B1B;">مخفي</span>' : '<span class="ia-badge" style="background:#DCFCE7;color:#166534;">ظاهر</span>') + '</div>' +
              '<div style="font-size:11px;color:#7A665F;">' + esc(s.place || 'both') + (s.url ? ' · رابط داخل المنصة' : '') + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:5px;">' +
              '<button type="button" class="ia-dash-btn ia-dash-btn-soft" style="min-height:32px;padding:4px 8px;" data-sa-up="' + i + '">▲</button>' +
              '<button type="button" class="ia-dash-btn ia-dash-btn-soft" style="min-height:32px;padding:4px 8px;" data-sa-dn="' + i + '">▼</button>' +
              '<button type="button" class="ia-dash-btn ia-dash-btn-gold" style="min-height:32px;padding:4px 10px;" data-sa-vis="' + i + '">' + (s.active === false ? 'إظهار' : 'إخفاء') + '</button>' +
              '<button type="button" class="ia-dash-btn" style="min-height:32px;padding:4px 10px;background:#FFF0F0;color:#991B1B;border:1px solid #F5C2C7;" data-sa-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>';
        }).join('');
        pane.querySelectorAll('[data-sa-up]').forEach(function (b) {
          b.onclick = async function () {
            var idx = Number(b.dataset.saUp);
            if (idx <= 0) return;
            var tmp = cfg.customSections[idx - 1];
            cfg.customSections[idx - 1] = cfg.customSections[idx];
            cfg.customSections[idx] = tmp;
            await persist('إعادة ترتيب الأقسام', true);
            renderPane();
          };
        });
        pane.querySelectorAll('[data-sa-dn]').forEach(function (b) {
          b.onclick = async function () {
            var idx = Number(b.dataset.saDn);
            if (idx >= cfg.customSections.length - 1) return;
            var tmp = cfg.customSections[idx + 1];
            cfg.customSections[idx + 1] = cfg.customSections[idx];
            cfg.customSections[idx] = tmp;
            await persist('إعادة ترتيب الأقسام', true);
            renderPane();
          };
        });
        pane.querySelectorAll('[data-sa-vis]').forEach(function (b) {
          b.onclick = async function () {
            var idx = Number(b.dataset.saVis);
            cfg.customSections[idx].active = cfg.customSections[idx].active === false;
            await persist('تبديل ظهور قسم', true);
            renderPane();
          };
        });
        pane.querySelectorAll('[data-sa-del]').forEach(function (b) {
          b.onclick = async function () {
            var idx = Number(b.dataset.saDel);
            if (!window.confirm('تأكيد حذف القسم «' + cfg.customSections[idx].title + '»؟')) return;
            cfg.customSections.splice(idx, 1);
            await persist('حذف قسم مخصص', true);
            renderPane();
          };
        });
      } else if (activeTab === 'theme') {
        var PRESETS = [
          { label: 'العنابي الملكي (الافتراضي)', primary: '#5B1A2A', gold: '#C8A25A' },
          { label: 'الكحلي الأزهري الهادئ', primary: '#1E2F47', gold: '#C8A25A' },
          { label: 'الزمردي الوقور', primary: '#1E463B', gold: '#C9A45A' }
        ];
        pane.innerHTML = [
          '<div class="ia-sa-card">',
            '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:8px;">قوالب الألوان الجاهزة</div>',
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">',
              PRESETS.map(function (p, i) {
                return '<button type="button" data-sa-preset="' + i + '" class="ia-dash-btn ia-dash-btn-soft" style="justify-content:flex-start;">' +
                  '<span style="width:16px;height:16px;border-radius:5px;background:' + p.primary + ';border:2px solid ' + p.gold + ';flex-shrink:0;"></span>' +
                  '<span>' + p.label + '</span>' +
                '</button>';
              }).join(''),
            '</div>',
          '</div>',
          '<div class="ia-sa-card">',
            '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:8px;">تخصيص الألوان يدوياً</div>',
            '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">',
              '<label style="font-size:12px;font-weight:700;display:flex;align-items:center;gap:6px;">اللون الأساسي <input type="color" id="iaThemePrimary" value="' + esc(cfg.theme.primary || '#5B1A2A') + '" /></label>',
              '<label style="font-size:12px;font-weight:700;display:flex;align-items:center;gap:6px;">اللون الذهبي <input type="color" id="iaThemeGold" value="' + esc(cfg.theme.gold || '#C8A25A') + '" /></label>',
              '<button type="button" id="iaSaveThemeBtn" class="ia-dash-btn ia-dash-btn-primary">حفظ وتطبيق المظهر لايف</button>',
            '</div>',
          '</div>'
        ].join('');
        pane.querySelectorAll('[data-sa-preset]').forEach(function (b) {
          b.onclick = function () {
            var p = PRESETS[Number(b.dataset.saPreset)];
            document.getElementById('iaThemePrimary').value = p.primary;
            document.getElementById('iaThemeGold').value = p.gold;
            cfg.theme = Object.assign({}, p);
          };
        });
        document.getElementById('iaSaveThemeBtn').onclick = async function () {
          cfg.theme = {
            label: 'مخصص',
            primary: document.getElementById('iaThemePrimary').value,
            gold: document.getElementById('iaThemeGold').value
          };
          await persist('تحديث ألوان المنصة', true);
          renderPane();
        };
      } else if (activeTab === 'versions') {
        pane.innerHTML = [
          '<div class="ia-sa-card">',
            '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:6px;">إضافة ملاحظة في سجل التحديثات (' + VERSION + ')</div>',
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">',
              '<input id="iaClNote" type="text" placeholder="اكتب وصف التحديث..." style="flex:1;min-width:180px;padding:8px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<button type="button" id="iaClAddBtn" class="ia-dash-btn ia-dash-btn-gold">إضافة للسجل</button>',
            '</div>',
          '</div>',
          '<div class="ia-sa-card">',
            '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:8px;">نقاط الاستعادة المحفوظة (التراجع السريع)</div>',
            cfg.snapshots.length
              ? cfg.snapshots.map(function (sn, i) {
                  return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #ECE0D6;">' +
                    '<div style="font-size:11.5px;"><strong>' + esc(sn.reason) + '</strong><div style="color:#7A665F;font-size:10.5px;">' + esc(sn.at) + '</div></div>' +
                    '<button type="button" class="ia-dash-btn ia-dash-btn-soft" style="min-height:32px;padding:4px 10px;" data-sa-restore="' + i + '">استعادة</button>' +
                  '</div>';
                }).join('')
              : '<div style="font-size:11.5px;color:#7A665F;">سيتم حفظ نقطة استعادة تلقائياً قبل أي تعديل في المظهر أو ترتيب الأقسام.</div>',
          '</div>',
          '<div class="ia-sa-card">',
            '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:6px;">سجل التحديثات</div>',
            cfg.changelog.map(function (c) {
              return '<div style="font-size:11.5px;padding:4px 0;border-bottom:1px solid #F0E6DE;"><strong style="color:#5B1A2A;">' + esc(c.v) + '</strong> — ' + esc(c.note) + ' <span style="color:#8A6F77;font-size:10px;">(' + esc(c.at) + ')</span></div>';
            }).join(''),
          '</div>'
        ].join('');
        document.getElementById('iaClAddBtn').onclick = async function () {
          var note = (document.getElementById('iaClNote').value || '').trim();
          if (!note) return;
          cfg.changelog.unshift({ v: VERSION, note: note, at: new Date().toISOString().slice(0, 10) });
          await persist('إضافة ملاحظة تحديث', false);
          renderPane();
        };
        pane.querySelectorAll('[data-sa-restore]').forEach(function (b) {
          b.onclick = async function () {
            var sn = cfg.snapshots[Number(b.dataset.saRestore)];
            if (!sn || !window.confirm('هل تريد استعادة النسخة المحفوظة بتاريخ ' + sn.at + '؟')) return;
            if (sn.theme) cfg.theme = Object.assign({}, sn.theme);
            if (Array.isArray(sn.customSections)) cfg.customSections = JSON.parse(JSON.stringify(sn.customSections));
            if (sn.features) cfg.features = Object.assign({}, sn.features);
            await persist('استعادة نسخة سابقة', false);
            renderPane();
          };
        });
      } else if (activeTab === 'roles') {
        pane.innerHTML = [
          '<div class="ia-sa-card">',
            '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:6px;">إنشاء حساب مدير فرعي (لا يمكنه تجاوز المالك)</div>',
            '<div style="display:grid;gap:7px;">',
              '<input id="iaRoleName" type="text" placeholder="اسم المدير الفرعي" style="padding:8px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<input id="iaRolePass" type="password" placeholder="كلمة سر المدير (6 أحرف على الأقل — تُحفظ مشفرة)" style="padding:8px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<div style="font-size:11px;font-weight:700;color:#5B1A2A;">الأقسام المسموح له بالوصول إليها:</div>',
              '<div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11px;">' +
                [['lectures','المحاضرات'],['pdfstore','متجر PDF'],['quiz','الاختبارات'],['announce','التنبيهات'],['students','الطلاب'],['chats','المحادثات'],['messages','الرسائل']].map(function (p) {
                  return '<label style="display:inline-flex;align-items:center;gap:4px;background:#FFF;border:1px solid #E2D4C6;border-radius:8px;padding:4px 8px;"><input type="checkbox" class="ia-role-perm" value="' + p[0] + '" checked />' + p[1] + '</label>';
                }).join('') +
              '</div>',
              '<button type="button" id="iaRoleAddBtn" class="ia-dash-btn ia-dash-btn-primary">إضافة المدير الفرعي</button>',
            '</div>',
          '</div>',
          '<div class="ia-sa-card">',
            '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:6px;">المديرون المسجلون</div>',
            cfg.subAdmins.length
              ? cfg.subAdmins.map(function (r, i) {
                  return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #ECE0D6;">' +
                    '<div style="font-size:12px;"><strong>' + esc(r.name) + '</strong><div style="font-size:10.5px;color:#7A665F;">الصلاحيات: ' + esc((r.perms || []).join(' · ')) + '</div></div>' +
                    '<button type="button" data-sa-delrole="' + i + '" class="ia-dash-btn" style="min-height:30px;padding:3px 9px;background:#FFF0F0;color:#991B1B;border:1px solid #F5C2C7;">حذف</button>' +
                  '</div>';
                }).join('')
              : '<div style="font-size:11.5px;color:#7A665F;">لا يوجد مديرون فرعيون حالياً — أنت المالك الوحيد.</div>',
          '</div>'
        ].join('');
        document.getElementById('iaRoleAddBtn').onclick = async function () {
          var nm = (document.getElementById('iaRoleName').value || '').trim();
          var pw = (document.getElementById('iaRolePass').value || '').trim();
          if (!nm || pw.length < 6) {
            if (typeof toast === 'function') toast('اكتب الاسم وكلمة سر من 6 أحرف على الأقل');
            return;
          }
          var perms = Array.from(pane.querySelectorAll('.ia-role-perm:checked')).map(function (c) { return c.value; });
          var h = await sha256Hex(pw);
          cfg.subAdmins.push({ id: 'adm_' + Date.now(), name: nm, passHash: h, perms: perms });
          await persist('إضافة مدير فرعي', false);
          renderPane();
        };
        pane.querySelectorAll('[data-sa-delrole]').forEach(function (b) {
          b.onclick = async function () {
            var idx = Number(b.dataset.saDelrole);
            if (!window.confirm('حذف المدير الفرعي؟')) return;
            cfg.subAdmins.splice(idx, 1);
            await persist('حذف مدير فرعي', false);
            renderPane();
          };
        });
      } else {
        var ROADMAP = [
          ['تبديل الميزات والأقسام والمظهر', 'مفعّل لايف ✓', '#166534', '#DCFCE7'],
          ['النسخ الاحتياطية ونقاط الاستعادة', 'مفعّل لايف ✓', '#166534', '#DCFCE7'],
          ['نظام الحضور والغياب / الدرجات', 'يتطلب وحدة خلفية (Supabase)', '#7A5410', '#FEF3C7'],
          ['نظام الاشتراكات والدفع الإلكتروني', 'يتطلب بوابة دفع وخادم آمن', '#7A5410', '#FEF3C7'],
          ['إدارة المدرسين والدعم الفني المتقدم', 'جاهز للتوسع كإضافة مستقبلية', '#5B1A2A', '#F3E8EC']
        ];
        pane.innerHTML = '<div class="ia-sa-card">' +
          '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;margin-bottom:8px;">حالة الوحدات الحالية والمستقبلية (شفافية تقنية)</div>' +
          ROADMAP.map(function (it) {
            return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #ECE0D6;font-size:12px;">' +
              '<span>' + esc(it[0]) + '</span>' +
              '<span class="ia-badge" style="color:' + it[2] + ';background:' + it[3] + ';">' + esc(it[1]) + '</span>' +
            '</div>';
          }).join('') +
        '</div>';
      }
    }

    modal.querySelectorAll('.ia-sa-tab').forEach(function (t) {
      t.onclick = function () { activeTab = t.dataset.saTab; renderPane(); };
    });

    renderPane();
    modal.classList.add('open');
  }

  function init() {
    injectDashboardStyles();
    enhanceHeader();
    injectExtraKpis();
    injectQuickSearch();
    injectCollapsibleOwnerPanel();
    injectTopSectionBar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 120); });
  } else {
    setTimeout(init, 120);
  }
})();
