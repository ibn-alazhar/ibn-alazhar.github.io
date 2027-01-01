/* ابن الأزهر — Live Owner Site Config Loader (v59) */
(function () {
  'use strict';

  var MAIN_API = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca55602e727c';
  var CACHE_KEY = 'ia_site_config_v1';

  var DEFAULT_CONFIG = {
    features: {
      paidPdf: true,
      exchange: true,
      assistant: true,
      liveStudy: true,
      quiz: true,
      dhikr: true,
      studentGate: true
    },
    branding: {
      subtitle: '',
      gateWelcome: ''
    },
    customSections: []
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadCached() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (raw) return mergeConfig(JSON.parse(raw));
    } catch (e) {}
    return mergeConfig(null);
  }

  function saveCached(cfg) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  function mergeConfig(incoming) {
    var src = incoming && typeof incoming === 'object' ? incoming : {};
    var f = src.features && typeof src.features === 'object' ? src.features : {};
    var b = src.branding && typeof src.branding === 'object' ? src.branding : {};
    return {
      features: {
        paidPdf: f.paidPdf !== false,
        exchange: f.exchange !== false,
        assistant: f.assistant !== false,
        liveStudy: f.liveStudy !== false,
        quiz: f.quiz !== false,
        dhikr: f.dhikr !== false,
        studentGate: f.studentGate !== false
      },
      branding: {
        subtitle: typeof b.subtitle === 'string' ? b.subtitle.trim() : '',
        gateWelcome: typeof b.gateWelcome === 'string' ? b.gateWelcome.trim() : ''
      },
      theme: src.theme && typeof src.theme === 'object' ? src.theme : null,
      customSections: Array.isArray(src.customSections) ? src.customSections : []
    };
  }

  function injectStyles() {
    if (document.getElementById('iaSiteCfgStyle')) return;
    var st = document.createElement('style');
    st.id = 'iaSiteCfgStyle';
    st.textContent = [
      'html.ia-hide-paidPdf [data-p36-go="paidPdf"], html.ia-hide-paidPdf [data-ia-feat="paidPdf"] { display: none !important; }',
      'html.ia-hide-exchange [data-p36-go="exchange"], html.ia-hide-exchange [data-ia-feat="exchange"] { display: none !important; }',
      'html.ia-hide-assistant [data-drawer-action="assistant"], html.ia-hide-assistant [data-open-hub="smartAssistantModal"], html.ia-hide-assistant [data-p36-go="assistant"], html.ia-hide-assistant [data-ia-feat="assistant"] { display: none !important; }',
      'html.ia-hide-liveStudy #drawerLiveStudyBtn, html.ia-hide-liveStudy [data-p36-go="live"], html.ia-hide-liveStudy [data-ia-feat="liveStudy"] { display: none !important; }',
      'html.ia-hide-quiz [data-nav="quiz"], html.ia-hide-quiz [data-drawer-action="practice"], html.ia-hide-quiz [data-p36-go="quiz"], html.ia-hide-quiz [data-ia-feat="quiz"] { display: none !important; }',
      'html.ia-hide-dhikr [data-nav="dhikr"], html.ia-hide-dhikr [data-p36-go="dhikr"], html.ia-hide-dhikr [data-ia-feat="dhikr"] { display: none !important; }',
      'html.ia-hide-studentGate #studentGate { display: none !important; }',
      '#iaCustomViewerModal { position: fixed; inset: 0; z-index: 95; background: rgba(16,6,10,0.72); backdrop-filter: blur(5px); display: none; align-items: center; justify-content: center; padding: 12px; }',
      '#iaCustomViewerModal.open { display: flex; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function applyFeatureFlags(features) {
    var root = document.documentElement;
    ['paidPdf', 'exchange', 'assistant', 'liveStudy', 'quiz', 'dhikr', 'studentGate'].forEach(function (k) {
      root.classList.toggle('ia-hide-' + k, features[k] === false);
    });
  }

  function applyBranding(branding) {
    if (branding.subtitle) {
      document.querySelectorAll('.ia-splash-sub').forEach(function (el) {
        el.textContent = branding.subtitle;
      });
    }
    if (branding.gateWelcome) {
      var gateP = document.querySelector('#studentGate p');
      if (gateP) gateP.textContent = branding.gateWelcome;
    }
  }

  function openInPlatformViewer(title, url) {
    var m = document.getElementById('iaCustomViewerModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'iaCustomViewerModal';
      m.innerHTML = [
        '<div class="card rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl border border-[#C8A25A]/45" style="background:var(--surface);">',
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:linear-gradient(135deg,#2E0E19,#5B1A2A);color:#FAF3EC;">',
            '<div id="iaCustomViewerTitle" style="font-weight:800;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>',
            '<button type="button" id="iaCustomViewerClose" style="width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,0.14);color:#F5DEC0;border:none;font-weight:800;cursor:pointer;">✕</button>',
          '</div>',
          '<div id="iaCustomViewerBody" style="padding:12px;background:var(--surface);"></div>',
        '</div>'
      ].join('');
      document.body.appendChild(m);
      document.getElementById('iaCustomViewerClose').addEventListener('click', function () {
        m.classList.remove('open');
        document.getElementById('iaCustomViewerBody').innerHTML = '';
      });
      m.addEventListener('click', function (ev) {
        if (ev.target === m) {
          m.classList.remove('open');
          document.getElementById('iaCustomViewerBody').innerHTML = '';
        }
      });
    }
    document.getElementById('iaCustomViewerTitle').textContent = title || 'عرض داخل المنصة';
    var body = document.getElementById('iaCustomViewerBody');
    var dm = String(url || '').match(/drive\.google\.com\/file\/d\/([^/]+)/i);
    var src = dm ? ('https://drive.google.com/file/d/' + encodeURIComponent(dm[1]) + '/preview') : url;
    if (/^https?:\/\//i.test(src) || /^\.\//.test(src) || /^\/pdfs\//i.test(src)) {
      body.innerHTML = '<iframe src="' + esc(src) + '" class="w-full rounded-2xl border border-[var(--border)] bg-white" style="height:calc(100dvh - 150px);min-height:380px;" title="' + esc(title) + '" allow="autoplay"></iframe>';
    } else {
      body.innerHTML = '<div style="padding:24px;text-align:center;font-size:13px;color:var(--text);">' + esc(url || 'لا يوجد محتوى للعرض حالياً.') + '</div>';
    }
    m.classList.add('open');
  }

  function renderCustomSections(sections) {
    var list = (sections || []).filter(function (s) { return s && s.title && s.active !== false; });
    var homeItems = list.filter(function (s) { return s.place === 'home' || s.place === 'both' || !s.place; });
    var drawerItems = list.filter(function (s) { return s.place === 'drawer' || s.place === 'both'; });

    /* Home */
    var oldHome = document.getElementById('iaCustomSectionsHome');
    if (homeItems.length === 0) {
      if (oldHome) oldHome.remove();
    } else {
      var homeContainer = document.querySelector('#tab-home');
      if (homeContainer) {
        if (!oldHome) {
          oldHome = document.createElement('div');
          oldHome.id = 'iaCustomSectionsHome';
          oldHome.className = 'space-y-2.5 mt-4';
          homeContainer.appendChild(oldHome);
        }
        oldHome.innerHTML = [
          '<div class="text-[11px] font-extrabold tracking-wide text-[#5B1A2A] dark:text-[#E8C58E] px-1">أقسام إضافية</div>',
          '<div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">',
            homeItems.map(function (s, idx) {
              return '<button type="button" data-ia-cs-idx="' + idx + '" data-ia-cs-scope="home" class="card rounded-2xl p-3.5 text-right border border-[#C8A25A]/30 hover:border-[#C8A25A] transition">' +
                '<div class="font-display text-xs sm:text-sm font-extrabold text-[#5B1A2A] dark:text-[#F5DEC0] truncate">' + esc(s.title) + '</div>' +
                (s.desc ? '<div class="text-[10.5px] text-[var(--muted)] mt-1 line-clamp-2">' + esc(s.desc) + '</div>' : '') +
              '</button>';
            }).join(''),
          '</div>'
        ].join('');
        oldHome.querySelectorAll('[data-ia-cs-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var it = homeItems[Number(btn.dataset.iaCsIdx)];
            if (it) openInPlatformViewer(it.title, it.url || it.desc || '');
          });
        });
      }
    }

    /* Side Drawer (kept strictly as its own separated section!) */
    var oldDrawer = document.getElementById('iaCustomSectionsDrawer');
    if (drawerItems.length === 0) {
      if (oldDrawer) oldDrawer.remove();
    } else {
      var scrollBody = document.querySelector('#sideDrawer .overflow-y-auto');
      if (scrollBody) {
        if (!oldDrawer) {
          oldDrawer = document.createElement('div');
          oldDrawer.id = 'iaCustomSectionsDrawer';
          oldDrawer.className = 'mt-5 pt-4 border-t-2 border-[#C8A25A]/35 space-y-2';
          scrollBody.appendChild(oldDrawer);
        }
        oldDrawer.innerHTML = [
          '<div class="text-[10px] font-extrabold tracking-widest text-[#C8A25A] px-2">أقسام إضافية من الإدارة</div>',
          drawerItems.map(function (s, idx) {
            return '<button type="button" data-ia-cs-idx="' + idx + '" data-ia-cs-scope="drawer" class="w-full px-3 py-2.5 rounded-xl surface-alt text-sm font-bold text-right flex items-center justify-between hover:border-[#C8A25A] transition">' +
              '<span>' + esc(s.title) + '</span><span class="text-xs text-[#C8A25A]">←</span>' +
            '</button>';
          }).join('')
        ].join('');
        oldDrawer.querySelectorAll('[data-ia-cs-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var it = drawerItems[Number(btn.dataset.iaCsIdx)];
            var d = document.getElementById('sideDrawer');
            var ov = document.getElementById('sideDrawerOverlay');
            if (d) d.classList.add('translate-x-full');
            if (ov) ov.classList.add('hidden');
            if (it) openInPlatformViewer(it.title, it.url || it.desc || '');
          });
        });
      }
    }
  }

  function applyTheme(theme) {
    if (!theme || typeof theme !== 'object') return;
    var root = document.documentElement;
    if (theme.primary) root.style.setProperty('--primary', theme.primary);
    if (theme.gold) root.style.setProperty('--gold', theme.gold);
  }

  function applyConfig(cfg) {
    applyTheme(cfg.theme);
    applyFeatureFlags(cfg.features);
    applyBranding(cfg.branding);
    renderCustomSections(cfg.customSections);
  }

  async function refresh() {
    try {
      var res = await fetch(MAIN_API + '?t=' + Date.now());
      if (!res.ok) return;
      var json = await res.json();
      var cfg = mergeConfig(json && json.data && json.data.siteConfig);
      saveCached(cfg);
      applyConfig(cfg);
    } catch (e) {}
  }

  function init() {
    injectStyles();
    applyConfig(loadCached());
    setTimeout(refresh, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
