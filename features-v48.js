/* ابن الأزهر — v48 Features: PDF Resume, 15-min Lecture/Exam Reminders & Maintenance Mode Screen */
(function () {
  if (window.__iaV48Loaded) return;
  window.__iaV48Loaded = true;

  var CLOUD_MAIN_URL = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca55602e727c';
  var PDF_STORE_KEY = '__ia_pdf_bookmarks_v1';
  var REMINDER_SEEN_KEY = '__ia_reminders_seen_v1';
  var DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  /* ── 1. Maintenance Mode Full-Screen Overlay ── */
  function showMaintenanceScreen(msg) {
    var el = document.getElementById('iaMaintenanceScreen');
    if (!el) {
      el = document.createElement('div');
      el.id = 'iaMaintenanceScreen';
      el.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:9998',
        'display:flex', 'align-items:center', 'justify-content:center',
        'padding:24px', 'text-align:center',
        'background:radial-gradient(ellipse 80% 60% at 50% 25%, rgba(217,181,108,0.18), transparent 65%), linear-gradient(160deg,#2A0B14 0%,#4A1523 55%,#1A070D 100%)',
        'font-family:Alexandria,sans-serif', 'color:#FBF4E6'
      ].join(';');
      el.innerHTML = [
        '<div style="max-width:420px;width:100%;background:rgba(255,251,244,0.06);border:1.5px solid rgba(217,181,108,0.45);border-radius:26px;padding:30px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.45);">',
          '<img src="icon-192.png" alt="ابن الأزهر" style="width:76px;height:76px;border-radius:50%;object-fit:cover;margin:0 auto 14px;border:2px solid #D9B56C;box-shadow:0 0 0 8px rgba(217,181,108,0.12);" />',
          '<div style="font-family:Amiri,serif;font-size:28px;font-weight:700;color:#F8E3AA;margin-bottom:8px;">صيانة سريعة للمنصة</div>',
          '<p id="iaMaintMsg" style="font-size:13.5px;line-height:1.85;color:#F3E8DE;margin:0 0 20px;"></p>',
          '<button type="button" id="iaMaintRetry" style="background:linear-gradient(135deg,#C8A25A,#E7C885);color:#240D14;font-weight:800;font-size:13px;border:none;border-radius:14px;padding:11px 24px;cursor:pointer;">تحقق الآن ↻</button>',
        '</div>'
      ].join('');
      document.body.appendChild(el);
      el.querySelector('#iaMaintRetry').addEventListener('click', function () {
        checkMaintenanceAndReminders(true);
      });
    }
    var p = el.querySelector('#iaMaintMsg');
    if (p) p.textContent = msg || 'المنصة في صيانة سريعة لتحسين الخدمة وإضافة محتوى جديد — راجعين خلال دقائق بإذن الله.';
    el.style.display = 'flex';
  }

  function hideMaintenanceScreen() {
    var el = document.getElementById('iaMaintenanceScreen');
    if (el) el.style.display = 'none';
  }

  /* ── 2. PDF Reading Progress & "Continue Where You Left Off" ── */
  function readPdfBookmark() {
    try {
      var obj = JSON.parse(localStorage.getItem(PDF_STORE_KEY) || 'null');
      return (obj && obj.title) ? obj : null;
    } catch (e) { return null; }
  }

  function savePdfBookmark(info) {
    try {
      var prev = readPdfBookmark() || {};
      var next = {
        title: (info.title || prev.title || 'محاضرة PDF').trim().slice(0, 90),
        url: info.url || prev.url || '',
        page: Math.max(1, parseInt(info.page || prev.page || 1, 10) || 1),
        updatedAt: Date.now()
      };
      localStorage.setItem(PDF_STORE_KEY, JSON.stringify(next));
      renderResumeBanner();
    } catch (e) {}
  }

  function renderResumeBanner() {
    var bm = readPdfBookmark();
    var existing = document.getElementById('iaResumePdfBanner');
    if (!bm || !bm.url) {
      if (existing) existing.remove();
      return;
    }
    if (!existing) {
      var anchor = document.getElementById('announcementBanner') || document.querySelector('main');
      if (!anchor || !anchor.parentNode) return;
      existing = document.createElement('div');
      existing.id = 'iaResumePdfBanner';
      existing.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 15px;border-radius:18px;background:linear-gradient(135deg,#FFFDFB,#F6EFE7);border:1px solid #DECBB8;box-shadow:0 4px 14px rgba(91,26,42,.05);margin-bottom:12px;font-family:Alexandria,sans-serif;';
      if (anchor.id === 'announcementBanner') {
        anchor.parentNode.insertBefore(existing, anchor.nextSibling);
      } else {
        anchor.insertBefore(existing, anchor.firstChild);
      }
    }
    existing.innerHTML = [
      '<div style="min-width:0;flex:1;">',
        '<div style="font-size:10.5px;font-weight:700;color:#9B6E2A;margin-bottom:2px;">📖 أكمل من حيث توقفت</div>',
        '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + bm.title.replace(/</g, '&lt;') + ' — صفحة ' + bm.page + '</div>',
      '</div>',
      '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">',
        '<button type="button" id="iaResumePdfOpenBtn" style="background:#5B1A2A;color:#FBF4E6;border:none;border-radius:10px;padding:7px 12px;font-size:11.5px;font-weight:700;cursor:pointer;">متابعة</button>',
        '<button type="button" id="iaResumePdfCloseBtn" title="إخفاء" style="background:transparent;color:#755860;border:1px solid #DECFC2;border-radius:10px;width:28px;height:28px;font-size:13px;cursor:pointer;">×</button>',
      '</div>'
    ].join('');

    existing.querySelector('#iaResumePdfOpenBtn').onclick = function () {
      try {
        window.open(bm.url, '_blank', 'noopener');
      } catch (e) {}
    };
    existing.querySelector('#iaResumePdfCloseBtn').onclick = function () {
      try { localStorage.removeItem(PDF_STORE_KEY); } catch (e) {}
      existing.remove();
    };
  }

  function hookPdfTracking() {
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href],button[data-pdf-url]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || a.getAttribute('data-pdf-url') || '';
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
      if (/\.pdf(\?|$)|drive\.google\.com/i.test(href)) {
        var title = (a.getAttribute('data-title') || a.textContent || 'ملف PDF').trim();
        title = title.replace(/\s+/g, ' ').slice(0, 80);
        savePdfBookmark({ title: title, url: href, page: 1 });
      }
    }, true);

    /* Track page number inputs if present in built-in PDF viewer */
    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (!t || !t.id) return;
      if (/pdf.*page/i.test(t.id) && t.value) {
        var pg = parseInt(t.value, 10);
        if (pg >= 1) savePdfBookmark({ page: pg });
      }
    }, true);
  }

  /* ── 3. Lecture & Exam Reminders (15 min before) ── */
  function readSeenReminders() {
    try { return JSON.parse(localStorage.getItem(REMINDER_SEEN_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }

  function markReminderSeen(key) {
    try {
      var s = readSeenReminders();
      s[key] = Date.now();
      var cutoff = Date.now() - 48 * 3600 * 1000;
      Object.keys(s).forEach(function (k) { if (s[k] < cutoff) delete s[k]; });
      localStorage.setItem(REMINDER_SEEN_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function parseArabicTimeToMinutes(str) {
    if (!str) return null;
    var s = String(str).trim().replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    var m = s.match(/(\d{1,2}):(\d{2})/);
    if (!m) return null;
    var h = parseInt(m[1], 10);
    var min = parseInt(m[2], 10);
    if (/م|مساء|pm/i.test(s) && h < 12) h += 12;
    if (/ص|صباح|am/i.test(s) && h === 12) h = 0;
    return h * 60 + min;
  }

  function fireReminder(title, body, key) {
    var seen = readSeenReminders();
    if (seen[key]) return;
    markReminderSeen(key);

    /* In-app toast banner */
    try {
      var bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:9996;max-width:92vw;width:360px;background:#5B1A2A;color:#FFFBF4;border:1.5px solid #D9B56C;border-radius:16px;padding:12px 15px;box-shadow:0 16px 40px rgba(0,0,0,.28);font-family:Alexandria,sans-serif;';
      bar.innerHTML = '<div style="font-size:12px;font-weight:800;color:#F0D594;">⏰ ' + title + '</div><div style="font-size:11.5px;margin-top:3px;line-height:1.6;">' + body + '</div>';
      document.body.appendChild(bar);
      setTimeout(function () { bar.remove(); }, 7500);
    } catch (e) {}

    /* Browser notification if allowed */
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(title, { body: body, icon: 'icon-192.png' });
      }
    } catch (e) {}
  }

  function evaluateReminders(data) {
    if (!data) return;
    var now = new Date();
    var todayStr = now.toISOString().slice(0, 10);
    var todayName = DAYS_AR[now.getDay()];
    var nowMin = now.getHours() * 60 + now.getMinutes();

    /* Schedule lectures within next 15 minutes */
    if (Array.isArray(data.schedule)) {
      data.schedule.forEach(function (item, idx) {
        if (!item) return;
        var day = String(item.day || '').trim();
        if (day && day.indexOf(todayName) === -1 && todayName.indexOf(day) === -1) return;
        var startMin = parseArabicTimeToMinutes(item.time || item.start || '');
        if (startMin === null) return;
        var diff = startMin - nowMin;
        if (diff > 0 && diff <= 15) {
          var subj = item.subject || item.title || 'محاضرة';
          fireReminder('تنبيه محاضرة بعد ' + diff + ' دقيقة', subj + (item.place ? ' — ' + item.place : ''), 'lec_' + todayStr + '_' + idx);
        }
      });
    }

    /* Exams today or tomorrow */
    if (Array.isArray(data.exams)) {
      var tmrw = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);
      data.exams.forEach(function (ex, idx) {
        if (!ex || !ex.date) return;
        var d = String(ex.date).slice(0, 10);
        if (d === todayStr) {
          fireReminder('امتحان اليوم!', (ex.subject || ex.title || 'امتحان') + (ex.time ? ' الساعة ' + ex.time : ''), 'ex_today_' + todayStr + '_' + idx);
        } else if (d === tmrw) {
          fireReminder('تذكير: امتحان غداً', (ex.subject || ex.title || 'امتحان') + (ex.time ? ' الساعة ' + ex.time : ''), 'ex_tmrw_' + todayStr + '_' + idx);
        }
      });
    }
  }

  function checkMaintenanceAndReminders(forceToast) {
    var cachedData = null;
    try {
      if (window.iaResilience && window.iaResilience.getCached) {
        var c = window.iaResilience.getCached(CLOUD_MAIN_URL);
        if (c && c.body) {
          var parsed = JSON.parse(c.body);
          cachedData = (parsed && parsed.data) ? parsed.data : parsed;
        }
      }
    } catch (e) {}

    if (cachedData) {
      if (cachedData.maintenance && cachedData.maintenance.enabled) {
        showMaintenanceScreen(cachedData.maintenance.message);
      } else {
        hideMaintenanceScreen();
      }
      evaluateReminders(cachedData);
    }

    if (document.hidden && !forceToast) return;

    fetch(CLOUD_MAIN_URL + '?t=' + Date.now()).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (json) {
      if (!json) return;
      var d = json.data || json;
      if (d.maintenance && d.maintenance.enabled) {
        showMaintenanceScreen(d.maintenance.message);
      } else {
        hideMaintenanceScreen();
      }
      evaluateReminders(d);
    }).catch(function () {});
  }

  function init() {
    hookPdfTracking();
    renderResumeBanner();
    setTimeout(function () { checkMaintenanceAndReminders(false); }, 1800);
    setInterval(function () { checkMaintenanceAndReminders(false); }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
