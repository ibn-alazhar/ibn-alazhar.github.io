/* ابن الأزهر — Complete Super Admin Control Center (v80 Final)
 * Live Supabase-connected hub:
 * Overview, Sections, Plugins, Community, Notifications, Support, Themes, Security/RLS & Backup/Restore.
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var state = {
    tab: 'overview', loading: false, conn: null, kvList: [],
    mainData: null, studentsData: null,
    plugins: [], sections: [], audit: [],
    posts: [], notifs: [], tickets: [], theme: { preset: 'burgundy', bannerText: '' },
    msg: '', msgType: 'info'
  };

  var RLS_SQL = [
    '-- مراجعة أمان Supabase (RLS) لمنصة ابن الأزهر v80',
    '-- نفّذه في SQL Editor فقط بعد إنشاء حساب Auth للمالك:',
    'ALTER TABLE public.platform_kv ENABLE ROW LEVEL SECURITY;',
    'CREATE POLICY "read_public_kv" ON public.platform_kv',
    '  FOR SELECT USING (key IN (\'main\', \'sections_config\', \'plugins_registry\', \'theme_config\', \'notifications_feed\'));',
    '-- ملاحظة: بعد تفعيل Auth، اربط الكتابة الحساسة بدور المالك.'
  ].join('\n');

  function notify(txt, type) { state.msg = txt; state.msgType = type || 'info'; renderBody(); }

  async function refreshAll() {
    state.loading = true; renderBody();
    try {
      var res = await Promise.all([
        window.__iaConnectionStatus ? window.__iaConnectionStatus() : Promise.resolve({ ok: false, latencyMs: 0 }),
        window.__iaKvList ? window.__iaKvList().catch(function () { return []; }) : Promise.resolve([]),
        window.__iaKvGet ? window.__iaKvGet('main', {}) : Promise.resolve({}),
        window.__iaKvGet ? window.__iaKvGet('students', {}) : Promise.resolve({}),
        window.IA_PLUGINS ? window.IA_PLUGINS.loadAll() : Promise.resolve([]),
        window.IA_PLUGINS ? window.IA_PLUGINS.loadSections() : Promise.resolve([]),
        window.__iaKvGet ? window.__iaKvGet('audit_log', []) : Promise.resolve([]),
        window.__iaKvGet ? window.__iaKvGet('community_posts', []) : Promise.resolve([]),
        window.__iaKvGet ? window.__iaKvGet('notifications_feed', []) : Promise.resolve([]),
        window.__iaKvGet ? window.__iaKvGet('support_tickets', []) : Promise.resolve([]),
        window.IA_PLUGINS ? window.IA_PLUGINS.loadTheme() : Promise.resolve({ preset: 'burgundy', bannerText: '' })
      ]);
      state.conn = res[0];
      state.kvList = Array.isArray(res[1]) ? res[1] : [];
      state.mainData = res[2] || {};
      state.studentsData = res[3] || {};
      state.plugins = Array.isArray(res[4]) ? res[4] : [];
      state.sections = Array.isArray(res[5]) ? res[5] : [];
      state.audit = Array.isArray(res[6]) ? res[6] : [];
      state.posts = Array.isArray(res[7]) ? res[7] : [];
      state.notifs = Array.isArray(res[8]) ? res[8] : [];
      state.tickets = Array.isArray(res[9]) ? res[9] : [];
      state.theme = res[10] || { preset: 'burgundy', bannerText: '' };
      state.msg = '';
    } catch (e) {
      state.msg = 'تعذّر تحميل بعض البيانات: ' + (e && e.message || e);
      state.msgType = 'err';
    }
    state.loading = false; renderBody();
  }

  function countItems(obj, keys) {
    if (!obj || typeof obj !== 'object') return 0;
    for (var i = 0; i < keys.length; i++) {
      var v = obj[keys[i]];
      if (Array.isArray(v)) return v.length;
      if (v && typeof v === 'object') return Object.keys(v).length;
    }
    return 0;
  }

  function kpiCard(label, val, tag) {
    return '<div class="iacc-kpi"><div class="iacc-kpi-val">' + esc(val) + '</div><div class="iacc-kpi-lbl">' + esc(label) + '</div><div class="iacc-kpi-tag">' + esc(tag) + '</div></div>';
  }

  function renderOverview() {
    var ok = state.conn && state.conn.ok;
    return '<div class="iacc-status-bar ' + (ok ? 'ok' : 'err') + '"><span>' + (ok ? '● Supabase متصل' : '● تعذّر الاتصال') + '</span><span>السرعة: ' + esc(state.conn ? state.conn.latencyMs + 'ms' : '—') + ' · v80 Final</span></div>' +
      '<div class="iacc-kpi-grid">' +
        kpiCard('المحاضرات والمحتوى', countItems(state.mainData, ['lectures', 'items', 'content']), 'main') +
        kpiCard('الكتب والمذكرات', countItems(state.mainData, ['collegeBooks', 'books', 'paidBooks']), 'pdfs') +
        kpiCard('الطلاب المسجلون', countItems(state.studentsData, ['students', 'users', 'accounts']), 'students') +
        kpiCard('منشورات المجتمع', state.posts.length, 'community') +
        kpiCard('تذاكر الدعم', state.tickets.length, 'support') +
        kpiCard('الإشعارات الحية', state.notifs.length, 'notifs') +
        kpiCard('الإضافات المفعّلة', state.plugins.filter(function (p) { return p.enabled !== false; }).length + '/' + state.plugins.length, 'plugins') +
        kpiCard('الأقسام المضافة', state.sections.filter(function (s) { return s.enabled !== false; }).length + '/' + state.sections.length, 'sections') +
      '</div>' +
      '<div class="iacc-card"><div class="iacc-card-h">جداول Supabase (platform_kv)</div>' +
        (state.kvList.length ? state.kvList.map(function (r) { return '<div class="iacc-row"><code>' + esc(r.key) + '</code><span class="iacc-muted">' + esc((r.updated_at || '').slice(0, 19).replace('T', ' ')) + '</span></div>'; }).join('') : '<div class="iacc-muted">لا توجد بيانات.</div>') +
      '</div>';
  }

  function renderSections() {
    var rows = state.sections.slice().sort(function (a, b) { return Number(a.order || 99) - Number(b.order || 99); });
    return '<div class="iacc-card"><div class="iacc-card-h">إضافة قسم جديد في رئيسية الطلاب</div>' +
      '<div class="iacc-form">' +
        '<input id="iaccSecTitle" class="iacc-inp" placeholder="اسم القسم" />' +
        '<input id="iaccSecSub" class="iacc-inp" placeholder="وصف مختصر (اختياري)" />' +
        '<div class="iacc-row-2"><input id="iaccSecIcon" class="iacc-inp" value="📚" /><input id="iaccSecUrl" class="iacc-inp" placeholder="رابط (اختياري https://...)" /></div>' +
        '<button class="iacc-btn-primary" id="iaccAddSecBtn">+ حفظ القسم</button>' +
      '</div></div>' +
      '<div class="iacc-card"><div class="iacc-card-h">الأقسام الحالية (' + rows.length + ')</div>' +
      (rows.length ? rows.map(function (s, idx) {
        return '<div class="iacc-item"><div><div class="iacc-item-t">' + esc(s.icon || '✦') + ' ' + esc(s.title) + ' <span class="iacc-pill ' + (s.enabled !== false ? 'on' : 'off') + '">' + (s.enabled !== false ? 'ظاهر' : 'مخفي') + '</span></div>' + (s.subtitle ? '<div class="iacc-muted">' + esc(s.subtitle) + '</div>' : '') + '</div>' +
          '<div class="iacc-actions"><button class="iacc-mini" data-sec-act="up" data-idx="' + idx + '">↑</button><button class="iacc-mini" data-sec-act="down" data-idx="' + idx + '">↓</button><button class="iacc-mini" data-sec-act="toggle" data-idx="' + idx + '">' + (s.enabled !== false ? 'إخفاء' : 'إظهار') + '</button><button class="iacc-mini danger" data-sec-act="del" data-idx="' + idx + '">حذف</button></div></div>';
      }).join('') : '<div class="iacc-muted">لا توجد أقسام مخصصة بعد.</div>') + '</div>';
  }

  function renderPlugins() {
    return '<div class="iacc-note">نظام الإضافات الآمن: ممنوع تنفيذ أي كود JavaScript غير موثوق من لوحة الإدارة.</div>' +
      state.plugins.map(function (p) {
        var on = p.enabled !== false, compat = window.IA_PLUGINS && window.IA_PLUGINS.isCompatible(p);
        return '<div class="iacc-card"><div class="iacc-item" style="border:none;padding:0;"><div>' +
          '<div class="iacc-item-t">' + esc(p.name) + ' <span class="iacc-muted">v' + esc(p.version) + '</span></div>' +
          '<div class="iacc-muted">' + esc(p.description) + '</div>' +
          '<div class="iacc-tags"><span class="iacc-pill ' + (compat ? 'on' : 'off') + '">' + (compat ? 'متوافقة' : 'غير متوافقة') + '</span><span class="iacc-pill">المكان: ' + esc(p.mount) + '</span><span class="iacc-pill">أخطاء: ' + esc(p.errorCount || 0) + '</span></div>' +
          '</div><div class="iacc-actions" style="flex-direction:column;"><button class="iacc-mini ' + (on ? '' : 'ok') + '" data-plug-act="toggle" data-id="' + esc(p.id) + '">' + (on ? 'إيقاف' : 'تشغيل') + '</button><button class="iacc-mini" data-plug-act="reset" data-id="' + esc(p.id) + '">إعادة ضبط</button></div></div></div>';
      }).join('');
  }

  function renderCommunityAdmin() {
    return '<div class="iacc-card"><div class="iacc-card-h">إدارة منشورات المجتمع الأزهري (' + state.posts.length + ')</div>' +
      (state.posts.length ? state.posts.map(function (p, i) {
        return '<div class="iacc-item"><div><div class="iacc-item-t">' + esc(p.author || 'طالب') + ' <span class="iacc-pill">' + esc(p.cat || 'عام') + '</span></div><div class="iacc-muted">' + esc(p.text) + '</div></div>' +
          '<button class="iacc-mini danger" data-del-post="' + i + '">حذف</button></div>';
      }).join('') : '<div class="iacc-muted">لا توجد منشورات حالياً.</div>') + '</div>';
  }

  function renderNotifsAdmin() {
    return '<div class="iacc-card"><div class="iacc-card-h">إرسال إشعار فوري لجميع الطلاب</div>' +
      '<div class="iacc-form">' +
        '<div class="iacc-row-2"><select id="iaccNotifCat" class="iacc-inp"><option>تنبيه</option><option>محاضرة جديدة</option><option>كتاب PDF</option><option>امتحان</option></select><input id="iaccNotifTitle" class="iacc-inp" placeholder="عنوان الإشعار" /></div>' +
        '<textarea id="iaccNotifBody" class="iacc-inp" placeholder="نص الإشعار..."></textarea>' +
        '<button class="iacc-btn-primary" id="iaccSendNotifBtn">إرسال الإشعار للطلاب</button>' +
      '</div></div>' +
      '<div class="iacc-card"><div class="iacc-card-h">الإشعارات المرسلة (' + state.notifs.length + ')</div>' +
      (state.notifs.length ? state.notifs.map(function (n, i) {
        return '<div class="iacc-item"><div><div class="iacc-item-t">' + esc(n.title) + ' <span class="iacc-pill">' + esc(n.cat) + '</span></div><div class="iacc-muted">' + esc(n.body) + '</div></div>' +
          '<button class="iacc-mini danger" data-del-notif="' + i + '">حذف</button></div>';
      }).join('') : '<div class="iacc-muted">لا توجد إشعارات مرسلة.</div>') + '</div>';
  }

  function renderSupportAdmin() {
    return '<div class="iacc-card"><div class="iacc-card-h">تذاكر الدعم والشكاوى (' + state.tickets.length + ')</div>' +
      (state.tickets.length ? state.tickets.map(function (t, i) {
        return '<div class="iacc-item" style="flex-direction:column;">' +
          '<div style="display:flex;justify-content:space-between;width:100%;"><strong>' + esc(t.type) + ' — ' + esc(t.name || 'طالب') + '</strong><span class="iacc-pill">' + esc(t.status || 'جديد') + '</span></div>' +
          '<div class="iacc-muted">' + esc(t.msg) + '</div>' +
          '<div class="iacc-row-2" style="width:100%;margin-top:6px;"><input class="iacc-inp" data-reply-inp="' + i + '" placeholder="اكتب رد الإدارة..." value="' + esc(t.reply || '') + '" /><button class="iacc-mini ok" data-save-tk="' + i + '">حفظ الرد / تم الحل</button></div>' +
        '</div>';
      }).join('') : '<div class="iacc-muted">لا توجد تذاكر دعم حالياً.</div>') + '</div>';
  }

  function renderThemeAdmin() {
    var presets = (window.IA_PLUGINS && window.IA_PLUGINS.themePresets) || {};
    return '<div class="iacc-card"><div class="iacc-card-h">الثيم والتصميم والشريط العلوي</div>' +
      '<div class="iacc-form">' +
        '<select id="iaccThemePreset" class="iacc-inp">' + Object.keys(presets).map(function (k) {
          return '<option value="' + esc(k) + '" ' + (state.theme.preset === k ? 'selected' : '') + '>' + esc(presets[k].name) + '</option>';
        }).join('') + '</select>' +
        '<input id="iaccBannerTxt" class="iacc-inp" placeholder="رسالة شريط إعلان أعلى المنصة (اتركه فارغاً لإخفائه)" value="' + esc(state.theme.bannerText || '') + '" />' +
        '<button class="iacc-btn-primary" id="iaccSaveThemeBtn">حفظ الثيم وتطبيقه فوراً</button>' +
      '</div></div>';
  }

  function renderSecurity() {
    return '<div class="iacc-card"><div class="iacc-card-h">حماية RLS في Supabase</div>' +
      '<textarea class="iacc-code" readonly>' + esc(RLS_SQL) + '</textarea>' +
      '<button class="iacc-btn-primary" id="iaccCopyRlsBtn" style="margin-top:8px;">نسخ كود RLS</button></div>' +
      '<div class="iacc-card"><div class="iacc-card-h">سجل العمليات الإدارية (' + state.audit.length + ')</div>' +
      (state.audit.length ? state.audit.slice(0, 40).map(function (a) {
        return '<div class="iacc-row"><div><strong>' + esc(a.action) + '</strong> <span class="iacc-muted">' + esc(a.detail) + '</span></div><span class="iacc-muted">' + esc((a.ts || '').slice(0, 19).replace('T', ' ')) + '</span></div>';
      }).join('') : '<div class="iacc-muted">لا توجد عمليات مسجلة بعد.</div>') + '</div>';
  }

  function renderBackup() {
    return '<div class="iacc-card"><div class="iacc-card-h">تصدير نسخة احتياطية كاملة (JSON)</div>' +
      '<div class="iacc-muted" style="margin-bottom:10px;">يشمل جميع مفاتيح platform_kv (البيانات، الطلاب، الأقسام، الإضافات، المجتمع، المجموعات، الإشعارات، الدعم، الثيم، والسجل).</div>' +
      '<button class="iacc-btn-primary" id="iaccExportBtn">تحميل النسخة الاحتياطية الآن</button></div>' +
      '<div class="iacc-card"><div class="iacc-card-h">استعادة نسخة احتياطية</div>' +
      '<input type="file" id="iaccImportFile" accept="application/json,.json" class="iacc-inp" />' +
      '<button class="iacc-btn-primary" id="iaccImportBtn" style="margin-top:8px;">فحص واستعادة الملف</button></div>';
  }

  function bindBodyEvents(body) {
    var addSec = body.querySelector('#iaccAddSecBtn');
    if (addSec) addSec.onclick = async function () {
      var title = (body.querySelector('#iaccSecTitle').value || '').trim();
      if (!title) return notify('اكتب اسم القسم أولاً.', 'err');
      state.sections.push({ id: 'sec_' + Date.now(), title: title, subtitle: (body.querySelector('#iaccSecSub').value || '').trim(), icon: (body.querySelector('#iaccSecIcon').value || '✦').trim(), url: (body.querySelector('#iaccSecUrl').value || '').trim(), enabled: true, order: state.sections.length + 1 });
      try { state.sections = await window.IA_PLUGINS.saveSections(state.sections); notify('تم حفظ القسم ✅', 'ok'); } catch (e) { notify('خطأ: ' + e.message, 'err'); }
    };
    body.querySelectorAll('[data-sec-act]').forEach(function (btn) {
      btn.onclick = async function () {
        var act = btn.getAttribute('data-sec-act'), idx = Number(btn.getAttribute('data-idx'));
        var sorted = state.sections.slice().sort(function (a, b) { return Number(a.order || 99) - Number(b.order || 99); });
        var item = sorted[idx]; if (!item) return;
        if (act === 'toggle') item.enabled = item.enabled === false;
        if (act === 'del') { if (!confirm('حذف قسم «' + item.title + '»؟')) return; sorted.splice(idx, 1); }
        if (act === 'up' && idx > 0) { var t = sorted[idx - 1]; sorted[idx - 1] = sorted[idx]; sorted[idx] = t; }
        if (act === 'down' && idx < sorted.length - 1) { var t2 = sorted[idx + 1]; sorted[idx + 1] = sorted[idx]; sorted[idx] = t2; }
        sorted.forEach(function (s, i) { s.order = i + 1; });
        try { state.sections = await window.IA_PLUGINS.saveSections(sorted); notify('تم التحديث ✅', 'ok'); } catch (e) { notify('خطأ: ' + e.message, 'err'); }
      };
    });
    body.querySelectorAll('[data-plug-act]').forEach(function (btn) {
      btn.onclick = async function () {
        var act = btn.getAttribute('data-plug-act'), id = btn.getAttribute('data-id');
        var hit = state.plugins.find(function (p) { return p.id === id; }); if (!hit) return;
        if (act === 'toggle') hit.enabled = hit.enabled === false;
        if (act === 'reset') { hit.errorCount = 0; hit.lastError = ''; hit.enabled = true; }
        try { state.plugins = await window.IA_PLUGINS.saveAll(state.plugins); notify('تم تحديث الإضافة ✅', 'ok'); } catch (e) { notify('خطأ: ' + e.message, 'err'); }
      };
    });
    body.querySelectorAll('[data-del-post]').forEach(function (b) {
      b.onclick = async function () {
        if (!confirm('حذف هذا المنشور؟')) return;
        state.posts.splice(Number(b.getAttribute('data-del-post')), 1);
        await window.__iaKvSet('community_posts', state.posts);
        window.__iaAuditLog && window.__iaAuditLog('post_deleted', 'حذف منشور مجتمع', 'warn');
        notify('تم حذف المنشور ✅', 'ok');
      };
    });
    var sn = body.querySelector('#iaccSendNotifBtn');
    if (sn) sn.onclick = async function () {
      var title = (body.querySelector('#iaccNotifTitle').value || '').trim();
      var txt = (body.querySelector('#iaccNotifBody').value || '').trim();
      if (!title || !txt) return notify('اكتب العنوان ونص الإشعار.', 'err');
      state.notifs = [{ id: 'n_' + Date.now(), title: title, body: txt, cat: body.querySelector('#iaccNotifCat').value, ts: new Date().toISOString() }].concat(state.notifs).slice(0, 60);
      await window.__iaKvSet('notifications_feed', state.notifs);
      window.__iaAuditLog && window.__iaAuditLog('notif_sent', title, 'info');
      notify('تم إرسال الإشعار للطلاب ✅', 'ok');
    };
    body.querySelectorAll('[data-del-notif]').forEach(function (b) {
      b.onclick = async function () {
        state.notifs.splice(Number(b.getAttribute('data-del-notif')), 1);
        await window.__iaKvSet('notifications_feed', state.notifs);
        notify('تم حذف الإشعار ✅', 'ok');
      };
    });
    body.querySelectorAll('[data-save-tk]').forEach(function (b) {
      b.onclick = async function () {
        var i = Number(b.getAttribute('data-save-tk'));
        var inp = body.querySelector('[data-reply-inp="' + i + '"]');
        state.tickets[i].reply = (inp && inp.value || '').trim();
        state.tickets[i].status = 'تم الحل';
        await window.__iaKvSet('support_tickets', state.tickets);
        window.__iaAuditLog && window.__iaAuditLog('ticket_resolved', state.tickets[i].type, 'info');
        notify('تم حفظ الرد وتحديث الحالة ✅', 'ok');
      };
    });
    var stBtn = body.querySelector('#iaccSaveThemeBtn');
    if (stBtn) stBtn.onclick = async function () {
      var cfg = { preset: body.querySelector('#iaccThemePreset').value, bannerText: body.querySelector('#iaccBannerTxt').value };
      state.theme = await window.IA_PLUGINS.saveTheme(cfg);
      notify('تم حفظ الثيم والشريط العلوي ✅', 'ok');
    };
    var copyRls = body.querySelector('#iaccCopyRlsBtn');
    if (copyRls) copyRls.onclick = function () { navigator.clipboard && navigator.clipboard.writeText(RLS_SQL); notify('تم نسخ كود RLS ✅', 'ok'); };
    var expBtn = body.querySelector('#iaccExportBtn');
    if (expBtn) expBtn.onclick = async function () {
      var keys = ['main', 'students', 'sections_config', 'plugins_registry', 'community_posts', 'study_groups', 'notifications_feed', 'support_tickets', 'theme_config', 'audit_log'];
      var dump = { exportedAt: new Date().toISOString(), version: 'v80-final', data: {} };
      for (var i = 0; i < keys.length; i++) dump.data[keys[i]] = await window.__iaKvGet(keys[i], null);
      var blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ibn-alazhar-backup-v80-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
      window.__iaAuditLog && window.__iaAuditLog('backup_export', 'نسخة احتياطية كاملة', 'info');
      notify('تم تحميل النسخة الاحتياطية الكاملة ✅', 'ok');
    };
    var impBtn = body.querySelector('#iaccImportBtn');
    if (impBtn) impBtn.onclick = async function () {
      var file = body.querySelector('#iaccImportFile').files[0];
      if (!file) return notify('اختر ملف JSON أولاً.', 'err');
      try {
        var parsed = JSON.parse(await file.text());
        var data = parsed && parsed.data;
        if (!data || typeof data !== 'object') return notify('تنسيق الملف غير صالح.', 'err');
        var keys = Object.keys(data).filter(function (k) { return data[k] !== null && data[k] !== undefined; });
        if (!confirm('سيتم استعادة المفاتيح التالية:\n' + keys.join(', ') + '\nهل أنت متأكد؟')) return;
        for (var i = 0; i < keys.length; i++) await window.__iaKvSet(keys[i], data[keys[i]]);
        window.__iaAuditLog && window.__iaAuditLog('backup_restore', keys.join(', '), 'warn');
        await refreshAll(); notify('تمت الاستعادة بنجاح ✅', 'ok');
      } catch (e) { notify('فشل الاستعادة: ' + (e.message || e), 'err'); }
    };
  }

  function renderBody() {
    var body = document.getElementById('iaccBody');
    if (!body) return;
    document.querySelectorAll('.iacc-tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === state.tab); });
    if (state.loading) { body.innerHTML = '<div class="iacc-loading">جاري الاتصال بـ Supabase...</div>'; return; }
    var msgHtml = state.msg ? '<div class="iacc-msg ' + esc(state.msgType) + '">' + esc(state.msg) + '</div>' : '';
    var map = { overview: renderOverview, sections: renderSections, plugins: renderPlugins, community: renderCommunityAdmin, notifs: renderNotifsAdmin, support: renderSupportAdmin, theme: renderThemeAdmin, security: renderSecurity, backup: renderBackup };
    body.innerHTML = msgHtml + (map[state.tab] ? map[state.tab]() : '');
    bindBodyEvents(body);
  }

  function injectStyles() {
    if (document.getElementById('iaccStylesV80')) return;
    var st = document.createElement('style'); st.id = 'iaccStylesV80';
    st.textContent =
      '#iaccFab{position:fixed;bottom:18px;left:18px;z-index:9990;background:linear-gradient(135deg,#5B1A2A,#3D0F1C);color:#F3DC93;border:1px solid rgba(212,175,55,0.55);border-radius:999px;padding:10px 16px;font-weight:800;font-size:13px;box-shadow:0 10px 26px rgba(0,0,0,.38);cursor:pointer;display:flex;align-items:center;gap:6px;font-family:inherit;}' +
      '#iaccModal{position:fixed;inset:0;z-index:9999;background:rgba(10,8,10,.78);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:10px;direction:rtl;font-family:inherit;}' +
      '#iaccModal.open{display:flex;}' +
      '.iacc-shell{width:100%;max-width:800px;max-height:92vh;background:#110D10;color:#F5EFE6;border:1px solid rgba(212,175,55,.28);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6);}' +
      '.iacc-head{background:linear-gradient(135deg,#4A1422,#240A11);padding:13px 15px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(212,175,55,.22);}' +
      '.iacc-title{font-weight:800;font-size:15px;color:#F3DC93;}.iacc-sub{font-size:11px;opacity:.78;}' +
      '.iacc-close{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:6px 11px;cursor:pointer;font-weight:700;}' +
      '.iacc-tabs{display:flex;gap:5px;padding:9px 10px;overflow-x:auto;border-bottom:1px solid rgba(255,255,255,.08);background:#161114;}' +
      '.iacc-tab{white-space:nowrap;background:rgba(255,255,255,.05);color:#ddd;border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:6px 11px;font-size:11.5px;font-weight:700;cursor:pointer;}' +
      '.iacc-tab.active{background:#5B1A2A;color:#F3DC93;border-color:rgba(212,175,55,.55);}' +
      '#iaccBody{padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;}' +
      '.iacc-status-bar{display:flex;justify-content:space-between;padding:9px 12px;border-radius:12px;font-size:12px;font-weight:700;}' +
      '.iacc-status-bar.ok{background:rgba(16,185,129,.14);color:#6EE7B7;border:1px solid rgba(16,185,129,.3);}' +
      '.iacc-status-bar.err{background:rgba(239,68,68,.15);color:#FCA5A5;border:1px solid rgba(239,68,68,.3);}' +
      '.iacc-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;}' +
      '.iacc-kpi{background:#181316;border:1px solid rgba(255,255,255,.08);border-top:2px solid #D4AF37;border-radius:12px;padding:10px;}' +
      '.iacc-kpi-val{font-size:18px;font-weight:900;color:#F3DC93;}.iacc-kpi-lbl{font-size:11px;opacity:.85;}.iacc-kpi-tag{font-size:9.5px;opacity:.5;}' +
      '.iacc-card{background:#181316;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px;}' +
      '.iacc-card-h{font-size:13px;font-weight:800;color:#F3DC93;margin-bottom:8px;}' +
      '.iacc-row{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:12px;}' +
      '.iacc-row:last-child,.iacc-item:last-child{border-bottom:none;}' +
      '.iacc-item{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07);}' +
      '.iacc-item-t{font-size:13px;font-weight:800;}.iacc-muted{font-size:11.5px;opacity:.72;}' +
      '.iacc-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px;}' +
      '.iacc-pill{font-size:10px;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.08);}' +
      '.iacc-pill.on{background:rgba(16,185,129,.2);color:#6EE7B7;}.iacc-pill.off{background:rgba(239,68,68,.2);color:#FCA5A5;}' +
      '.iacc-actions{display:flex;gap:5px;align-items:flex-start;flex-wrap:wrap;}' +
      '.iacc-mini{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:5px 9px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;}' +
      '.iacc-mini.danger{background:rgba(239,68,68,.18);color:#FCA5A5;border-color:rgba(239,68,68,.35);}' +
      '.iacc-mini.ok{background:rgba(16,185,129,.2);color:#6EE7B7;border-color:rgba(16,185,129,.35);}' +
      '.iacc-form{display:flex;flex-direction:column;gap:8px;}.iacc-row-2{display:grid;grid-template-columns:1fr 2fr;gap:8px;}' +
      '.iacc-inp{width:100%;box-sizing:border-box;background:#0F0B0E;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:9px 10px;font-size:12.5px;font-family:inherit;}' +
      '.iacc-btn-primary{background:linear-gradient(135deg,#5B1A2A,#7C243A);color:#F3DC93;border:1px solid rgba(212,175,55,.45);border-radius:10px;padding:9px 14px;font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit;}' +
      '.iacc-code{width:100%;box-sizing:border-box;min-height:110px;background:#0A080A;color:#A7F3D0;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:9px;font-size:11px;direction:ltr;font-family:monospace;}' +
      '.iacc-note{background:rgba(212,175,55,.12);border:1px solid rgba(212,175,55,.35);color:#F3DC93;border-radius:12px;padding:9px 12px;font-size:12px;}' +
      '.iacc-msg{padding:9px 12px;border-radius:10px;font-size:12px;font-weight:700;}.iacc-msg.ok{background:rgba(16,185,129,.18);color:#6EE7B7;}.iacc-msg.err{background:rgba(239,68,68,.18);color:#FCA5A5;}' +
      '.iacc-loading{text-align:center;padding:26px;opacity:.75;font-size:13px;}';
    document.head.appendChild(st);
  }

  function mount() {
    if (document.getElementById('iaccFab')) return;
    injectStyles();
    var fab = document.createElement('button'); fab.id = 'iaccFab'; fab.type = 'button'; fab.innerHTML = '<span>⚙</span><span>مركز التحكم v80</span>';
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
    var modal = document.createElement('div'); modal.id = 'iaccModal';
    modal.innerHTML = '<div class="iacc-shell"><div class="iacc-head"><div><div class="iacc-title">مركز التحكم المتكامل — Super Admin v80</div><div class="iacc-sub">متصل بـ Supabase platform_kv · كل الوحدات مفعّلة</div></div><button class="iacc-close" id="iaccCloseBtn">إغلاق</button></div>' +
      '<div class="iacc-tabs">' +
        '<button class="iacc-tab active" data-tab="overview">إحصائيات</button>' +
        '<button class="iacc-tab" data-tab="sections">الأقسام</button>' +
        '<button class="iacc-tab" data-tab="plugins">الإضافات</button>' +
        '<button class="iacc-tab" data-tab="community">المجتمع</button>' +
        '<button class="iacc-tab" data-tab="notifs">الإشعارات</button>' +
        '<button class="iacc-tab" data-tab="support">الدعم</button>' +
        '<button class="iacc-tab" data-tab="theme">الثيم</button>' +
        '<button class="iacc-tab" data-tab="security">الأمان</button>' +
        '<button class="iacc-tab" data-tab="backup">نسخ احتياطي</button>' +
        '<button class="iacc-tab" id="iaccRefreshBtn">↻</button>' +
      '</div><div id="iaccBody"></div></div>';
    document.body.appendChild(modal);
    fab.onclick = function () { modal.classList.add('open'); refreshAll(); };
    modal.querySelector('#iaccCloseBtn').onclick = function () { modal.classList.remove('open'); };
    modal.querySelector('#iaccRefreshBtn').onclick = refreshAll;
    modal.querySelectorAll('.iacc-tab[data-tab]').forEach(function (t) { t.onclick = function () { state.tab = t.getAttribute('data-tab'); renderBody(); }; });
    modal.onclick = function (e) { if (e.target === modal) modal.classList.remove('open'); };
  }

  window.IA_CONTROL_CENTER = { open: function () { var f = document.getElementById('iaccFab'); if (f) f.click(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
