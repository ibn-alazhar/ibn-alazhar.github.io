/* ابن الأزهر — Zero-Downtime API Resilience & Crash Shield (v45) */
(function () {
  if (window.__iaResilienceLoaded) return;
  window.__iaResilienceLoaded = true;

  var API_HOST = 'api.restful-api.dev';
  var CACHE_PREFIX = '__ia_cloud_cache_v1_';
  var RETRY_STATUSES = { 405: 1, 408: 1, 425: 1, 429: 1, 500: 1, 502: 1, 503: 1, 504: 1 };
  var IN_FLIGHT = {};
  var nativeFetch = window.fetch ? window.fetch.bind(window) : null;
  var lastPillTime = 0;
  var pillEl = null;

  function objectKeyFromUrl(urlStr) {
    try {
      var u = new URL(urlStr, window.location.href);
      var m = u.pathname.match(/\/objects\/([a-zA-Z0-9_-]+)/);
      return m ? m[1] : u.pathname;
    } catch (e) {
      return urlStr.split('?')[0];
    }
  }

  function readCache(key) {
    try {
      var raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed.body === 'string') ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function writeCache(key, bodyStr) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({
        body: bodyStr,
        ts: Date.now()
      }));
    } catch (e) {
      /* Storage full — silently skip */
    }
  }

  function makeSyntheticResponse(bodyStr, extraHeader) {
    var headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
    if (extraHeader) headers.set('X-IA-Cache', extraHeader);
    return new Response(bodyStr, { status: 200, statusText: 'OK', headers: headers });
  }

  function showStatusPill(text, tone) {
    var now = Date.now();
    if (tone === 'cached' && now - lastPillTime < 8000) return;
    lastPillTime = now;
    try {
      if (!document.body) return;
      if (!pillEl) {
        pillEl = document.createElement('div');
        pillEl.id = 'iaCloudStatusPill';
        pillEl.setAttribute('role', 'status');
        pillEl.style.cssText = [
          'position:fixed',
          'bottom:84px',
          'left:50%',
          'transform:translateX(-50%) translateY(16px)',
          'z-index:9990',
          'padding:7px 14px',
          'border-radius:999px',
          'font-family:Alexandria,sans-serif',
          'font-size:11.5px',
          'font-weight:600',
          'letter-spacing:0.01em',
          'box-shadow:0 8px 24px rgba(0,0,0,0.22)',
          'opacity:0',
          'pointer-events:none',
          'transition:opacity .28s ease, transform .28s ease',
          'white-space:nowrap',
          'max-width:92vw',
          'overflow:hidden',
          'text-overflow:ellipsis'
        ].join(';');
        document.body.appendChild(pillEl);
      }
      if (tone === 'online') {
        pillEl.style.background = '#1F5C3B';
        pillEl.style.color = '#F4FFF8';
        pillEl.style.border = '1px solid rgba(154,230,180,0.45)';
      } else {
        pillEl.style.background = '#3B121E';
        pillEl.style.color = '#F7E7C4';
        pillEl.style.border = '1px solid rgba(217,181,108,0.5)';
      }
      pillEl.textContent = text;
      requestAnimationFrame(function () {
        pillEl.style.opacity = '1';
        pillEl.style.transform = 'translateX(-50%) translateY(0)';
      });
      clearTimeout(pillEl.__hideTimer);
      pillEl.__hideTimer = setTimeout(function () {
        if (!pillEl) return;
        pillEl.style.opacity = '0';
        pillEl.style.transform = 'translateX(-50%) translateY(16px)';
      }, tone === 'online' ? 2200 : 3800);
    } catch (e) {}
  }

  function emitStatus(status, detail) {
    try {
      window.dispatchEvent(new CustomEvent('ia-cloud-status', { detail: { status: status, detail: detail || '' } }));
    } catch (e) {}
  }

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function fetchWithTimeout(url, init, timeoutMs) {
    if (typeof AbortController === 'undefined') {
      return nativeFetch(url, init);
    }
    var ctrl = new AbortController();
    var timer = setTimeout(function () {
      try { ctrl.abort(); } catch (e) {}
    }, timeoutMs);
    var opts = Object.assign({}, init || {}, { signal: ctrl.signal });
    return nativeFetch(url, opts).finally(function () {
      clearTimeout(timer);
    });
  }

  function isCloudApi(urlStr) {
    return typeof urlStr === 'string' && urlStr.indexOf(API_HOST) !== -1;
  }

  function executeCloudGet(urlStr, init, key) {
    var attempts = [0, 500, 1200];
    var i = 0;

    function tryOnce() {
      return fetchWithTimeout(urlStr, init, 8500).then(function (res) {
        if (res.ok) {
          return res.clone().text().then(function (bodyStr) {
            if (bodyStr && bodyStr.trim().charAt(0) === '{') {
              writeCache(key, bodyStr);
            }
            emitStatus('online');
            return res;
          }).catch(function () {
            return res;
          });
        }
        if (RETRY_STATUSES[res.status] && i < attempts.length - 1) {
          i++;
          emitStatus('retrying', 'HTTP ' + res.status);
          var jitter = Math.floor(Math.random() * 200);
          return delay(attempts[i] + jitter).then(tryOnce);
        }
        var cached = readCache(key);
        if (cached) {
          emitStatus('cached', 'HTTP ' + res.status);
          showStatusPill('يتم العرض من آخر نسخة محفوظة — الاتصال بيتظبط تلقائياً', 'cached');
          return makeSyntheticResponse(cached.body, 'fallback');
        }
        emitStatus('offline', 'HTTP ' + res.status);
        return res;
      }).catch(function (err) {
        if (i < attempts.length - 1) {
          i++;
          emitStatus('retrying', 'network');
          var jitter = Math.floor(Math.random() * 220);
          return delay(attempts[i] + jitter).then(tryOnce);
        }
        var cached = readCache(key);
        if (cached) {
          emitStatus('cached', 'network');
          showStatusPill('الاتصال ضعيف — بنعرضلك آخر نسخة محفوظة بدون توقف', 'cached');
          return makeSyntheticResponse(cached.body, 'fallback');
        }
        emitStatus('offline', 'network');
        throw err;
      });
    }

    return tryOnce();
  }

  function executeCloudPut(urlStr, init, key) {
    var attempts = [0, 600, 1400];
    var i = 0;

    function tryOnce() {
      return fetchWithTimeout(urlStr, init, 10000).then(function (res) {
        if (res.ok) {
          return res.clone().text().then(function (bodyStr) {
            if (bodyStr && bodyStr.trim().charAt(0) === '{') {
              writeCache(key, bodyStr);
            } else if (init && typeof init.body === 'string') {
              writeCache(key, init.body);
            }
            emitStatus('online');
            return res;
          }).catch(function () {
            return res;
          });
        }
        if (RETRY_STATUSES[res.status] && i < attempts.length - 1) {
          i++;
          emitStatus('retrying', 'PUT HTTP ' + res.status);
          var jitter = Math.floor(Math.random() * 220);
          return delay(attempts[i] + jitter).then(tryOnce);
        }
        emitStatus('offline', 'PUT HTTP ' + res.status);
        return res;
      }).catch(function (err) {
        if (i < attempts.length - 1) {
          i++;
          emitStatus('retrying', 'PUT network');
          var jitter = Math.floor(Math.random() * 220);
          return delay(attempts[i] + jitter).then(tryOnce);
        }
        emitStatus('offline', 'PUT network');
        throw err;
      });
    }

    return tryOnce();
  }

  if (nativeFetch) {
    window.fetch = function (input, init) {
      var urlStr = (typeof input === 'string') ? input : (input && input.url ? input.url : '');
      if (!isCloudApi(urlStr)) {
        return nativeFetch(input, init);
      }

      var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      var key = objectKeyFromUrl(urlStr);

      if (method === 'GET') {
        if (IN_FLIGHT[key]) {
          return IN_FLIGHT[key].then(function (res) { return res.clone(); });
        }
        var p = executeCloudGet(urlStr, init, key);
        IN_FLIGHT[key] = p;
        p.finally(function () {
          setTimeout(function () {
            if (IN_FLIGHT[key] === p) delete IN_FLIGHT[key];
          }, 120);
        });
        return p.then(function (res) { return res.clone(); });
      }

      if (method === 'PUT' || method === 'POST') {
        return executeCloudPut(urlStr, init, key);
      }

      return nativeFetch(input, init);
    };
  }

  window.addEventListener('online', function () {
    showStatusPill('رجع الاتصال بالإنترنت', 'online');
    emitStatus('online', 'reconnected');
  });

  window.addEventListener('offline', function () {
    showStatusPill('وضع عدم الاتصال — البيانات المحفوظة شغالة عادي', 'cached');
    emitStatus('offline', 'browser-offline');
  });

  /* Global safety net: prevent minor JS errors from freezing the UI */
  window.addEventListener('error', function (ev) {
    if (ev && ev.message && /ResizeObserver|Script error/i.test(ev.message)) return;
    try { console.warn('[ابن الأزهر Guard]', ev && ev.message); } catch (e) {}
  });

  window.addEventListener('unhandledrejection', function (ev) {
    try { console.warn('[ابن الأزهر Guard Promise]', ev && ev.reason); } catch (e) {}
  });

  window.iaResilience = {
    getCached: readCache,
    hasCache: function (urlOrKey) {
      var k = urlOrKey.indexOf('/') !== -1 ? objectKeyFromUrl(urlOrKey) : urlOrKey;
      return !!readCache(k);
    }
  };
})();
