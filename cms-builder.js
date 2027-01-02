/* ابن الأزهر — Visual CMS & Central Control Builder (v81)
 * 100% Supabase-backed: cms_draft, cms_published, cms_history.
 * Features: Pages/Sections, Items CRUD, Drag & Drop reorder, Icons/Images, Audience targeting,
 * Custom Menus, Homepage Control, ?page=slug links, Live Preview, Drafts, History Rollback & Scheduled Publish.
 */
(function () {
  'use strict';

  var AUDIENCES = ['الكل', 'الفرقة الأولى', 'الفرقة الثانية', 'الفرقة الثالثة', 'الفرقة الرابعة', 'زوار'];

  var state = {
    tab: 'pages',
    selectedPageIdx: 0,
    draft: { home: {}, menus: [], pages: [] },
    history: [],
    dragIdx: null,
    loading: false,
    msg: '',
    msgType: 'ok'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function clone(o) { return JSON.parse(JSON.stringify(o || {})); }
  function notify(txt, type) { state.msg = txt; state.msgType = type || 'ok'; render(); }

  function slugify(s) {
    var base = String(s || 'page').trim().toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-\u0600-\u06FF]/g, '');
    return base || ('page-' + Date.now());
  }

  async function loadAll() {
    state.loading = true; render();
    try {
      var res = await Promise.all([
        window.__iaKvGet ? window.__iaKvGet('cms_draft', null) : null,
        window.__iaKvGet ? window.__iaKvGet('cms_published', null) : null,
        window.__iaKvGet ? window.__iaKvGet('cms_history', []) : []
      ]);
      var source = res[0] || res[1] || { home: {}, menus: [], pages: [] };
      state.draft = {
        home: source.home || {},
        menus: Array.isArray(source.menus) ? source.menus : [],
        pages: Array.isArray(source.pages) ? source.pages : [],
        scheduledAt: source.scheduledAt || ''
      };
      state.history = Array.isArray(res[2]) ? res[2] : [];
      state.msg = res[0] ? 'تم تحميل المسودة المحفوظة.' : '';
    } catch (e) {
      state.msg = 'تعذّر تحميل بيانات CMS: ' + (e.message || e);
      state.msgType = 'err';
    }
    state.loading = false; render();
  }

  async function saveDraft() {
    try {
      await window.__iaKvSet('cms_draft', state.draft);
      window.__iaAuditLog && window.__iaAuditLog('cms_save_draft', state.draft.pages.length + ' صفحات', 'info');
      notify('تم حفظ التعديلات كمسودة في Supabase ✅', 'ok');
    } catch (e) { notify('فشل حفظ المسودة: ' + e.message, 'err'); }
  }

  async function publishNow() {
    if (!confirm('نشر هذه النسخة فوراً لجميع الطلاب؟')) return;
    try {
      var prev = await window.__iaKvGet('cms_published', null);
      if (prev) {
        var hist = [{ ts: new Date().toISOString(), snapshot: prev }].concat(state.history).slice(0, 10);
        state.history = hist;
        await window.__iaKvSet('cms_history', hist);
      }
      var pub = clone(state.draft);
      delete pub.scheduledAt;
      pub.publishedAt = new Date().toISOString();
      await window.__iaKvSet('cms_published', pub);
      await window.__iaKvSet('cms_draft', null);
      state.draft.scheduledAt = '';
      window.__iaAuditLog && window.__iaAuditLog('cms_publish', pub.pages.length + ' صفحات', 'warn');
      notify('تم النشر المباشر للطلاب وحفظ النسخة السابقة في السجل ✅', 'ok');
    } catch (e) { notify('فشل النشر: ' + e.message, 'err'); }
  }

  function renderPagesTab() {
    var pages = state.draft.pages;
    if (state.selectedPageIdx >= pages.length) state.selectedPageIdx = Math.max(0, pages.length - 1);
    var cur = pages[state.selectedPageIdx];
    return '' +
      '<div class="cms-card">' +
        '<div class="cms-h">إنشاء صفحة / قسم جديد</div>' +
        '<div class="cms-g2">' +
          '<input id="cmsNewPageTitle" class="cms-inp" placeholder="عنوان الصفحة أو القسم" />' +
          '<input id="cmsNewPageSlug" class="cms-inp" placeholder="الرابط (slug اختياري)" />' +
        '</div>' +
        '<div class="cms-g3">' +
          '<input id="cmsNewPageIcon" class="cms-inp" value="📚" placeholder="أيقونة" />' +
          '<select id="cmsNewPageAud" class="cms-inp">' + AUDIENCES.map(function (a) { return '<option>' + a + '</option>'; }).join('') + '</select>' +
          '<label class="cms-chk"><input type="checkbox" id="cmsNewPageHome" checked /><span>عرض بالرئيسية</span></label>' +
        '</div>' +
        '<input id="cmsNewPageDesc" class="cms-inp" placeholder="وصف مختصر" />' +
        '<button class="cms-btn" id="cmsAddPageBtn">+ إضافة الصفحة / القسم</button>' +
      '</div>' +
      '<div class="cms-card">' +
        '<div class="cms-h">الصفحات والأقسام (' + pages.length + ') — اسحب للترتيب</div>' +
        (pages.length ? pages.map(function (p, i) {
          return '<div class="cms-row ' + (i === state.selectedPageIdx ? 'sel' : '') + '" draggable="true" data-drag-page="' + i + '">' +
            '<div data-sel-page="' + i + '" style="flex:1;cursor:pointer;">' +
              '<strong>' + esc(p.icon || '✦') + ' ' + esc(p.title) + '</strong>' +
              '<div class="cms-muted">?page=' + esc(p.slug) + ' · الفئة: ' + esc(p.audience || 'الكل') + ' · العناصر: ' + ((p.items || []).length) + '</div>' +
            '</div>' +
            '<div class="cms-acts">' +
              '<button class="cms-mini" data-pg-act="up" data-i="' + i + '">↑</button>' +
              '<button class="cms-mini" data-pg-act="down" data-i="' + i + '">↓</button>' +
              '<button class="cms-mini" data-pg-act="toggle" data-i="' + i + '">' + (p.enabled !== false ? 'إخفاء' : 'إظهار') + '</button>' +
              '<button class="cms-mini danger" data-pg-act="del" data-i="' + i + '">حذف</button>' +
            '</div>' +
          '</div>';
        }).join('') : '<div class="cms-muted">لم تُنشأ صفحات مخصصة بعد.</div>') +
      '</div>' +
      (cur ? renderItemsEditor(cur) : '');
  }

  function renderItemsEditor(page) {
    var items = Array.isArray(page.items) ? page.items : (page.items = []);
    return '<div class="cms-card">' +
      '<div class="cms-h">عناصر صفحة «' + esc(page.title) + '» (' + items.length + ') — اسحب للترتيب</div>' +
      '<div class="cms-g2">' +
        '<input id="cmsItTitle" class="cms-inp" placeholder="عنوان العنصر" />' +
        '<input id="cmsItIcon" class="cms-inp" value="✦" placeholder="أيقونة / إيموجي" />' +
      '</div>' +
      '<input id="cmsItDesc" class="cms-inp" placeholder="وصف العنصر" />' +
      '<div class="cms-g2">' +
        '<input id="cmsItUrl" class="cms-inp" placeholder="رابط (https:// أو ?page=...)" />' +
        '<input id="cmsItImg" class="cms-inp" placeholder="رابط صورة (https:// اختياري)" />' +
      '</div>' +
      '<select id="cmsItAud" class="cms-inp">' + AUDIENCES.map(function (a) { return '<option>' + a + '</option>'; }).join('') + '</select>' +
      '<button class="cms-btn" id="cmsAddItemBtn">+ إضافة العنصر داخل «' + esc(page.title) + '»</button>' +
      '<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;">' +
        (items.length ? items.map(function (it, i) {
          return '<div class="cms-row" draggable="true" data-drag-item="' + i + '">' +
            '<div><strong>' + esc(it.icon || '✦') + ' ' + esc(it.title) + '</strong><div class="cms-muted">' + esc(it.audience || 'الكل') + (it.url ? ' · ' + esc(it.url) : '') + '</div></div>' +
            '<div class="cms-acts">' +
              '<button class="cms-mini" data-it-act="up" data-i="' + i + '">↑</button>' +
              '<button class="cms-mini" data-it-act="down" data-i="' + i + '">↓</button>' +
              '<button class="cms-mini" data-it-act="toggle" data-i="' + i + '">' + (it.enabled !== false ? 'إخفاء' : 'إظهار') + '</button>' +
              '<button class="cms-mini danger" data-it-act="del" data-i="' + i + '">حذف</button>' +
            '</div>' +
          '</div>';
        }).join('') : '<div class="cms-muted">لا توجد عناصر بعد.</div>') +
      '</div>' +
    '</div>';
  }

  function renderMenusTab() {
    var menus = state.draft.menus;
    return '<div class="cms-card">' +
      '<div class="cms-h">إنشاء قائمة / تبويب جديد للطلاب</div>' +
      '<div class="cms-g2">' +
        '<input id="cmsMenuTitle" class="cms-inp" placeholder="اسم التبويب" />' +
        '<input id="cmsMenuIcon" class="cms-inp" value="•" placeholder="أيقونة" />' +
      '</div>' +
      '<div class="cms-g2">' +
        '<input id="cmsMenuSlug" class="cms-inp" placeholder="slug صفحة داخلية (اختياري)" />' +
        '<input id="cmsMenuUrl" class="cms-inp" placeholder="أو رابط خارجي https://..." />' +
      '</div>' +
      '<select id="cmsMenuAud" class="cms-inp">' + AUDIENCES.map(function (a) { return '<option>' + a + '</option>'; }).join('') + '</select>' +
      '<button class="cms-btn" id="cmsAddMenuBtn">+ إضافة التبويب</button>' +
    '</div>' +
    '<div class="cms-card"><div class="cms-h">التبويبات الحالية (' + menus.length + ')</div>' +
      (menus.length ? menus.map(function (m, i) {
        return '<div class="cms-row"><div><strong>' + esc(m.icon || '•') + ' ' + esc(m.title) + '</strong><div class="cms-muted">' + esc(m.audience || 'الكل') + ' · ' + esc(m.pageSlug ? '?page=' + m.pageSlug : m.url) + '</div></div>' +
          '<button class="cms-mini danger" data-del-menu="' + i + '">حذف</button></div>';
      }).join('') : '<div class="cms-muted">لا توجد تبويبات مخصصة بعد.</div>') +
    '</div>';
  }

  function renderHomeTab() {
    var h = state.draft.home || {};
    return '<div class="cms-card"><div class="cms-h">التحكم في عناصر الصفحة الرئيسية الأساسية</div>' +
      '<label class="cms-chk"><input type="checkbox" data-home-hide="folders" ' + (h.hide_folders ? 'checked' : '') + ' /><span>إخفاء فولدرات المنصة الـ 4 مؤقتاً</span></label>' +
      '<label class="cms-chk"><input type="checkbox" data-home-hide="v80Launch" ' + (h.hide_v80Launch ? 'checked' : '') + ' /><span>إخفاء شريط الإطلاق السريع v80 مؤقتاً</span></label>' +
      '<label class="cms-chk"><input type="checkbox" data-home-hide="booksBtn" ' + (h.hide_booksBtn ? 'checked' : '') + ' /><span>إخفاء زر الكتب PDF مؤقتاً</span></label>' +
    '</div>' +
    '<div class="cms-card"><div class="cms-h">جدولة النشر التلقائي</div>' +
      '<div class="cms-muted">اختَر موعداً ليتم نشر المسودة تلقائياً عند دخول الطلاب بعد هذا الوقت:</div>' +
      '<input id="cmsScheduleInp" type="datetime-local" class="cms-inp" value="' + esc(state.draft.scheduledAt || '') + '" />' +
      '<button class="cms-btn" id="cmsSaveScheduleBtn">حفظ موعد النشر المجدول</button>' +
    '</div>';
  }

  function renderPreviewTab() {
    var pages = state.draft.pages || [];
    return '<div class="cms-card"><div class="cms-h">معاينة المسودة قبل النشر (' + pages.length + ' صفحة)</div>' +
      (pages.length ? pages.map(function (p) {
        var items = p.items || [];
        return '<div class="cms-prev-sec">' +
          '<div class="cms-prev-h">' + esc(p.icon || '✦') + ' ' + esc(p.title) + ' <span class="cms-muted">(?page=' + esc(p.slug) + ' · ' + esc(p.audience || 'الكل') + ')</span></div>' +
          '<div class="cms-prev-grid">' + items.map(function (it) {
            return '<div class="cms-prev-card">' + esc(it.icon || '✦') + ' ' + esc(it.title) + '<div class="cms-muted">' + esc(it.desc || '') + '</div></div>';
          }).join('') + '</div>' +
        '</div>';
      }).join('') : '<div class="cms-muted">لا توجد صفحات لمعاينتها بعد.</div>') +
    '</div>';
  }

  function renderHistoryTab() {
    return '<div class="cms-card"><div class="cms-h">استرجاع التصميم السابق (' + state.history.length + ' نسخة)</div>' +
      (state.history.length ? state.history.map(function (h, i) {
        return '<div class="cms-row"><div><strong>نسخة ' + esc((h.ts || '').slice(0, 19).replace('T', ' ')) + '</strong><div class="cms-muted">صفحات: ' + ((h.snapshot && h.snapshot.pages || []).length) + '</div></div>' +
          '<button class="cms-mini ok" data-restore="' + i + '">استرجاع</button></div>';
      }).join('') : '<div class="cms-muted">لا توجد نسخ سابقة محفوظة بعد. عند كل نشر جديد تُحفَظ النسخة السابقة تلقائياً.</div>') +
    '</div>';
  }

  function swap(arr, a, b) {
    if (a < 0 || b < 0 || a >= arr.length || b >= arr.length) return;
    var tmp = arr[a]; arr[a] = arr[b]; arr[b] = tmp;
  }

  function bindEvents(body) {
    var addP = body.querySelector('#cmsAddPageBtn');
    if (addP) addP.onclick = function () {
      var title = (body.querySelector('#cmsNewPageTitle').value || '').trim();
      if (!title) return notify('اكتب عنوان الصفحة أولاً.', 'err');
      var slug = slugify(body.querySelector('#cmsNewPageSlug').value || title);
      state.draft.pages.push({
        id: 'pg_' + Date.now(), title: title, slug: slug,
        icon: (body.querySelector('#cmsNewPageIcon').value || '📚').trim(),
        desc: (body.querySelector('#cmsNewPageDesc').value || '').trim(),
        audience: body.querySelector('#cmsNewPageAud').value,
        showOnHome: body.querySelector('#cmsNewPageHome').checked,
        enabled: true, items: []
      });
      state.selectedPageIdx = state.draft.pages.length - 1;
      notify('أُضيفت الصفحة للمسودة — لا تنسَ الحفظ أو النشر.', 'ok');
    };

    body.querySelectorAll('[data-sel-page]').forEach(function (el) {
      el.onclick = function () { state.selectedPageIdx = Number(el.getAttribute('data-sel-page')); render(); };
    });

    body.querySelectorAll('[data-pg-act]').forEach(function (b) {
      b.onclick = function () {
        var i = Number(b.getAttribute('data-i')), act = b.getAttribute('data-pg-act'), p = state.draft.pages;
        if (act === 'up') swap(p, i, i - 1);
        if (act === 'down') swap(p, i, i + 1);
        if (act === 'toggle') p[i].enabled = p[i].enabled === false;
        if (act === 'del' && confirm('حذف الصفحة؟')) p.splice(i, 1);
        render();
      };
    });

    // Drag & Drop for pages
    body.querySelectorAll('[data-drag-page]').forEach(function (row) {
      row.ondragstart = function () { state.dragIdx = Number(row.getAttribute('data-drag-page')); };
      row.ondragover = function (e) { e.preventDefault(); };
      row.ondrop = function () {
        var to = Number(row.getAttribute('data-drag-page'));
        if (state.dragIdx !== null && state.dragIdx !== to) {
          var moved = state.draft.pages.splice(state.dragIdx, 1)[0];
          state.draft.pages.splice(to, 0, moved);
          state.dragIdx = null; render();
        }
      };
    });

    // Items CRUD & Drag & Drop
    var curPage = state.draft.pages[state.selectedPageIdx];
    var addIt = body.querySelector('#cmsAddItemBtn');
    if (addIt && curPage) addIt.onclick = function () {
      var title = (body.querySelector('#cmsItTitle').value || '').trim();
      if (!title) return notify('اكتب عنوان العنصر.', 'err');
      curPage.items = curPage.items || [];
      curPage.items.push({
        id: 'it_' + Date.now(), title: title,
        icon: (body.querySelector('#cmsItIcon').value || '✦').trim(),
        desc: (body.querySelector('#cmsItDesc').value || '').trim(),
        url: (body.querySelector('#cmsItUrl').value || '').trim(),
        image: (body.querySelector('#cmsItImg').value || '').trim(),
        audience: body.querySelector('#cmsItAud').value,
        enabled: true
      });
      notify('أُضيف العنصر للمسودة.', 'ok');
    };
    body.querySelectorAll('[data-it-act]').forEach(function (b) {
      b.onclick = function () {
        if (!curPage) return;
        var i = Number(b.getAttribute('data-i')), act = b.getAttribute('data-it-act'), arr = curPage.items;
        if (act === 'up') swap(arr, i, i - 1);
        if (act === 'down') swap(arr, i, i + 1);
        if (act === 'toggle') arr[i].enabled = arr[i].enabled === false;
        if (act === 'del') arr.splice(i, 1);
        render();
      };
    });
    body.querySelectorAll('[data-drag-item]').forEach(function (row) {
      row.ondragstart = function () { state.dragIdx = Number(row.getAttribute('data-drag-item')); };
      row.ondragover = function (e) { e.preventDefault(); };
      row.ondrop = function () {
        var to = Number(row.getAttribute('data-drag-item'));
        if (curPage && state.dragIdx !== null && state.dragIdx !== to) {
          var moved = curPage.items.splice(state.dragIdx, 1)[0];
          curPage.items.splice(to, 0, moved);
          state.dragIdx = null; render();
        }
      };
    });

    // Menus
    var addM = body.querySelector('#cmsAddMenuBtn');
    if (addM) addM.onclick = function () {
      var title = (body.querySelector('#cmsMenuTitle').value || '').trim();
      if (!title) return notify('اكتب اسم التبويب.', 'err');
      state.draft.menus.push({
        id: 'm_' + Date.now(), title: title,
        icon: (body.querySelector('#cmsMenuIcon').value || '•').trim(),
        pageSlug: (body.querySelector('#cmsMenuSlug').value || '').trim(),
        url: (body.querySelector('#cmsMenuUrl').value || '').trim(),
        audience: body.querySelector('#cmsMenuAud').value,
        enabled: true
      });
      notify('أُضيف التبويب للمسودة.', 'ok');
    };
    body.querySelectorAll('[data-del-menu]').forEach(function (b) {
      b.onclick = function () { state.draft.menus.splice(Number(b.getAttribute('data-del-menu')), 1); render(); };
    });

    // Home & schedule
    body.querySelectorAll('[data-home-hide]').forEach(function (c) {
      c.onchange = function () { state.draft.home['hide_' + c.getAttribute('data-home-hide')] = c.checked; };
    });
    var ss = body.querySelector('#cmsSaveScheduleBtn');
    if (ss) ss.onclick = async function () {
      state.draft.scheduledAt = body.querySelector('#cmsScheduleInp').value;
      await saveDraft();
    };

    // History restore
    body.querySelectorAll('[data-restore]').forEach(function (b) {
      b.onclick = function () {
        var h = state.history[Number(b.getAttribute('data-restore'))];
        if (!h || !h.snapshot) return;
        state.draft = clone(h.snapshot);
        notify('تم استرجاع النسخة إلى المسودة — اضغط نشر لتفعيلها.', 'ok');
      };
    });
  }

  function render() {
    var body = document.getElementById('cmsBody');
    if (!body) return;
    document.querySelectorAll('.cms-tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === state.tab); });
    if (state.loading) { body.innerHTML = '<div class="cms-muted" style="text-align:center;padding:24px;">جاري تحميل منشئ الصفحات...</div>'; return; }
    var msgHtml = state.msg ? '<div class="cms-msg ' + esc(state.msgType) + '">' + esc(state.msg) + '</div>' : '';
    var map = { pages: renderPagesTab, menus: renderMenusTab, home: renderHomeTab, preview: renderPreviewTab, history: renderHistoryTab };
    body.innerHTML = msgHtml + (map[state.tab] ? map[state.tab]() : '');
    bindEvents(body);
  }

  function injectStyles() {
    if (document.getElementById('cmsBuilderStyles')) return;
    var st = document.createElement('style'); st.id = 'cmsBuilderStyles';
    st.textContent =
      '#cmsFab{position:fixed;bottom:68px;left:18px;z-index:9990;background:linear-gradient(135deg,#240A11,#5B1A2A);color:#F3DC93;border:1px solid rgba(212,175,55,.55);border-radius:999px;padding:9px 15px;font-weight:800;font-size:12.5px;box-shadow:0 8px 22px rgba(0,0,0,.4);cursor:pointer;display:flex;align-items:center;gap:6px;font-family:inherit;}' +
      '#cmsModal{position:fixed;inset:0;z-index:10000;background:rgba(10,8,10,.82);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:10px;direction:rtl;font-family:inherit;}' +
      '#cmsModal.open{display:flex;}' +
      '.cms-shell{width:100%;max-width:860px;max-height:93vh;background:#110D10;color:#F5EFE6;border:1px solid rgba(212,175,55,.32);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;}' +
      '.cms-head{background:linear-gradient(135deg,#4A1422,#240A11);padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;}' +
      '.cms-title{font-weight:800;font-size:14.5px;color:#F3DC93;}' +
      '.cms-head-btns{display:flex;gap:6px;flex-wrap:wrap;}' +
      '.cms-tabs{display:flex;gap:5px;padding:8px 10px;overflow-x:auto;border-bottom:1px solid rgba(255,255,255,.08);background:#161114;}' +
      '.cms-tab{background:rgba(255,255,255,.05);color:#ddd;border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;}' +
      '.cms-tab.active{background:#5B1A2A;color:#F3DC93;border-color:rgba(212,175,55,.55);}' +
      '#cmsBody{padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;}' +
      '.cms-card{background:#181316;border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;}' +
      '.cms-h{font-size:13px;font-weight:800;color:#F3DC93;}' +
      '.cms-g2{display:grid;grid-template-columns:1fr 1fr;gap:7px;}' +
      '.cms-g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;}' +
      '.cms-inp{width:100%;box-sizing:border-box;background:#0F0B0E;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:8px 10px;font-size:12.5px;font-family:inherit;}' +
      '.cms-chk{display:flex;align-items:center;gap:6px;font-size:12px;background:rgba(255,255,255,.04);padding:7px 9px;border-radius:9px;}' +
      '.cms-btn{background:linear-gradient(135deg,#5B1A2A,#7C243A);color:#F3DC93;border:1px solid rgba(212,175,55,.45);border-radius:10px;padding:8px 12px;font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit;}' +
      '.cms-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:10px;cursor:grab;}' +
      '.cms-row.sel{border-color:rgba(212,175,55,.65);background:rgba(91,26,42,.25);}' +
      '.cms-acts{display:flex;gap:4px;flex-wrap:wrap;}' +
      '.cms-mini{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;}' +
      '.cms-mini.danger{background:rgba(239,68,68,.2);color:#FCA5A5;}.cms-mini.ok{background:rgba(16,185,129,.22);color:#6EE7B7;}' +
      '.cms-muted{font-size:11px;opacity:.72;}' +
      '.cms-msg{padding:8px 12px;border-radius:10px;font-size:12px;font-weight:700;}.cms-msg.ok{background:rgba(16,185,129,.18);color:#6EE7B7;}.cms-msg.err{background:rgba(239,68,68,.18);color:#FCA5A5;}' +
      '.cms-prev-sec{border:1px dashed rgba(212,175,55,.35);border-radius:12px;padding:10px;}.cms-prev-h{font-weight:800;color:#F3DC93;margin-bottom:6px;font-size:13px;}' +
      '.cms-prev-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:7px;}.cms-prev-card{background:#0F0B0E;padding:9px;border-radius:10px;font-size:12px;}';
    document.head.appendChild(st);
  }

  function mount() {
    if (document.getElementById('cmsFab')) return;
    injectStyles();
    var fab = document.createElement('button'); fab.id = 'cmsFab'; fab.type = 'button'; fab.innerHTML = '<span>🧩</span><span>منشئ الصفحات CMS v81</span>';
    (function(el){
      var bar = document.getElementById('iaV81Bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'iaV81Bar';
        var mainEl = document.querySelector('main');
        if (mainEl && mainEl.parentNode) mainEl.parentNode.insertBefore(bar, mainEl);
        else document.body.insertBefore(bar, document.body.firstChild);
      }
      bar.appendChild(el);
    })(fab);
    var modal = document.createElement('div'); modal.id = 'cmsModal';
    modal.innerHTML = '<div class="cms-shell">' +
      '<div class="cms-head"><div class="cms-title">منشئ الصفحات والتحكم المركزي — CMS v81</div>' +
        '<div class="cms-head-btns">' +
          '<button class="cms-mini" id="cmsSaveDraftBtn">حفظ مسودة</button>' +
          '<button class="cms-mini ok" id="cmsPublishBtn">نشر الآن</button>' +
          '<button class="cms-mini" id="cmsCloseBtn">إغلاق</button>' +
        '</div>' +
      '</div>' +
      '<div class="cms-tabs">' +
        '<button class="cms-tab active" data-tab="pages">الصفحات والعناصر</button>' +
        '<button class="cms-tab" data-tab="menus">القوائم والتبويبات</button>' +
        '<button class="cms-tab" data-tab="home">الرئيسية والجدولة</button>' +
        '<button class="cms-tab" data-tab="preview">معاينة</button>' +
        '<button class="cms-tab" data-tab="history">السجل والاسترجاع</button>' +
      '</div>' +
      '<div id="cmsBody"></div>' +
    '</div>';
    document.body.appendChild(modal);
    fab.onclick = function () { modal.classList.add('open'); loadAll(); };
    modal.querySelector('#cmsCloseBtn').onclick = function () { modal.classList.remove('open'); };
    modal.querySelector('#cmsSaveDraftBtn').onclick = saveDraft;
    modal.querySelector('#cmsPublishBtn').onclick = publishNow;
    modal.querySelectorAll('.cms-tab').forEach(function (t) { t.onclick = function () { state.tab = t.getAttribute('data-tab'); render(); }; });
    modal.onclick = function (e) { if (e.target === modal) modal.classList.remove('open'); };
  }

  window.IA_CMS_BUILDER = { open: function () { var f = document.getElementById('cmsFab'); if (f) f.click(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
