/* ابن الأزهر — Super Admin Control Center (v80)
 * Live Supabase-connected command hub: Overview, Dynamic Sections, Plugins, Security/Audit & Backup/Restore.
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var state = {
    tab: 'overview',
    loading: false,
    conn: null,
    kvList: [],
    mainData: null,
    studentsData: null,
    plugins: [],
    sections: [],
    audit: [],
    msg: '',
    msgType: 'info'
  };

  var RLS_SQL = [
    '-- مراجعة أمان Supabase (RLS) لمنصة ابن الأزهر v80',
    '-- نفّذه في SQL Editor فقط بعد إنشاء حساب Auth للمالك:',
    'ALTER TABLE public.platform_kv ENABLE ROW LEVEL SECURITY;',
    '-- القراءة العامة للمحتوى العام فقط (مع إبقاء الكتب/الإعدادات متاحة للطلاب):',
    'CREATE POLICY "read_public_kv" ON public.platform_kv',
    '  FOR SELECT USING (key IN (\'main\', \'sections_config\', \'plugins_registry\'));',
    '-- ملاحظة: بعد تفعيل Auth، اربط الكتابة بدور المالك (auth.jwt() ->> \'role\' = \'admin\').'
  ].join('\n');

  function notify(txt, type) {
    state.msg = txt;
    state.msgType = type || 'info';
    renderBody();
  }

  async function refreshAll() {
    state.loading = true;
    renderBody();
    try {
      var res = await Promise.all([
        window.__iaConnectionStatus ? window.__iaConnectionStatus() : Promise.resolve({ ok: false, latencyMs: 0 }),
        window.__iaKvList ? window.__iaKvList().catch(function () { return []; }) : Promise.resolve([]),
        window.__iaKvGet ? window.__iaKvGet('main', {}) : Promise.resolve({}),
        window.__iaKvGet ? window.__iaKvGet('students', {}) : Promise.resolve({}),
        window.IA_PLUGINS ? window.IA_PLUGINS.loadAll() : Promise.resolve([]),
        window.IA_PLUGINS ? window.IA_PLUGINS.loadSections() : Promise.resolve([]),
        window.__iaKvGet ? window.__iaKvGet('audit_log', []) : Promise.resolve([])
      ]);
      state.conn = res[0];
      state.kvList = Array.isArray(res[1]) ? res[1] : [];
      state.mainData = res[2] || {};
      state.studentsData = res[3] || {};
      state.plugins = Array.isArray(res[4]) ? res[4] : [];
      state.sections = Array.isArray(res[5]) ? res[5] : [];
      state.audit = Array.isArray(res[6]) ? res[6] : [];
      state.msg = '';
    } catch (e) {
      state.msg = 'تعذّر تحميل بعض البيانات: ' + (e && e.message || e);
      state.msgType = 'err';
    }
    state.loading = false;
    renderBody();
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

  function renderOverview() {
    var ok = state.conn && state.conn.ok;
    var latency = state.conn ? state.conn.latencyMs + 'ms' : '—';
    var lectures = countItems(state.mainData, ['lectures', 'items', 'content']);
    var books = countItems(state.mainData, ['collegeBooks', 'books', 'paidBooks']);
    var quizzes = countItems(state.mainData, ['quiz', 'questions', 'quizzes']);
    var students = countItems(state.studentsData, ['students', 'users', 'accounts']);
    var activePlugins = state.plugins.filter(function (p) { return p.enabled !== false; }).length;
    var activeSections = state.sections.filter(function (s) { return s.enabled !== false; }).length;

    return '' +
      '<div class="iacc-status-bar ' + (ok ? 'ok' : 'err') + '">' +
        '<span>' + (ok ? '● Supabase متصل' : '● تعذّر الاتصال') + '</span>' +
        '<span>السرعة: ' + esc(latency) + ' · الإصدار v80</span>' +
      '</div>' +
      '<div class="iacc-kpi-grid">' +
        kpiCard('المحاضرات والمحتوى', lectures, 'main') +
        kpiCard('الكتب والمذكرات', books, 'pdfs') +
        kpiCard('أسئلة الاختبارات', quizzes, 'quiz') +
        kpiCard('الطلاب المسجلون', students, 'students') +
        kpiCard('الإضافات المفعّلة', activePlugins + ' / ' + state.plugins.length, 'plugins') +
        kpiCard('الأقسام المضافة', activeSections + ' / ' + state.sections.length, 'sections') +
      '</div>' +
      '<div class="iacc-card">' +
        '<div class="iacc-card-h">حالة جداول Supabase (platform_kv)</div>' +
        (state.kvList.length ? state.kvList.map(function (r) {
          return '<div class="iacc-row"><code>' + esc(r.key) + '</code><span class="iacc-muted">' + esc((r.updated_at || '').slice(0, 19).replace('T', ' ')) + '</span></div>';
        }).join('') : '<div class="iacc-muted">لا توجد مفاتيح محمّلة حالياً.</div>') +
      '</div>';
  }

  function kpiCard(label, val, tag) {
    return '<div class="iacc-kpi">' +
      '<div class="iacc-kpi-val">' + esc(val) + '</div>' +
      '<div class="iacc-kpi-lbl">' + esc(label) + '</div>' +
      '<div class="iacc-kpi-tag">' + esc(tag) + '</div>' +
    '</div>';
  }

  function renderSections() {
    var rows = state.sections.slice().sort(function (a, b) { return Number(a.order || 99) - Number(b.order || 99); });
    return '' +
      '<div class="iacc-card">' +
        '<div class="iacc-card-h">إضافة قسم جديد يظهر في رئيسية الطلاب</div>' +
        '<div class="iacc-form">' +
          '<input id="iaccSecTitle" class="iacc-inp" placeholder="اسم القسم (مثال: بنك الامتحانات)" />' +
          '<input id="iaccSecSub" class="iacc-inp" placeholder="وصف مختصر (اختياري)" />' +
          '<div class="iacc-row-2">' +
            '<input id="iaccSecIcon" class="iacc-inp" placeholder="أيقونة / إيموجي" value="📚" />' +
            '<input id="iaccSecUrl" class="iacc-inp" placeholder="رابط (https://... أو اتركه فارغاً)" />' +
          '</div>' +
          '<button class="iacc-btn-primary" id="iaccAddSecBtn">+ حفظ القسم في Supabase</button>' +
        '</div>' +
      '</div>' +
      '<div class="iacc-card">' +
        '<div class="iacc-card-h">الأقسام الحالية (' + rows.length + ')</div>' +
        (rows.length ? rows.map(function (s, idx) {
          return '<div class="iacc-item">' +
            '<div>' +
              '<div class="iacc-item-t">' + esc(s.icon || '✦') + ' ' + esc(s.title) +
                ' <span class="iacc-pill ' + (s.enabled !== false ? 'on' : 'off') + '">' + (s.enabled !== false ? 'ظاهر' : 'مخفي') + '</span>' +
              '</div>' +
              (s.subtitle ? '<div class="iacc-muted">' + esc(s.subtitle) + '</div>' : '') +
              (s.url ? '<div class="iacc-url">' + esc(s.url) + '</div>' : '') +
            '</div>' +
            '<div class="iacc-actions">' +
              '<button class="iacc-mini" data-sec-act="up" data-idx="' + idx + '">↑</button>' +
              '<button class="iacc-mini" data-sec-act="down" data-idx="' + idx + '">↓</button>' +
              '<button class="iacc-mini" data-sec-act="toggle" data-idx="' + idx + '">' + (s.enabled !== false ? 'إخفاء' : 'إظهار') + '</button>' +
              '<button class="iacc-mini danger" data-sec-act="del" data-idx="' + idx + '">حذف</button>' +
            '</div>' +
          '</div>';
        }).join('') : '<div class="iacc-muted">لم تتم إضافة أقسام مخصصة بعد. الأقسام الأساسية الـ 4 في المنصة شغّالة بالكامل.</div>') +
      '</div>';
  }

  function renderPlugins() {
    return '' +
      '<div class="iacc-note">نظام الإضافات الآمن (v80): يتم إدارة الإضافات المعتمدة فقط — ممنوع تنفيذ أي كود JavaScript غير موثوق من لوحة الإدارة.</div>' +
      state.plugins.map(function (p) {
        var compat = window.IA_PLUGINS && window.IA_PLUGINS.isCompatible(p);
        var on = p.enabled !== false;
        return '<div class="iacc-card">' +
          '<div class="iacc-item" style="border:none;padding:0;">' +
            '<div>' +
              '<div class="iacc-item-t">' + esc(p.name) + ' <span class="iacc-muted">v' + esc(p.version) + '</span></div>' +
              '<div class="iacc-muted">' + esc(p.description) + '</div>' +
              '<div class="iacc-tags">' +
                '<span class="iacc-pill ' + (compat ? 'on' : 'off') + '">' + (compat ? 'متوافقة' : 'غير متوافقة') + '</span>' +
                '<span class="iacc-pill">المكان: ' + esc(p.mount) + '</span>' +
                '<span class="iacc-pill">الأخطاء: ' + esc(p.errorCount || 0) + '</span>' +
              '</div>' +
              '<div class="iacc-muted" style="margin-top:4px;">الصلاحيات: ' + esc((p.permissions || []).join(' · ')) + '</div>' +
              (p.lastError ? '<div class="iacc-err-txt">آخر خطأ: ' + esc(p.lastError) + '</div>' : '') +
            '</div>' +
            '<div class="iacc-actions" style="flex-direction:column;">' +
              '<button class="iacc-mini ' + (on ? '' : 'ok') + '" data-plug-act="toggle" data-id="' + esc(p.id) + '">' + (on ? 'إيقاف' : 'تشغيل') + '</button>' +
              '<button class="iacc-mini" data-plug-act="reset" data-id="' + esc(p.id) + '">إعادة ضبط</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');
  }

  function renderSecurity() {
    return '' +
      '<div class="iacc-card">' +
        '<div class="iacc-card-h">حماية RLS في Supabase (مقترح للمراجعة)</div>' +
        '<div class="iacc-muted" style="margin-bottom:8px;">انسخ هذا الكود لمراجعته في Supabase SQL Editor عند تفعيل Auth للمالك:</div>' +
        '<textarea class="iacc-code" readonly id="iaccRlsBox">' + esc(RLS_SQL) + '</textarea>' +
        '<button class="iacc-btn-primary" id="iaccCopyRlsBtn" style="margin-top:8px;">نسخ كود RLS</button>' +
      '</div>' +
      '<div class="iacc-card">' +
        '<div class="iacc-card-h">سجل العمليات الإدارية (' + state.audit.length + ')</div>' +
        (state.audit.length ? state.audit.slice(0, 40).map(function (a) {
          return '<div class="iacc-row">' +
            '<div><strong>' + esc(a.action) + '</strong> <span class="iacc-muted">' + esc(a.detail) + '</span></div>' +
            '<span class="iacc-muted">' + esc((a.ts || '').slice(0, 19).replace('T', ' ')) + '</span>' +
          '</div>';
        }).join('') : '<div class="iacc-muted">لا توجد عمليات مسجلة بعد. أي تعديل من مركز التحكم سيُسجَّل تلقائياً.</div>') +
      '</div>';
  }

  function renderBackup() {
    return '' +
      '<div class="iacc-card">' +
        '<div class="iacc-card-h">تصدير نسخة احتياطية كاملة (JSON)</div>' +
        '<div class="iacc-muted" style="margin-bottom:10px;">تحتوي النسخة على جميع مفاتيح platform_kv: main, students, sections_config, plugins_registry, audit_log.</div>' +
        '<button class="iacc-btn-primary" id="iaccExportBtn">تحميل النسخة الاحتياطية الآن</button>' +
      '</div>' +
      '<div class="iacc-card">' +
        '<div class="iacc-card-h">استعادة نسخة احتياطية (بحذر)</div>' +
        '<div class="iacc-muted" style="margin-bottom:10px;">اختر ملف JSON مصدَّر من المنصة لفحصه قبل الاستعادة.</div>' +
        '<input type="file" id="iaccImportFile" accept="application/json,.json" class="iacc-inp" />' +
        '<button class="iacc-btn-primary" id="iaccImportBtn" style="margin-top:8px;">فحص واستعادة الملف</button>' +
      '</div>';
  }

  function bindBodyEvents(body) {
    var addSecBtn = body.querySelector('#iaccAddSecBtn');
    if (addSecBtn) {
      addSecBtn.onclick = async function () {
        var title = (body.querySelector('#iaccSecTitle').value || '').trim();
        var sub = (body.querySelector('#iaccSecSub').value || '').trim();
        var icon = (body.querySelector('#iaccSecIcon').value || '✦').trim();
        var url = (body.querySelector('#iaccSecUrl').value || '').trim();
        if (!title) return notify('اكتب اسم القسم أولاً.', 'err');
        try {
          state.sections.push({
            id: 'sec_' + Date.now(),
            title: title,
            subtitle: sub,
            icon: icon,
            url: url,
            enabled: true,
            order: state.sections.length + 1
          });
          state.sections = await window.IA_PLUGINS.saveSections(state.sections);
          notify('تم حفظ القسم الجديد في Supabase ✅', 'ok');
        } catch (e) {
          notify('فشل الحفظ: ' + (e.message || e), 'err');
        }
      };
    }

    body.querySelectorAll('[data-sec-act]').forEach(function (btn) {
      btn.onclick = async function () {
        var act = btn.getAttribute('data-sec-act');
        var sorted = state.sections.slice().sort(function (a, b) { return Number(a.order || 99) - Number(b.order || 99); });
        var idx = Number(btn.getAttribute('data-idx'));
        var item = sorted[idx];
        if (!item) return;
        if (act === 'toggle') item.enabled = item.enabled === false;
        if (act === 'del') {
          if (!confirm('حذف قسم «' + item.title + '»؟')) return;
          sorted.splice(idx, 1);
        }
        if (act === 'up' && idx > 0) {
          var tmp = sorted[idx - 1]; sorted[idx - 1] = sorted[idx]; sorted[idx] = tmp;
        }
        if (act === 'down' && idx < sorted.length - 1) {
          var tmp2 = sorted[idx + 1]; sorted[idx + 1] = sorted[idx]; sorted[idx] = tmp2;
        }
        sorted.forEach(function (s, i) { s.order = i + 1; });
        try {
          state.sections = await window.IA_PLUGINS.saveSections(sorted);
          notify('تم تحديث ترتيب/حالة الأقسام ✅', 'ok');
        } catch (e) {
          notify('خطأ: ' + (e.message || e), 'err');
        }
      };
    });

    body.querySelectorAll('[data-plug-act]').forEach(function (btn) {
      btn.onclick = async function () {
        var act = btn.getAttribute('data-plug-act');
        var id = btn.getAttribute('data-id');
        var hit = state.plugins.find(function (p) { return p.id === id; });
        if (!hit) return;
        if (act === 'toggle') hit.enabled = hit.enabled === false;
        if (act === 'reset') {
          hit.errorCount = 0;
          hit.lastError = '';
          hit.rolledBackTo = hit.previousVersion || hit.version;
          hit.enabled = true;
        }
        try {
          state.plugins = await window.IA_PLUGINS.saveAll(state.plugins);
          notify('تم تحديث حالة الإضافة «' + hit.name + '» ✅', 'ok');
        } catch (e) {
          notify('فشل التحديث: ' + (e.message || e), 'err');
        }
      };
    });

    var copyRls = body.querySelector('#iaccCopyRlsBtn');
    if (copyRls) {
      copyRls.onclick = function () {
        navigator.clipboard && navigator.clipboard.writeText(RLS_SQL);
        notify('تم نسخ كود RLS ✅', 'ok');
      };
    }

    var expBtn = body.querySelector('#iaccExportBtn');
    if (expBtn) {
      expBtn.onclick = async function () {
        try {
          var keys = ['main', 'students', 'sections_config', 'plugins_registry', 'audit_log'];
          var dump = { exportedAt: new Date().toISOString(), version: 'v80', data: {} };
          for (var i = 0; i < keys.length; i++) {
            dump.data[keys[i]] = await window.__iaKvGet(keys[i], null);
          }
          var blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'ibn-alazhar-backup-v80-' + new Date().toISOString().slice(0, 10) + '.json';
          a.click();
          if (window.__iaAuditLog) window.__iaAuditLog('backup_export', 'تصدير نسخة احتياطية كاملة', 'info');
          notify('تم تحميل النسخة الاحتياطية الكاملة ✅', 'ok');
        } catch (e) {
          notify('فشل التصدير: ' + (e.message || e), 'err');
        }
      };
    }

    var impBtn = body.querySelector('#iaccImportBtn');
    if (impBtn) {
      impBtn.onclick = async function () {
        var inp = body.querySelector('#iaccImportFile');
        var file = inp && inp.files && inp.files[0];
        if (!file) return notify('اختر ملف النسخة الاحتياطية أولاً.', 'err');
        try {
          var parsed = JSON.parse(await file.text());
          var data = parsed && parsed.data;
          if (!data || typeof data !== 'object') return notify('تنسيق الملف غير صالح.', 'err');
          var keys = Object.keys(data).filter(function (k) { return data[k] !== null && data[k] !== undefined; });
          if (!confirm('سيتم استعادة المفاتيح التالية في Supabase:\n' + keys.join(', ') + '\nهل أنت متأكد؟')) return;
          for (var i = 0; i < keys.length; i++) {
            await window.__iaKvSet(keys[i], data[keys[i]]);
          }
          if (window.__iaAuditLog) window.__iaAuditLog('backup_restore', keys.join(', '), 'warn');
          await refreshAll();
          notify('تمت الاستعادة بنجاح ✅', 'ok');
        } catch (e) {
          notify('فشل الاستعادة: ' + (e.message || e), 'err');
        }
      };
    }
  }

  function renderBody() {
    var body = document.getElementById('iaccBody');
    if (!body) return;
    document.querySelectorAll('.iacc-tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-tab') === state.tab);
    });
    if (state.loading) {
      body.innerHTML = '<div class="iacc-loading">جاري الاتصال بـ Supabase وتحديث البيانات...</div>';
      return;
    }
    var msgHtml = state.msg ? '<div class="iacc-msg ' + esc(state.msgType) + '">' + esc(state.msg) + '</div>' : '';
    var content = '';
    if (state.tab === 'overview') content = renderOverview();
    else if (state.tab === 'sections') content = renderSections();
    else if (state.tab === 'plugins') content = renderPlugins();
    else if (state.tab === 'security') content = renderSecurity();
    else if (state.tab === 'backup') content = renderBackup();
    body.innerHTML = msgHtml + content;
    bindBodyEvents(body);
  }

  function injectStyles() {
    if (document.getElementById('iaccStylesV80')) return;
    var st = document.createElement('style');
    st.id = 'iaccStylesV80';
    st.textContent =
      '#iaccFab{position:fixed;bottom:18px;left:18px;z-index:9990;background:linear-gradient(135deg,#5B1A2A,#3D0F1C);color:#F3DC93;border:1px solid rgba(212,175,55,0.55);border-radius:999px;padding:10px 16px;font-weight:800;font-size:13px;box-shadow:0 10px 26px rgba(0,0,0,.38);cursor:pointer;display:flex;align-items:center;gap:6px;font-family:inherit;}' +
      '#iaccModal{position:fixed;inset:0;z-index:9999;background:rgba(10,8,10,.78);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:12px;direction:rtl;font-family:inherit;}' +
      '#iaccModal.open{display:flex;}' +
      '.iacc-shell{width:100%;max-width:760px;max-height:92vh;background:#110D10;color:#F5EFE6;border:1px solid rgba(212,175,55,.28);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6);}' +
      '.iacc-head{background:linear-gradient(135deg,#4A1422,#240A11);padding:14px 16px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(212,175,55,.22);}' +
      '.iacc-title{font-weight:800;font-size:15.5px;color:#F3DC93;}' +
      '.iacc-sub{font-size:11px;opacity:.78;}' +
      '.iacc-close{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:6px 11px;cursor:pointer;font-weight:700;}' +
      '.iacc-tabs{display:flex;gap:6px;padding:10px 12px;overflow-x:auto;border-bottom:1px solid rgba(255,255,255,.08);background:#161114;}' +
      '.iacc-tab{white-space:nowrap;background:rgba(255,255,255,.05);color:#ddd;border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:7px 13px;font-size:12px;font-weight:700;cursor:pointer;}' +
      '.iacc-tab.active{background:#5B1A2A;color:#F3DC93;border-color:rgba(212,175,55,.55);}' +
      '#iaccBody{padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;}' +
      '.iacc-status-bar{display:flex;justify-content:space-between;padding:9px 12px;border-radius:12px;font-size:12px;font-weight:700;}' +
      '.iacc-status-bar.ok{background:rgba(16,185,129,.14);color:#6EE7B7;border:1px solid rgba(16,185,129,.3);}' +
      '.iacc-status-bar.err{background:rgba(239,68,68,.15);color:#FCA5A5;border:1px solid rgba(239,68,68,.3);}' +
      '.iacc-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;}' +
      '.iacc-kpi{background:#181316;border:1px solid rgba(255,255,255,.08);border-top:2px solid #D4AF37;border-radius:14px;padding:12px;}' +
      '.iacc-kpi-val{font-size:20px;font-weight:900;color:#F3DC93;}' +
      '.iacc-kpi-lbl{font-size:11.5px;opacity:.85;margin-top:2px;}' +
      '.iacc-kpi-tag{font-size:10px;opacity:.5;margin-top:2px;}' +
      '.iacc-card{background:#181316;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px;}' +
      '.iacc-card-h{font-size:13px;font-weight:800;color:#F3DC93;margin-bottom:8px;}' +
      '.iacc-row{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:12px;}' +
      '.iacc-row:last-child{border-bottom:none;}' +
      '.iacc-item{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07);}' +
      '.iacc-item:last-child{border-bottom:none;}' +
      '.iacc-item-t{font-size:13px;font-weight:800;}' +
      '.iacc-muted{font-size:11.5px;opacity:.72;}' +
      '.iacc-url{font-size:10.5px;color:#93C5FD;word-break:break-all;}' +
      '.iacc-err-txt{font-size:11px;color:#FCA5A5;margin-top:3px;}' +
      '.iacc-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;}' +
      '.iacc-pill{font-size:10px;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.08);}' +
      '.iacc-pill.on{background:rgba(16,185,129,.2);color:#6EE7B7;}' +
      '.iacc-pill.off{background:rgba(239,68,68,.2);color:#FCA5A5;}' +
      '.iacc-actions{display:flex;gap:5px;align-items:flex-start;flex-wrap:wrap;}' +
      '.iacc-mini{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:5px 9px;font-size:11.5px;font-weight:700;cursor:pointer;}' +
      '.iacc-mini.danger{background:rgba(239,68,68,.18);color:#FCA5A5;border-color:rgba(239,68,68,.35);}' +
      '.iacc-mini.ok{background:rgba(16,185,129,.2);color:#6EE7B7;border-color:rgba(16,185,129,.35);}' +
      '.iacc-form{display:flex;flex-direction:column;gap:8px;}' +
      '.iacc-row-2{display:grid;grid-template-columns:1fr 2fr;gap:8px;}' +
      '.iacc-inp{width:100%;box-sizing:border-box;background:#0F0B0E;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:9px 11px;font-size:13px;font-family:inherit;}' +
      '.iacc-btn-primary{background:linear-gradient(135deg,#5B1A2A,#7C243A);color:#F3DC93;border:1px solid rgba(212,175,55,.45);border-radius:10px;padding:10px 14px;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit;}' +
      '.iacc-code{width:100%;box-sizing:border-box;min-height:118px;background:#0A080A;color:#A7F3D0;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:9px;font-size:11px;direction:ltr;font-family:monospace;}' +
      '.iacc-note{background:rgba(212,175,55,.12);border:1px solid rgba(212,175,55,.35);color:#F3DC93;border-radius:12px;padding:9px 12px;font-size:12px;line-height:1.5;}' +
      '.iacc-msg{padding:9px 12px;border-radius:10px;font-size:12px;font-weight:700;}' +
      '.iacc-msg.ok{background:rgba(16,185,129,.18);color:#6EE7B7;}' +
      '.iacc-msg.err{background:rgba(239,68,68,.18);color:#FCA5A5;}' +
      '.iacc-loading{text-align:center;padding:28px;opacity:.75;font-size:13px;}';
    document.head.appendChild(st);
  }

  function mount() {
    if (document.getElementById('iaccFab')) return;
    injectStyles();

    var fab = document.createElement('button');
    fab.id = 'iaccFab';
    fab.type = 'button';
    fab.innerHTML = '<span>⚙</span><span>مركز التحكم v80</span>';
    document.body.appendChild(fab);

    var modal = document.createElement('div');
    modal.id = 'iaccModal';
    modal.innerHTML =
      '<div class="iacc-shell">' +
        '<div class="iacc-head">' +
          '<div>' +
            '<div class="iacc-title">مركز التحكم المتقدم — Super Admin v80</div>' +
            '<div class="iacc-sub">متصل مباشرة بـ Supabase platform_kv · سجل أمان مفعّل</div>' +
          '</div>' +
          '<button class="iacc-close" id="iaccCloseBtn">إغلاق</button>' +
        '</div>' +
        '<div class="iacc-tabs">' +
          '<button class="iacc-tab active" data-tab="overview">إحصائيات</button>' +
          '<button class="iacc-tab" data-tab="sections">الأقسام</button>' +
          '<button class="iacc-tab" data-tab="plugins">الإضافات</button>' +
          '<button class="iacc-tab" data-tab="security">الأمان والسجل</button>' +
          '<button class="iacc-tab" data-tab="backup">النسخ الاحتياطي</button>' +
          '<button class="iacc-tab" id="iaccRefreshBtn">تحديث ↻</button>' +
        '</div>' +
        '<div id="iaccBody"></div>' +
      '</div>';
    document.body.appendChild(modal);

    fab.onclick = function () {
      modal.classList.add('open');
      refreshAll();
    };
    modal.querySelector('#iaccCloseBtn').onclick = function () {
      modal.classList.remove('open');
    };
    modal.querySelector('#iaccRefreshBtn').onclick = function () {
      refreshAll();
    };
    modal.querySelectorAll('.iacc-tab[data-tab]').forEach(function (t) {
      t.onclick = function () {
        state.tab = t.getAttribute('data-tab');
        renderBody();
      };
    });
    modal.onclick = function (e) {
      if (e.target === modal) modal.classList.remove('open');
    };
  }

  window.IA_CONTROL_CENTER = { open: function () { var f = document.getElementById('iaccFab'); if (f) f.click(); } };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
