/* ابن الأزهر — Strict In-Platform Student Focus Lock Mode (v66) */
(function () {
  'use strict';

  var LOCK_KEY = 'ia_focus_lock_until_v1';
  var timerId = null;

  function injectStyles() {
    if (document.getElementById('iaFocusLockStyle')) return;
    var st = document.createElement('style');
    st.id = 'iaFocusLockStyle';
    st.textContent = [
      'html.ia-focus-locked #toast, html.ia-focus-locked .ia-reminder-banner, html.ia-focus-locked #notifModal { display: none !important; opacity: 0 !important; pointer-events: none !important; }',
      'html.ia-focus-locked, html.ia-focus-locked body { overflow: hidden !important; touch-action: none !important; }',
      '#iaFocusLockScreen { position: fixed; inset: 0; z-index: 99999; display: none; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center; background: radial-gradient(ellipse at 50% 20%, rgba(217,181,108,0.18) 0%, transparent 55%), linear-gradient(160deg, #1E070E 0%, #4A1523 55%, #16050B 100%); color: #FAF3EC; }',
      '#iaFocusLockScreen.open { display: flex; }',
      '.ia-fl-ring { width: 210px; height: 210px; border-radius: 999px; border: 3px solid rgba(217,181,108,0.45); background: rgba(255,255,255,0.05); box-shadow: 0 0 60px rgba(217,181,108,0.14) inset, 0 20px 50px rgba(0,0,0,0.4); display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 20px 0; }',
      '.ia-fl-time { font-size: 48px; font-weight: 900; letter-spacing: 0.06em; color: #F5DA9A; font-variant-numeric: tabular-nums; direction: ltr; }',
      '.ia-fl-pill { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 999px; background: rgba(217,181,108,0.16); border: 1px solid rgba(217,181,108,0.4); font-size: 11.5px; font-weight: 800; color: #F3D999; }',
      '.ia-fl-btn-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }',
      '.ia-fl-min-btn { padding: 8px 4px; border-radius: 10px; border: 1px solid rgba(200,162,90,0.4); background: #FFFDFB; color: #5B1A2A; font-size: 12px; font-weight: 800; cursor: pointer; }',
      '.ia-fl-min-btn.active { background: #5B1A2A; color: #FAF6F1; border-color: #5B1A2A; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function formatTime(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return h > 0 ? (pad(h) + ':' + pad(m) + ':' + pad(s)) : (pad(m) + ':' + pad(s));
  }

  function playDoneTone() {
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  }

  function trapBack() {
    try {
      history.pushState({ iaFocusLock: true }, '', location.href);
    } catch (e) {}
  }

  function onPopState() {
    if (window.__iaFocusActive) {
      trapBack();
    }
  }

  function onBeforeUnload(e) {
    if (window.__iaFocusActive) {
      e.preventDefault();
      e.returnValue = 'جلسة التركيز نشطة — لا يمكنك الخروج قبل انتهاء الوقت.';
      return e.returnValue;
    }
  }

  function ensureLockScreen() {
    var el = document.getElementById('iaFocusLockScreen');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'iaFocusLockScreen';
    el.innerHTML = [
      '<div class="ia-fl-pill">وضع التركيز المشدد مفعّل · الإشعارات مكتومة</div>',
      '<h2 style="font-size:22px;font-weight:900;margin:16px 0 4px;color:#FFFBF4;">ركّز في مذاكرتك الآن</h2>',
      '<p style="font-size:12.5px;color:#E8D3CE;max-width:300px;line-height:1.7;">لا يمكن إغلاق هذه الشاشة أو الرجوع قبل انتهاء الوقت المحدد.</p>',
      '<div class="ia-fl-ring">',
        '<div id="iaFlCountdown" class="ia-fl-time">00:00</div>',
        '<div style="font-size:11px;color:#D9B56C;font-weight:700;margin-top:6px;">الوقت المتبقي</div>',
      '</div>',
      '<p style="font-size:11px;color:#D8BFC4;max-width:290px;line-height:1.6;">لإسكات إشعارات التطبيقات الأخرى (زي واتساب)، فعّل وضع «عدم الإزعاج» من موبايلك.</p>'
    ].join('');
    document.body.appendChild(el);
    return el;
  }

  function finishFocusLock() {
    window.__iaFocusActive = false;
    try { localStorage.removeItem(LOCK_KEY); } catch (e) {}
    if (timerId) { clearInterval(timerId); timerId = null; }
    document.documentElement.classList.remove('ia-focus-locked');
    var scr = document.getElementById('iaFocusLockScreen');
    if (scr) scr.classList.remove('open');
    window.removeEventListener('popstate', onPopState);
    window.removeEventListener('beforeunload', onBeforeUnload);
    try { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); } catch (e) {}
    playDoneTone();
    setTimeout(function () {
      try { alert('أحسنت! انتهت جلسة التركيز بنجاح وتم فتح المنصة.'); } catch (e) {}
    }, 150);
  }

  function startFocusLock(minutes) {
    var mins = Math.max(1, Math.min(240, Math.round(Number(minutes) || 25)));
    var until = Date.now() + mins * 60 * 1000;
    try { localStorage.setItem(LOCK_KEY, String(until)); } catch (e) {}
    activateWithUntil(until);
    try {
      var req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
      if (req) req.call(document.documentElement).catch(function () {});
    } catch (e) {}
  }

  function activateWithUntil(untilMs) {
    window.__iaFocusActive = true;
    document.documentElement.classList.add('ia-focus-locked');
    var scr = ensureLockScreen();
    scr.classList.add('open');
    var cd = document.getElementById('iaFlCountdown');

    trapBack();
    window.removeEventListener('popstate', onPopState);
    window.addEventListener('popstate', onPopState);
    window.removeEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('beforeunload', onBeforeUnload);

    var tick = function () {
      var rem = untilMs - Date.now();
      if (rem <= 0) {
        finishFocusLock();
        return;
      }
      if (cd) cd.textContent = formatTime(rem);
    };
    tick();
    if (timerId) clearInterval(timerId);
    timerId = setInterval(tick, 500);
  }

  function injectFocusControlIntoModal() {
    var modal = document.getElementById('pomodoroModal');
    if (!modal || document.getElementById('iaFocusLockBox')) return;
    var inner = modal.querySelector('.card') || modal.firstElementChild;
    if (!inner) return;

    var box = document.createElement('div');
    box.id = 'iaFocusLockBox';
    box.style.cssText = 'margin-top:14px;padding:14px;border-radius:18px;border:1.5px solid rgba(200,162,90,0.55);background:linear-gradient(155deg,#FAF3EA,#F3E6D8);';
    box.innerHTML = [
      '<div style="font-size:13px;font-weight:900;color:#5B1A2A;margin-bottom:4px;">وضع التركيز المشدد (إغلاق كامل للمنصة)</div>',
      '<div style="font-size:11px;color:#6E4E56;margin-bottom:10px;line-height:1.6;">يكتم إشعارات المنصة ويقفل الشاشة والرجوع حتى ينتهي الوقت المحدد.</div>',
      '<div class="ia-fl-btn-grid" style="margin-bottom:8px;">',
        '<button type="button" class="ia-fl-min-btn" data-fl-min="15">15 د</button>',
        '<button type="button" class="ia-fl-min-btn active" data-fl-min="25">25 د</button>',
        '<button type="button" class="ia-fl-min-btn" data-fl-min="45">45 د</button>',
        '<button type="button" class="ia-fl-min-btn" data-fl-min="60">60 د</button>',
      '</div>',
      '<input id="iaFlCustomMin" type="number" min="1" max="240" value="25" placeholder="أو اكتب عدد الدقائق" style="width:100%;padding:8px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;font-weight:700;color:#5B1A2A;margin-bottom:8px;text-align:center;" />',
      '<button type="button" id="iaFlStartBtn" style="width:100%;min-height:42px;border-radius:12px;border:none;background:#5B1A2A;color:#FAF6F1;font-size:13px;font-weight:900;cursor:pointer;">بدء جلسة التركيز المشدد</button>'
    ].join('');
    inner.appendChild(box);

    var inp = document.getElementById('iaFlCustomMin');
    box.querySelectorAll('[data-fl-min]').forEach(function (b) {
      b.addEventListener('click', function () {
        box.querySelectorAll('[data-fl-min]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        inp.value = b.dataset.flMin;
      });
    });

    document.getElementById('iaFlStartBtn').addEventListener('click', function () {
      var mins = Number(inp.value) || 25;
      if (!window.confirm('هل أنت متأكد؟ ستُقفل المنصة لمدة ' + mins + ' دقيقة ولن تستطيع الرجوع قبل انتهاء الوقت.')) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      var sd = document.getElementById('sideDrawer');
      var so = document.getElementById('sideDrawerOverlay');
      if (sd) sd.classList.add('translate-x-full');
      if (so) so.classList.add('hidden');
      startFocusLock(Math.max(1, Math.min(240, Math.round(mins))));
    });
  }

  function init() {
    injectStyles();
    injectFocusControlIntoModal();
    /* Resume active focus lock even after refresh! */
    try {
      var savedUntil = Number(localStorage.getItem(LOCK_KEY) || 0);
      if (savedUntil > Date.now()) {
        activateWithUntil(savedUntil);
      } else if (savedUntil) {
        localStorage.removeItem(LOCK_KEY);
      }
    } catch (e) {}
  }

  window.__iaStartFocusLock = startFocusLock;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 200); });
  } else {
    setTimeout(init, 200);
  }
})();
