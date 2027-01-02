/* ابن الأزهر — Safe Plugin Registry & Dynamic Sections Engine (v80)
 * Declarative only: never executes arbitrary untrusted JavaScript from the database.
 */
(function () {
  'use strict';

  var PLATFORM_VERSION = 80;

  var DEFAULT_PLUGINS = [
    {
      id: 'student-v80',
      name: 'الملف الأكاديمي وبنك الأسئلة والمجتمع',
      version: '80.0',
      previousVersion: '79.0',
      minPlatform: 80,
      mount: 'home',
      permissions: ['local:storage', 'read:quiz', 'write:community'],
      enabled: true,
      description: 'الملف الأكاديمي ومتابعة الإنجاز، بنك الأسئلة التفاعلي، والمجتمع الأزهري وتبادل الملخصات.',
      settings: { allowCommunityPosting: true },
      errorCount: 0,
      lastError: ''
    },
    {
      id: 'college-books',
      name: 'الكتب PDF (كليات الأزهر)',
      version: '79.0',
      previousVersion: '75.0',
      minPlatform: 70,
      mount: 'home',
      permissions: ['read:books', 'read:storage'],
      enabled: true,
      description: 'تصفح كتب كلية اللغة العربية حسب الفرقة مع عارض PDF داخلي ومشاركة مباشرة.',
      settings: { allowTabFallback: true, showYearCounts: true },
      errorCount: 0,
      lastError: ''
    },
    {
      id: 'study-tools',
      name: 'أدوات المذاكرة (بطاقات + العَروض)',
      version: '75.0',
      previousVersion: '74.0',
      minPlatform: 70,
      mount: 'home',
      permissions: ['local:storage'],
      enabled: true,
      description: 'بطاقات المراجعة السريعة (14 بطاقة)، دليل العَروض (16 بحر)، ونقاط الالتزام اليومي.',
      settings: { showStreak: true },
      errorCount: 0,
      lastError: ''
    },
    {
      id: 'student-folders',
      name: 'فولدرات المنصة المنظمة',
      version: '77.0',
      previousVersion: '76.0',
      minPlatform: 75,
      mount: 'home',
      permissions: ['ui:modal'],
      enabled: true,
      description: 'تنظيم أدوات الطلاب في 4 فولدرات: الدراسة، المذاكرة، الخدمات، والإسلامي وحسابي.',
      settings: { columns: 2 },
      errorCount: 0,
      lastError: ''
    },
    {
      id: 'focus-lock',
      name: 'رفيق التركيز (Pomodoro)',
      version: '77.0',
      previousVersion: '70.0',
      minPlatform: 60,
      mount: 'modal',
      permissions: ['local:storage'],
      enabled: true,
      description: 'مؤقت مذاكرة بومودورو لزيادة التركيز وحفظ جلسات الإنجاز.',
      settings: { defaultMinutes: 25 },
      errorCount: 0,
      lastError: ''
    },
    {
      id: 'smart-assistant',
      name: 'المساعد الأزهري الذكي',
      version: '77.0',
      previousVersion: '72.0',
      minPlatform: 65,
      mount: 'home',
      permissions: ['ui:modal', 'read:courses'],
      enabled: true,
      description: 'تلخيص الدروس وطرح أسئلة مراجعة سريعة للطلاب داخل المنصة.',
      settings: { enabledForGuests: true },
      errorCount: 0,
      lastError: ''
    },
    {
      id: 'campus-hub',
      name: 'الخدمات والمجتمع',
      version: '77.0',
      previousVersion: '70.0',
      minPlatform: 60,
      mount: 'modal',
      permissions: ['read:community', 'write:feedback'],
      enabled: true,
      description: 'تبادل الخدمات الطلابية، المقترحات، والشكاوى، والجدول الدراسي.',
      settings: { allowSuggestions: true },
      errorCount: 0,
      lastError: ''
    }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeUrl(url) {
    if (!url) return '';
    var s = String(url).trim();
    if (/^(https?:\/\/|\/|#|\?)/i.test(s)) return s;
    return '';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function mergeRegistry(saved) {
    var map = {};
    DEFAULT_PLUGINS.forEach(function (p) { map[p.id] = deepClone(p); });
    if (Array.isArray(saved)) {
      saved.forEach(function (sp) {
        if (!sp || !sp.id) return;
        if (map[sp.id]) {
          // Safe merge: keep code-declared security metadata while applying admin state
          map[sp.id].enabled = sp.enabled !== false;
          map[sp.id].errorCount = Number(sp.errorCount || 0);
          map[sp.id].lastError = String(sp.lastError || '');
          if (sp.settings && typeof sp.settings === 'object' && !Array.isArray(sp.settings)) {
            map[sp.id].settings = Object.assign({}, map[sp.id].settings, sp.settings);
          }
          if (sp.rolledBackTo) map[sp.id].rolledBackTo = String(sp.rolledBackTo);
        }
      });
    }
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function isCompatible(plugin) {
    return Number(plugin.minPlatform || 1) <= PLATFORM_VERSION;
  }

  /* Apply disabled plugins cleanly without deleting DOM or data */
  function applyPluginVisibility(plugins) {
    var byId = {};
    plugins.forEach(function (p) { byId[p.id] = p; });
    var mappings = {
      'college-books': ['#homeOpenCollegeBooksBtn'],
      'study-tools': ['#homeOpenFlashcardsBtn', '#homeOpenArudBtn'],
      'student-folders': ['#iaStudentFoldersSection', '#iaStudentFoldersHost'],
      'smart-assistant': ['#homeOpenAssistantBtn'],
      'student-v80': ['#iav80LaunchRow']
    };
    Object.keys(mappings).forEach(function (pid) {
      var p = byId[pid];
      var hide = p && (p.enabled === false || !isCompatible(p));
      mappings[pid].forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) {
          el.style.display = hide ? 'none' : '';
        });
      });
    });
  }

  /* Render dynamic admin-created sections safely on student homepage */
  function renderDynamicSections(sections) {
    var host = document.getElementById('iaDynamicSectionsHost');
    var anchor = document.getElementById('iaStudentFoldersHost') || document.getElementById('view-home');
    if (!anchor) return;
    var active = (Array.isArray(sections) ? sections : [])
      .filter(function (s) { return s && s.enabled !== false && s.title; })
      .sort(function (a, b) { return Number(a.order || 99) - Number(b.order || 99); });

    if (active.length === 0) {
      if (host) host.remove();
      return;
    }

    if (!host) {
      host = document.createElement('section');
      host.id = 'iaDynamicSectionsHost';
      host.style.cssText = 'margin:14px 0;display:flex;flex-direction:column;gap:10px;';
      if (anchor.id === 'view-home') anchor.appendChild(host);
      else anchor.parentNode.insertBefore(host, anchor);
    }

    host.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 4px;">' +
        '<span style="font-size:13px;font-weight:800;color:var(--accent-gold,#D4AF37);">أقسام مضافة من الإدارة</span>' +
        '<span style="font-size:11px;opacity:.75;">' + active.length + ' قسم</span>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">' +
      active.map(function (s) {
        var url = safeUrl(s.url);
        var tag = url ? 'a' : 'div';
        var attrs = url ? ' href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer"' : '';
        return '<' + tag + attrs + ' class="ia-dyn-card" style="display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:16px;text-decoration:none;color:inherit;background:rgba(255,255,255,0.06);border:1px solid rgba(212,175,55,0.28);backdrop-filter:blur(10px);">' +
          '<div style="font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:6px;">' +
            '<span>' + escapeHtml(s.icon || '✦') + '</span>' +
            '<span>' + escapeHtml(s.title) + '</span>' +
          '</div>' +
          (s.subtitle ? '<div style="font-size:11.5px;opacity:.8;line-height:1.45;">' + escapeHtml(s.subtitle) + '</div>' : '') +
        '</' + tag + '>';
      }).join('') +
      '</div>';
  }

  window.IA_PLUGINS = {
    version: PLATFORM_VERSION,
    defaults: function () { return deepClone(DEFAULT_PLUGINS); },
    isCompatible: isCompatible,
    loadAll: async function () {
      var saved = window.__iaKvGet ? await window.__iaKvGet('plugins_registry', []) : [];
      return mergeRegistry(saved);
    },
    saveAll: async function (list) {
      if (!window.__iaKvSet) throw new Error('Supabase bridge غير محمّل');
      var clean = mergeRegistry(list);
      await window.__iaKvSet('plugins_registry', clean);
      if (window.__iaAuditLog) window.__iaAuditLog('plugins_update', clean.length + ' إضافات', 'info');
      return clean;
    },
    reportError: async function (pluginId, errMsg) {
      try {
        var list = await window.IA_PLUGINS.loadAll();
        var hit = list.find(function (p) { return p.id === pluginId; });
        if (!hit) return;
        hit.errorCount = Number(hit.errorCount || 0) + 1;
        hit.lastError = String(errMsg || 'Unknown error').slice(0, 200);
        // Auto-disable circuit breaker after 5 consecutive errors
        if (hit.errorCount >= 5) {
          hit.enabled = false;
          if (window.__iaAuditLog) window.__iaAuditLog('plugin_auto_disabled', pluginId + ': ' + hit.lastError, 'warn');
        }
        await window.IA_PLUGINS.saveAll(list);
      } catch (e) {}
    },
    loadSections: async function () {
      var secs = window.__iaKvGet ? await window.__iaKvGet('sections_config', []) : [];
      return Array.isArray(secs) ? secs : [];
    },
    saveSections: async function (secs) {
      if (!window.__iaKvSet) throw new Error('Supabase bridge غير محمّل');
      var clean = (Array.isArray(secs) ? secs : []).map(function (s, idx) {
        return {
          id: String(s.id || ('sec_' + Date.now() + '_' + idx)),
          title: String(s.title || '').trim().slice(0, 80),
          subtitle: String(s.subtitle || '').trim().slice(0, 180),
          icon: String(s.icon || '✦').slice(0, 8),
          url: safeUrl(s.url),
          enabled: s.enabled !== false,
          order: Number(s.order != null ? s.order : idx + 1)
        };
      }).filter(function (s) { return s.title.length > 0; });
      await window.__iaKvSet('sections_config', clean);
      if (window.__iaAuditLog) window.__iaAuditLog('sections_update', clean.length + ' قسم', 'info');
      return clean;
    },
    bootStudentRuntime: async function () {
      try {
        var results = await Promise.all([
          window.IA_PLUGINS.loadAll(),
          window.IA_PLUGINS.loadSections()
        ]);
        applyPluginVisibility(results[0]);
        renderDynamicSections(results[1]);
      } catch (e) {
        // Safe fail: keep default v79 UI fully intact
      }
    }
  };

  /* Auto-apply on student site only (not admin.html) */
  if (typeof document !== 'undefined' && location.pathname.indexOf('admin.html') === -1) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        setTimeout(window.IA_PLUGINS.bootStudentRuntime, 350);
      });
    } else {
      setTimeout(window.IA_PLUGINS.bootStudentRuntime, 350);
    }
  }
})();
