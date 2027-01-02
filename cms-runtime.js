/* ابن الأزهر — Dynamic CMS Runtime (v81)
 * Renders admin-built pages (?page=slug), custom menus, homepage overrides,
 * audience-targeted sections & items, and activates scheduled publishes automatically.
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function safeUrl(u) {
    if (!u) return '';
    var s = String(u).trim();
    return /^(https?:\/\/|\/|\?|#)/i.test(s) ? s : '';
  }

  function currentAudience() {
    try {
      var raw = localStorage.getItem('ia_academic_profile_v80');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.year) return p.year;
      }
    } catch (e) {}
    return 'زوار';
  }

  function matchesAudience(target, aud) {
    if (!target || target === 'الكل') return true;
    return target === aud;
  }

  async function resolveActiveCms() {
    if (!window.__iaKvGet) return null;
    var results = await Promise.all([
      window.__iaKvGet('cms_published', null),
      window.__iaKvGet('cms_draft', null)
    ]);
    var pub = results[0];
    var draft = results[1];
    // Scheduled publish check: if draft has scheduledAt in the past, use it and promote safely
    if (draft && draft.scheduledAt) {
      var t = Date.parse(draft.scheduledAt);
      if (!isNaN(t) && t <= Date.now()) {
        var promoted = Object.assign({}, draft);
        delete promoted.scheduledAt;
        promoted.publishedAt = new Date().toISOString();
        pub = promoted;
        try {
          if (window.__iaKvSet) {
            await window.__iaKvSet('cms_published', promoted);
            await window.__iaKvSet('cms_draft', null);
          }
        } catch (e) {}
      }
    }
    return pub;
  }

  function renderItemCard(it) {
    var url = safeUrl(it.url);
    var img = safeUrl(it.image);
    var tag = url ? 'a' : 'div';
    var attrs = url ? ' href="' + esc(url) + '"' + (url.indexOf('http') === 0 ? ' target="_blank" rel="noopener noreferrer"' : '') : '';
    return '<' + tag + attrs + ' class="iacms-card">' +
      (img ? '<img class="iacms-img" src="' + esc(img) + '" alt="' + esc(it.title || '') + '" loading="lazy" />' : '') +
      '<div class="iacms-card-t">' + esc(it.icon || '✦') + ' ' + esc(it.title || '') + '</div>' +
      (it.desc ? '<div class="iacms-card-d">' + esc(it.desc) + '</div>' : '') +
    '</' + tag + '>';
  }

  function injectStyles() {
    if (document.getElementById('iacmsRuntimeStyles')) return;
    var st = document.createElement('style');
    st.id = 'iacmsRuntimeStyles';
    st.textContent =
      '#iacmsMenuBar{display:flex;gap:7px;overflow-x:auto;padding:8px 2px;margin:8px 0;}' +
      '.iacms-menu-link{white-space:nowrap;padding:6px 13px;border-radius:999px;font-size:12px;font-weight:700;text-decoration:none;background:rgba(91,26,42,.22);color:#F3DC93;border:1px solid rgba(212,175,55,.32);}' +
      '#iacmsHomeHost{display:flex;flex-direction:column;gap:12px;margin:14px 0;}' +
      '.iacms-sec-h{font-size:13.5px;font-weight:800;color:#F3DC93;padding:0 4px;}' +
      '.iacms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;}' +
      '.iacms-card{display:flex;flex-direction:column;gap:5px;padding:12px;border-radius:15px;text-decoration:none;color:inherit;background:rgba(21,16,19,.88);border:1px solid rgba(212,175,55,.22);}' +
      '.iacms-img{width:100%;height:110px;object-fit:cover;border-radius:10px;}' +
      '.iacms-card-t{font-size:13.5px;font-weight:800;}.iacms-card-d{font-size:11.5px;opacity:.8;line-height:1.45;}' +
      '#iacmsPageView{position:fixed;inset:0;z-index:9995;background:#0A080A;color:#F5EFE6;overflow-y:auto;padding:16px;direction:rtl;font-family:inherit;}' +
      '.iacms-page-wrap{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:12px;}' +
      '.iacms-page-head{display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#4A1422,#240A11);padding:14px 16px;border-radius:16px;border:1px solid rgba(212,175,55,.28);}' +
      '.iacms-back{background:rgba(255,255,255,.1);color:#F3DC93;border:1px solid rgba(212,175,55,.35);border-radius:10px;padding:6px 12px;text-decoration:none;font-size:12px;font-weight:800;}';
    document.head.appendChild(st);
  }

  function openInternalPage(page, aud) {
    injectStyles();
    var old = document.getElementById('iacmsPageView');
    if (old) old.remove();
    var items = (Array.isArray(page.items) ? page.items : []).filter(function (it) { return it.enabled !== false && matchesAudience(it.audience, aud); });
    var div = document.createElement('div');
    div.id = 'iacmsPageView';
    div.innerHTML =
      '<div class="iacms-page-wrap">' +
        '<div class="iacms-page-head">' +
          '<div><div style="font-size:16px;font-weight:900;color:#F3DC93;">' + esc(page.icon || '📄') + ' ' + esc(page.title) + '</div>' +
          (page.desc ? '<div style="font-size:11.5px;opacity:.8;">' + esc(page.desc) + '</div>' : '') + '</div>' +
          '<a class="iacms-back" href="index.html">العودة للرئيسية ←</a>' +
        '</div>' +
        '<div class="iacms-grid">' + (items.length ? items.map(renderItemCard).join('') : '<div class="iacms-card">لا توجد عناصر منشورة في هذه الصفحة حالياً.</div>') + '</div>' +
      '</div>';
    document.body.appendChild(div);
  }

  function applyHome(cms, aud) {
    injectStyles();
    var home = cms.home || {};
    // Hide/show core home blocks if toggled off
    var blockMap = {
      folders: '#iaStudentFoldersHost',
      v80Launch: '#iav80LaunchRow',
      booksBtn: '#homeOpenCollegeBooksBtn'
    };
    Object.keys(blockMap).forEach(function (k) {
      if (home['hide_' + k] === true) {
        var el = document.querySelector(blockMap[k]);
        if (el) el.style.display = 'none';
      }
    });

    // Render custom menus
    var menus = (Array.isArray(cms.menus) ? cms.menus : []).filter(function (m) { return m.enabled !== false && matchesAudience(m.audience, aud); });
    var oldMenu = document.getElementById('iacmsMenuBar');
    if (oldMenu) oldMenu.remove();
    var anchor = document.getElementById('iav80LaunchRow') || document.getElementById('iaStudentFoldersHost') || document.getElementById('view-home');
    if (menus.length && anchor) {
      var bar = document.createElement('nav');
      bar.id = 'iacmsMenuBar';
      bar.innerHTML = menus.map(function (m) {
        var href = m.pageSlug ? ('?page=' + encodeURIComponent(m.pageSlug)) : safeUrl(m.url) || '#';
        return '<a class="iacms-menu-link" href="' + esc(href) + '">' + esc(m.icon || '•') + ' ' + esc(m.title) + '</a>';
      }).join('');
      if (anchor.id === 'view-home') anchor.appendChild(bar);
      else anchor.parentNode.insertBefore(bar, anchor);
    }

    // Render custom CMS pages/sections on homepage
    var homePages = (Array.isArray(cms.pages) ? cms.pages : []).filter(function (p) {
      return p.enabled !== false && p.showOnHome !== false && matchesAudience(p.audience, aud);
    });
    var oldHost = document.getElementById('iacmsHomeHost');
    if (oldHost) oldHost.remove();
    if (homePages.length && anchor) {
      var host = document.createElement('div');
      host.id = 'iacmsHomeHost';
      host.innerHTML = homePages.map(function (p) {
        var items = (Array.isArray(p.items) ? p.items : []).filter(function (it) { return it.enabled !== false && matchesAudience(it.audience, aud); });
        return '<section>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<span class="iacms-sec-h">' + esc(p.icon || '✦') + ' ' + esc(p.title) + '</span>' +
            (p.slug ? '<a class="iacms-menu-link" style="padding:3px 9px;font-size:10.5px;" href="?page=' + encodeURIComponent(p.slug) + '">فتح الصفحة ←</a>' : '') +
          '</div>' +
          (items.length ? '<div class="iacms-grid">' + items.map(renderItemCard).join('') + '</div>' : '<div class="iacms-card">' + esc(p.desc || '') + '</div>') +
        '</section>';
      }).join('');
      if (anchor.id === 'view-home') anchor.appendChild(host);
      else anchor.parentNode.insertBefore(host, anchor.nextSibling);
    }
  }

  async function boot() {
    try {
      var cms = await resolveActiveCms();
      if (!cms) return;
      var aud = currentAudience();
      var params = new URLSearchParams(location.search);
      var slug = params.get('page');
      if (slug && Array.isArray(cms.pages)) {
        var target = cms.pages.find(function (p) { return p.slug === slug && p.enabled !== false; });
        if (target && matchesAudience(target.audience, aud)) {
          openInternalPage(target, aud);
          return;
        }
      }
      applyHome(cms, aud);
    } catch (e) {}
  }

  window.IA_CMS_RUNTIME = { boot: boot };
  if (location.pathname.indexOf('admin.html') === -1) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500); });
    else setTimeout(boot, 500);
  }
})();
