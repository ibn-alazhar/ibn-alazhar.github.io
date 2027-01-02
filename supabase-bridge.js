/* ابن الأزهر — Supabase Cloud Bridge + KV Helpers + Audit + Direct PDF Upload (v80) */
(function () {
  'use strict';

  var SB_URL = 'https://yvevhugdaarzgfrshhue.supabase.co';
  var SB_KEY = 'sb_publishable_SYQFWFmrBffOGsOYQgv2HA_HePL-YU3';
  var SB_BUCKET = 'pdfs';

  var MAIN_LEGACY_ID = 'ff808181a2289a8e01a2ca55602e727c';
  var STUDENTS_LEGACY_ID = 'ff808181a2289a8e01a2ca5b037972a0';

  window.IA_SUPABASE = {
    url: SB_URL,
    key: SB_KEY,
    bucket: SB_BUCKET,
    version: 'v80'
  };

  var origFetch = window.fetch.bind(window);
  var sbReady = true;

  function sbHeaders(extra) {
    var h = {
      'apikey': SB_KEY,
      'Authorization': 'Bearer ' + SB_KEY
    };
    if (extra) {
      Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    }
    return h;
  }

  /* ===== v80 Clean KV Helpers (Supabase public.platform_kv) ===== */
  window.__iaKvGet = async function (key, fallback) {
    if (!key) return fallback;
    try {
      var r = await origFetch(
        SB_URL + '/rest/v1/platform_kv?key=eq.' + encodeURIComponent(key) + '&select=key,value,updated_at',
        { method: 'GET', headers: sbHeaders(), cache: 'no-store' }
      );
      if (!r.ok) return fallback;
      var rows = await r.json();
      if (Array.isArray(rows) && rows.length > 0 && rows[0] && rows[0].value !== undefined) {
        return rows[0].value;
      }
      return fallback;
    } catch (e) {
      return fallback;
    }
  };

  window.__iaKvSet = async function (key, value) {
    if (!key) throw new Error('مفتاح الحفظ غير صالح');
    var r = await origFetch(
      SB_URL + '/rest/v1/platform_kv?on_conflict=key',
      {
        method: 'POST',
        headers: sbHeaders({
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates,return=representation'
        }),
        body: JSON.stringify([{
          key: key,
          value: value,
          updated_at: new Date().toISOString()
        }])
      }
    );
    if (!r.ok) {
      var errTxt = await r.text().catch(function () { return ''; });
      throw new Error('تعذّر الحفظ في Supabase (' + r.status + '): ' + errTxt.slice(0, 120));
    }
    return await r.json();
  };

  window.__iaKvList = async function () {
    var r = await origFetch(
      SB_URL + '/rest/v1/platform_kv?select=key,updated_at&order=updated_at.desc',
      { method: 'GET', headers: sbHeaders(), cache: 'no-store' }
    );
    if (!r.ok) throw new Error('تعذّر قراءة قائمة الجداول (' + r.status + ')');
    return await r.json();
  };

  window.__iaConnectionStatus = async function () {
    var t0 = Date.now();
    try {
      var r = await origFetch(
        SB_URL + '/rest/v1/platform_kv?select=key&limit=1',
        { method: 'GET', headers: sbHeaders(), cache: 'no-store' }
      );
      return { ok: r.ok, status: r.status, latencyMs: Date.now() - t0 };
    } catch (e) {
      return { ok: false, status: 0, latencyMs: Date.now() - t0, error: String(e && e.message || e) };
    }
  };

  window.__iaAuditLog = async function (action, detail, level) {
    try {
      var entry = {
        ts: new Date().toISOString(),
        action: String(action || 'action').slice(0, 80),
        detail: String(detail || '').slice(0, 300),
        level: level || 'info'
      };
      var logs = await window.__iaKvGet('audit_log', []);
      if (!Array.isArray(logs)) logs = [];
      logs.unshift(entry);
      if (logs.length > 200) logs = logs.slice(0, 200);
      await window.__iaKvSet('audit_log', logs);
      return entry;
    } catch (e) {
      return null;
    }
  };

  /* Direct PDF Upload to Supabase Storage bucket `pdfs` */
  window.__iaUploadPdfToSupabase = async function (file, onProgress) {
    if (!file) throw new Error('لم يتم اختيار ملف');
    var cleanName = String(file.name || 'book.pdf')
      .replace(/\s+/g, '_')
      .replace(/[^\w\-.]/g, '');
    if (!cleanName.toLowerCase().endsWith('.pdf')) cleanName += '.pdf';
    var objectPath = Date.now() + '_' + cleanName;
    if (typeof onProgress === 'function') onProgress('جاري رفع الملف إلى Supabase...');
    var upUrl = SB_URL + '/storage/v1/object/' + SB_BUCKET + '/' + encodeURIComponent(objectPath);
    var res = await origFetch(upUrl, {
      method: 'POST',
      headers: sbHeaders({ 'Content-Type': file.type || 'application/pdf', 'x-upsert': 'true' }),
      body: file
    });
    if (!res.ok) {
      var errTxt = await res.text().catch(function () { return ''; });
      throw new Error('تعذّر الرفع (' + res.status + '): ' + errTxt.slice(0, 120));
    }
    var pubUrl = SB_URL + '/storage/v1/object/public/' + SB_BUCKET + '/' + encodeURIComponent(objectPath);
    if (window.__iaAuditLog) window.__iaAuditLog('pdf_upload', cleanName, 'info');
    return pubUrl;
  };

  /* Transparent fetch bridge: routes legacy restful-api.dev calls to Supabase `platform_kv` with safe fallback */
  function mapLegacyKey(urlStr) {
    if (urlStr.indexOf(MAIN_LEGACY_ID) !== -1) return { key: 'main', name: 'ibn_alazhar_main' };
    if (urlStr.indexOf(STUDENTS_LEGACY_ID) !== -1) return { key: 'students', name: 'ibn_alazhar_students' };
    return null;
  }

  function makeJsonResponse(obj, status) {
    return new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  window.fetch = async function (input, init) {
    var urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    var target = urlStr.indexOf('api.restful-api.dev/objects/') !== -1 ? mapLegacyKey(urlStr) : null;

    if (!target || !sbReady) {
      return origFetch(input, init);
    }

    var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();

    try {
      if (method === 'GET') {
        var r = await origFetch(
          SB_URL + '/rest/v1/platform_kv?key=eq.' + encodeURIComponent(target.key) + '&select=key,value',
          { method: 'GET', headers: sbHeaders(), cache: 'no-store' }
        );
        if (r.status === 404) {
          sbReady = false;
          return origFetch(input, init);
        }
        if (!r.ok) return origFetch(input, init);
        var rows = await r.json();
        if (Array.isArray(rows) && rows.length > 0 && rows[0] && rows[0].value) {
          return makeJsonResponse({ id: target.key, name: target.name, data: rows[0].value }, 200);
        }
        return origFetch(input, init);
      }

      if (method === 'PUT' || method === 'POST') {
        var rawBody = init && init.body ? init.body : '{}';
        var parsed = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
        var dataPayload = (parsed && parsed.data !== undefined) ? parsed.data : parsed;
        var wr = await origFetch(
          SB_URL + '/rest/v1/platform_kv?on_conflict=key',
          {
            method: 'POST',
            headers: sbHeaders({
              'Content-Type': 'application/json',
              'Prefer': 'resolution=merge-duplicates,return=representation'
            }),
            body: JSON.stringify([{
              key: target.key,
              value: dataPayload,
              updated_at: new Date().toISOString()
            }])
          }
        );
        if (wr.status === 404) {
          sbReady = false;
          return origFetch(input, init);
        }
        if (!wr.ok) return origFetch(input, init);
        return makeJsonResponse({ id: target.key, name: target.name, data: dataPayload }, 200);
      }
    } catch (e) {
      return origFetch(input, init);
    }

    return origFetch(input, init);
  };
})();
