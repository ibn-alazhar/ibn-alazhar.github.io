/* ابن الأزهر — Admin Pro Luxury UI, Chat Identity & Master-Password Gate (v46) */
(function () {
  if (window.__iaAdminProLoaded) return;
  window.__iaAdminProLoaded = true;

  var MASTER_HASH = '4166f4b5348b2bde696d0cea071fdb66d303828971a5e87cac4e191b4deb2c9f';
  var SEC_LOG_KEY = '__ia_admin_sec_log_v1';
  var ADMIN_NAME_KEY = '__ia_admin_display_name';
  var CLOUD_MAIN_URL = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca55602e727c';
  var CLOUD_STU_URL = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca5b037972a0';

  function getAdminName() {
    try {
      var v = (localStorage.getItem(ADMIN_NAME_KEY) || '').trim();
      return v || 'الإدارة';
    } catch (e) { return 'الإدارة'; }
  }

  function setAdminName(v) {
    try { localStorage.setItem(ADMIN_NAME_KEY, (v || '').trim() || 'الإدارة'); } catch (e) {}
  }

  function getSecLog() {
    try {
      var arr = JSON.parse(localStorage.getItem(SEC_LOG_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function addSecLog(actionLabel) {
    try {
      var arr = getSecLog();
      arr.unshift({
        action: actionLabel,
        by: getAdminName(),
        at: new Date().toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })
      });
      if (arr.length > 30) arr = arr.slice(0, 30);
      localStorage.setItem(SEC_LOG_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  async function sha256Hex(str) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  /* ── 1. Royal Luxury CSS Polish ── */
  function injectStyles() {
    if (document.getElementById('iaAdminProStyles')) return;
    var st = document.createElement('style');
    st.id = 'iaAdminProStyles';
    st.textContent = [
      'body { font-family: "Alexandria", sans-serif !important; background: #FAF6F1; }',
      '#adminApp .kpi-card { position:relative; overflow:hidden; background:#FFFDFB; border:1px solid #E8DDD4; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }',
      '#adminApp .kpi-card::before { content:""; position:absolute; top:0; right:0; width:4px; height:100%; background:linear-gradient(180deg,#5B1A2A,#C8A25A); opacity:.85; }',
      '#adminApp .kpi-card:hover { transform:translateY(-2px); border-color:#C8A25A; box-shadow:0 8px 22px rgba(91,26,42,.08); }',
      '#adminApp .card { border:1px solid #E8DDD4 !important; box-shadow:0 4px 18px rgba(91,26,42,.04); }',
      '.ia-pro-strip { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; background:linear-gradient(135deg,#FFFDFB 0%,#F5EDE4 100%); border:1px solid #E2D4C6; border-radius:18px; padding:12px 16px; }',
      '.ia-pro-chip { display:inline-flex; align-items:center; gap:6px; padding:6px 12px; border-radius:999px; font-size:11.5px; font-weight:700; border:1px solid transparent; }',
      '.ia-pro-chip.sec { background:rgba(91,26,42,.08); color:#5B1A2A; border-color:rgba(200,162,90,.45); }',
      '.ia-pro-chip.live { background:rgba(16,124,65,.09); color:#146336; border-color:rgba(16,124,65,.25); }',
      '.ia-pro-chip.cached { background:rgba(180,120,20,.10); color:#7A4E0B; border-color:rgba(200,162,90,.45); }',
      '.ia-pro-btn { display:inline-flex; align-items:center; gap:6px; padding:8px 13px; border-radius:12px; font-size:11.5px; font-weight:700; cursor:pointer; transition:all .16s ease; }',
      '.ia-pro-btn.gold { background:#5B1A2A; color:#FBF4E6; border:1px solid #C8A25A; }',
      '.ia-pro-btn.gold:hover { background:#45121F; }',
      '.ia-pro-btn.soft { background:#FFFDFB; color:#5B1A2A; border:1px solid #DECFC2; }',
      '.ia-pro-btn.soft:hover { border-color:#C8A25A; background:#FAF3EA; }',
      '.ia-lock-badge { display:inline-flex; align-items:center; margin-inline-start:4px; font-size:10px; opacity:.85; }',
      '.ia-chat-sender-tag { display:flex; align-items:center; gap:5px; font-size:10px; font-weight:800; margin-bottom:2px; letter-spacing:.01em; }',
      '.ia-chat-sender-tag.admin { color:#F0D594; }',
      '.ia-chat-sender-tag.student { color:#5B1A2A; }',
      '.ia-sec-overlay { position:fixed; inset:0; z-index:9990; display:none; align-items:stretch; justify-content:stretch; padding:0; background:rgba(20,7,11,.78); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px); }',
      '#iaMasterModal { position:fixed; inset:0; z-index:9998; display:none; align-items:center; justify-content:center; padding:16px; background:rgba(20,7,11,.68); backdrop-filter:blur(4px); }',
      '#iaMasterModal.open { display:flex; }',
      '#iaMasterBox { width:100%; max-width:400px; background:#FFFDFB; border:1.5px solid #C8A25A; border-radius:24px; padding:24px; box-shadow:0 24px 60px rgba(0,0,0,.35); animation:iaPop .2s ease; }',
      '#iaSecLogModal { position:fixed; inset:0; z-index:9997; display:none; align-items:center; justify-content:center; padding:16px; background:rgba(20,7,11,.68); backdrop-filter:blur(4px); }',
      '#iaSecLogModal.open { display:flex; }',
      '@keyframes iaPop { from { opacity:0; transform:scale(.95) translateY(8px); } to { opacity:1; transform:scale(1) translateY(0); } }',
      '@keyframes iaShake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }',
      '.ia-shake { animation:iaShake .28s ease; }',
      '#adminChatHeader { background:linear-gradient(135deg,#5B1A2A 0%,#3F101D 100%) !important; color:#FFFBF4 !important; border-bottom:1px solid rgba(217,181,108,.4) !important; }',
      '#adminActiveChatName { color:#FFFBF4 !important; }',
      '#deleteActiveChatBtn { color:#FFD1D1 !important; border:1px solid rgba(255,180,180,.35); }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── 2. Master Password Security Gate Modal ── */
  var pendingResolve = null;

  function ensureSecurityModals() {
    if (!document.getElementById('iaMasterModal')) {
      var m = document.createElement('div');
      m.id = 'iaMasterModal';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.innerHTML = [
        '<div id="iaMasterBox">',
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">',
            '<div style="width:42px;height:42px;border-radius:14px;background:rgba(91,26,42,.1);border:1px solid rgba(200,162,90,.55);display:flex;align-items:center;justify-content:center;font-size:19px;">🔒</div>',
            '<div>',
              '<div style="font-size:15px;font-weight:800;color:#5B1A2A;">إجراء محمي بكلمة السر الثنائية</div>',
              '<div style="font-size:11px;color:#755860;">حماية المنصة من أي حذف أو تغيير خطير</div>',
            '</div>',
          '</div>',
          '<div id="iaMasterActionLabel" style="background:#FAF3EA;border:1px solid #E8D9C5;border-radius:12px;padding:9px 12px;font-size:12px;font-weight:700;color:#3E121D;margin-bottom:12px;"></div>',
          '<div style="position:relative;margin-bottom:8px;">',
            '<input id="iaMasterInput" type="password" placeholder="أدخل كلمة سر الأمان الثنائية..." autocomplete="off" style="width:100%;padding:11px 14px 11px 44px;border-radius:12px;border:1.5px solid #D9C9BB;background:#FFF;font-size:13px;outline:none;box-sizing:border-box;" />',
            '<button type="button" id="iaMasterToggleEye" title="إظهار/إخفاء" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);border:none;background:none;font-size:15px;cursor:pointer;opacity:.75;">👁</button>',
          '</div>',
          '<div id="iaMasterErr" style="min-height:18px;font-size:11.5px;font-weight:700;color:#B91C1C;margin-bottom:10px;"></div>',
          '<div style="display:flex;gap:8px;">',
            '<button type="button" id="iaMasterConfirmBtn" class="ia-pro-btn gold" style="flex:1;justify-content:center;padding:11px;">تأكيد وتنفيذ</button>',
            '<button type="button" id="iaMasterCancelBtn" class="ia-pro-btn soft" style="padding:11px 16px;">إلغاء</button>',
          '</div>',
        '</div>'
      ].join('');
      document.body.appendChild(m);

      var inp = m.querySelector('#iaMasterInput');
      var err = m.querySelector('#iaMasterErr');
      var box = m.querySelector('#iaMasterBox');

      function closeModal(ok) {
        m.classList.remove('open');
        inp.value = '';
        err.textContent = '';
        var cb = pendingResolve;
        pendingResolve = null;
        if (cb) cb(ok);
      }

      async function verify() {
        var val = inp.value;
        if (!val) {
          err.textContent = 'اكتب كلمة السر الثنائية الأول.';
          box.classList.remove('ia-shake'); void box.offsetWidth; box.classList.add('ia-shake');
          return;
        }
        try {
          var h = await sha256Hex(val);
          if (h === MASTER_HASH) {
            closeModal(true);
          } else {
            err.textContent = 'كلمة سر الأمان الثنائية غير صحيحة!';
            box.classList.remove('ia-shake'); void box.offsetWidth; box.classList.add('ia-shake');
            inp.select();
          }
        } catch (e) {
          err.textContent = 'تعذّر التحقق، جرّب تاني.';
        }
      }

      m.querySelector('#iaMasterConfirmBtn').addEventListener('click', verify);
      m.querySelector('#iaMasterCancelBtn').addEventListener('click', function () { closeModal(false); });
      m.querySelector('#iaMasterToggleEye').addEventListener('click', function () {
        inp.type = inp.type === 'password' ? 'text' : 'password';
      });
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); verify(); }
        if (ev.key === 'Escape') { closeModal(false); }
      });
      m.addEventListener('click', function (ev) {
        if (ev.target === m) closeModal(false);
      });
    }

    if (!document.getElementById('iaSecLogModal')) {
      var sm = document.createElement('div');
      sm.id = 'iaSecLogModal';
      sm.setAttribute('role', 'dialog');
      sm.innerHTML = [
        '<div style="width:100%;max-width:480px;max-height:80vh;display:flex;flex-direction:column;background:#FFFDFB;border:1.5px solid #C8A25A;border-radius:24px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35);">',
          '<div style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:#5B1A2A;color:#FFFBF4;">',
            '<div style="font-size:14px;font-weight:800;">🛡 سجل الإجراءات المحمية بالكلمة الثنائية</div>',
            '<button type="button" id="iaSecLogClose" style="background:rgba(255,255,255,.12);border:none;color:#FFF;width:30px;height:30px;border-radius:10px;cursor:pointer;font-size:15px;">✕</button>',
          '</div>',
          '<div id="iaSecLogBody" style="padding:16px 20px;overflow-y:auto;space-y:8px;"></div>',
        '</div>'
      ].join('');
      document.body.appendChild(sm);
      sm.querySelector('#iaSecLogClose').addEventListener('click', function () { sm.classList.remove('open'); });
      sm.addEventListener('click', function (ev) { if (ev.target === sm) sm.classList.remove('open'); });
    }
  }

  window.__iaRequireMaster = requireMasterPassword;
  function requireMasterPassword(actionLabel) {
    ensureSecurityModals();
    return new Promise(function (resolve) {
      pendingResolve = resolve;
      document.getElementById('iaMasterActionLabel').textContent = 'الإجراء المطلوب: ' + actionLabel;
      document.getElementById('iaMasterErr').textContent = '';
      var m = document.getElementById('iaMasterModal');
      m.classList.add('open');
      setTimeout(function () {
        var inp = document.getElementById('iaMasterInput');
        if (inp) inp.focus();
      }, 60);
    });
  }

  function describeDangerousButton(btn) {
    if (!btn) return null;
    if (btn.id === 'deleteActiveChatBtn') return 'حذف محادثة طالب بالكامل';
    if (btn.id === 'clearStorageBtn') return 'مسح البيانات المحلية / إعادة الضبط';
    if (btn.hasAttribute('data-del')) return 'حذف محاضرة أو مادة من المنصة';
    if (btn.hasAttribute('data-del-exam')) return 'حذف امتحان من المنصة';
    if (btn.hasAttribute('data-del-q')) return 'حذف سؤال من بنك الأسئلة';
    if (btn.hasAttribute('data-del-sch')) return 'حذف موعد من جدول المحاضرات';
    if (btn.hasAttribute('data-del-stu')) return 'حذف حساب طالب';
    if (btn.hasAttribute('data-del-msg')) return 'حذف رسالة أو مقترح';
    if (btn.hasAttribute('data-del-pdfbook')) return 'حذف كتاب / مذكرة PDF من المتجر';
    if (btn.hasAttribute('data-ban-phone')) {
      var ph = btn.getAttribute('data-ban-phone') || '';
      var txt = (btn.textContent || '').trim();
      return (txt.indexOf('إلغاء') !== -1 ? 'إلغاء حظر عضو' : 'حظر عضو نهائياً') + (ph ? ' (' + ph + ')' : '');
    }
    return null;
  }

  function installProtectionInterceptors() {
    /* Capture-phase click guard for all destructive/ban actions */
    document.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn) return;
      if (btn.closest('#iaMasterModal') || btn.closest('#iaSecLogModal')) return;
      if (btn.dataset && btn.dataset.iaSecVerified === '1') {
        delete btn.dataset.iaSecVerified;
        return;
      }
      var label = describeDangerousButton(btn);
      if (!label) return;

      ev.preventDefault();
      ev.stopImmediatePropagation();
      ev.stopPropagation();

      requireMasterPassword(label).then(function (ok) {
        if (!ok) return;
        addSecLog(label);
        btn.dataset.iaSecVerified = '1';
        btn.click();
      });
    }, true);

    /* Capture-phase submit guard for manual ban form */
    document.addEventListener('submit', function (ev) {
      var form = ev.target;
      if (!form || form.id !== 'manualBanForm') return;
      if (form.dataset.iaSecVerified === '1') {
        delete form.dataset.iaSecVerified;
        return;
      }
      var phInput = document.getElementById('manualBanPhone');
      var ph = phInput ? phInput.value.trim() : '';
      ev.preventDefault();
      ev.stopImmediatePropagation();
      requireMasterPassword('حظر رقم هاتف يدوياً' + (ph ? ' (' + ph + ')' : '')).then(function (ok) {
        if (!ok) return;
        addSecLog('حظر رقم يدوياً (' + ph + ')');
        form.dataset.iaSecVerified = '1';
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
    }, true);
  }

  function markProtectedButtons() {
    var btns = document.querySelectorAll('[data-del],[data-del-exam],[data-del-q],[data-del-sch],[data-del-stu],[data-del-msg],[data-del-pdfbook],[data-ban-phone],#deleteActiveChatBtn,#clearStorageBtn');
    btns.forEach(function (b) {
      if (b.dataset.iaLockMarked === '1') return;
      b.dataset.iaLockMarked = '1';
      b.title = (b.title ? b.title + ' — ' : '') + 'محمي بكلمة السر الثنائية';
      var sp = document.createElement('span');
      sp.className = 'ia-lock-badge';
      sp.textContent = '🔒';
      b.appendChild(sp);
    });
  }

  /* ── 3. Executive Control Strip + Backup + Security Log ── */
  async function downloadFullBackup() {
    try {
      var r1 = await fetch(CLOUD_MAIN_URL + '?t=' + Date.now()).then(function (r) { return r.json(); });
      var r2 = await fetch(CLOUD_STU_URL + '?t=' + Date.now()).then(function (r) { return r.json(); });
      var payload = {
        app: 'ابن الأزهر | _ibn_alazhar',
        exportedAt: new Date().toISOString(),
        mainDb: r1,
        studentsDb: r2
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'ibn-alazhar-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      addSecLog('تحميل نسخة احتياطية كاملة (JSON)');
      if (typeof toast === 'function') toast('تم تحميل النسخة الاحتياطية بنجاح ✓');
    } catch (e) {
      if (typeof toast === 'function') toast('تعذّر تحميل النسخة الاحتياطية مؤقتاً');
    }
  }

  function openSecurityLogModal() {
    ensureSecurityModals();
    var body = document.getElementById('iaSecLogBody');
    var logs = getSecLog();
    if (!logs.length) {
      body.innerHTML = '<div style="text-align:center;color:#755860;font-size:12.5px;padding:24px 0;">مفيش إجراءات حساسة اتنفذت لسه في المتصفح ده.</div>';
    } else {
      body.innerHTML = logs.map(function (item) {
        return '<div style="background:#FAF6F1;border:1px solid #E8DDD4;border-radius:14px;padding:10px 13px;margin-bottom:8px;">' +
          '<div style="font-size:12.5px;font-weight:800;color:#5B1A2A;">🔒 ' + (item.action || '') + '</div>' +
          '<div style="font-size:11px;color:#755860;margin-top:3px;">بواسطة: <strong>' + (item.by || 'الإدارة') + '</strong> · ' + (item.at || '') + '</div>' +
        '</div>';
      }).join('');
    }
    document.getElementById('iaSecLogModal').classList.add('open');
  }

  function injectExecutiveStrip() {
    if (document.getElementById('iaProStrip')) return;
    var main = document.querySelector('#adminApp main');
    if (!main || !main.firstElementChild) return;

    var strip = document.createElement('div');
    strip.id = 'iaProStrip';
    strip.className = 'ia-pro-strip';
    strip.innerHTML = [
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">',
        '<span class="ia-pro-chip sec">🛡 الحماية الثنائية مفعّلة</span>',
        '<span id="iaProHealthChip" class="ia-pro-chip live">● متصل بالسحابة</span>',
      '</div>',
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">',
        '<button type="button" id="iaSiteConfigBtn" class="ia-pro-btn gold">⚙️ تحكم المالك بالميزات 🔒</button>',
        '<button type="button" id="iaSelfHealBtn" class="ia-pro-btn gold">🔄 تحديث وفحص الموقع 🔒</button>',
        '<button type="button" id="iaMaintBtn" class="ia-pro-btn soft">🛠 وضع الصيانة 🔒</button>',
        '<button type="button" id="iaBackupBtn" class="ia-pro-btn soft">⬇ نسخة احتياطية</button>',
        '<button type="button" id="iaSecLogBtn" class="ia-pro-btn gold">📋 سجل الأمان</button>',
      '</div>'
    ].join('');

    main.insertBefore(strip, main.firstElementChild.nextSibling);

    document.getElementById('iaBackupBtn').addEventListener('click', downloadFullBackup);
    document.getElementById('iaSecLogBtn').addEventListener('click', openSecurityLogModal);
    var cfgBtn = document.getElementById('iaSiteConfigBtn');
    if (cfgBtn) {
      cfgBtn.addEventListener('click', function () {
        openSiteConfigModal();
      });
    }
    var healBtn = document.getElementById('iaSelfHealBtn');
    if (healBtn) {
      healBtn.addEventListener('click', function () {
        runSiteSelfHeal();
      });
    }
    var maintBtn = document.getElementById('iaMaintBtn');
    if (maintBtn) {
      maintBtn.addEventListener('click', function () {
        openMaintenanceModal();
      });
    }


    window.addEventListener('ia-cloud-status', function (ev) {
      var chip = document.getElementById('iaProHealthChip');
      if (!chip || !ev || !ev.detail) return;
      var s = ev.detail.status;
      if (s === 'online') {
        chip.className = 'ia-pro-chip live';
        chip.textContent = '● متصل بالسحابة';
      } else if (s === 'cached') {
        chip.className = 'ia-pro-chip cached';
        chip.textContent = '● نسخة محفوظة (مؤقت)';
      } else if (s === 'retrying') {
        chip.className = 'ia-pro-chip cached';
        chip.textContent = '↻ إعادة محاولة الاتصال...';
      } else {
        chip.className = 'ia-pro-chip cached';
        chip.textContent = '● غير متصل مؤقتاً';
      }
    });
  }



  /* ── 7. Real Site Update, Diagnostics & Auto-Repair (Protected by Master Password) ── */
  async function runSiteSelfHeal() {
    ensureSecurityModals();
    var ok = await requireMasterPassword('تحديث وفحص وإصلاح أخطاء الموقع والبيانات');
    if (!ok) return;

    var modal = document.getElementById('iaSelfHealModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'iaSelfHealModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:9998;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(20,7,11,.74);backdrop-filter:blur(5px);';
      modal.innerHTML = [
        '<div style="width:100%;max-width:450px;background:#FFFDFB;border:1.5px solid #C8A25A;border-radius:26px;padding:24px;box-shadow:0 24px 60px rgba(0,0,0,.42);">',
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">',
            '<div style="width:42px;height:42px;border-radius:14px;background:#5B1A2A;color:#F0D594;display:flex;align-items:center;justify-content:center;font-size:19px;">🔄</div>',
            '<div>',
              '<div style="font-size:15px;font-weight:800;color:#5B1A2A;">تحديث وفحص وإصلاح المنصة</div>',
              '<div id="iaHealSub" style="font-size:11px;color:#755860;">جاري تشغيل الفحص الحقيقي وإصلاح الأخطاء...</div>',
            '</div>',
          '</div>',
          '<div style="height:8px;border-radius:999px;background:#EDE4DA;overflow:hidden;margin:12px 0;">',
            '<div id="iaHealBar" style="height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#5B1A2A,#C8A25A);transition:width .4s ease;"></div>',
          '</div>',
          '<div id="iaHealSteps" style="background:#FAF6F1;border:1px solid #E8DDD4;border-radius:16px;padding:12px;max-height:240px;overflow-y:auto;font-size:12px;line-height:1.9;color:#3E121D;"></div>',
          '<div style="font-size:10.5px;color:#755860;margin-top:10px;line-height:1.6;">ملاحظة: الفحص بيصلّح بنية البيانات والكاش والـ Service Worker تلقائياً. تغيير ملفات التصميم/الكود نفسها يحتاج رفع نسخة جديدة.</div>',
          '<button type="button" id="iaHealCloseBtn" class="ia-pro-btn gold" style="width:100%;justify-content:center;padding:11px;margin-top:12px;display:none;">تم — إغلاق وتحديث الواجهة</button>',
        '</div>'
      ].join('');
      document.body.appendChild(modal);
      modal.querySelector('#iaHealCloseBtn').addEventListener('click', function () {
        modal.style.display = 'none';
        window.location.reload();
      });
    }

    var bar = document.getElementById('iaHealBar');
    var stepsEl = document.getElementById('iaHealSteps');
    var subEl = document.getElementById('iaHealSub');
    var closeBtn = document.getElementById('iaHealCloseBtn');
    stepsEl.innerHTML = '';
    bar.style.width = '5%';
    closeBtn.style.display = 'none';
    subEl.textContent = 'جاري الفحص والتحديث...';
    modal.style.display = 'flex';

    function logStep(icon, text) {
      var div = document.createElement('div');
      div.textContent = icon + ' ' + text;
      stepsEl.appendChild(div);
      stepsEl.scrollTop = stepsEl.scrollHeight;
    }

    function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    var fixes = 0;

    try {
      /* Step 1: Audit & repair MAIN_API */
      logStep('⏳', 'فحص قاعدة بيانات المحتوى والمحاضرات...');
      await pause(450);
      var r1 = await fetch(CLOUD_MAIN_URL + '?t=' + Date.now());
      if (r1.ok) {
        var j1 = await r1.json();
        var d1 = j1.data || {};
        var changed1 = false;
        ['lectures', 'schedule', 'customQuestions', 'exams', 'paidBooks'].forEach(function (k) {
          if (!Array.isArray(d1[k])) { d1[k] = []; changed1 = true; fixes++; }
        });
        /* Drop corrupt empty entries */
        var origLec = d1.lectures.length;
        d1.lectures = d1.lectures.filter(function (x) { return x && typeof x === 'object'; });
        if (d1.lectures.length !== origLec) { changed1 = true; fixes++; }
        if (changed1) {
          await fetch(CLOUD_MAIN_URL, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: j1.name || 'sarh_alarabiya_db', data: d1 })
          });
          logStep('🛠', 'تم إصلاح بنية قاعدة المحتوى وحفظها.');
        } else {
          logStep('✅', 'قاعدة المحتوى سليمة (' + d1.lectures.length + ' محاضرة، ' + d1.exams.length + ' امتحان).');
        }
      } else {
        logStep('⚠️', 'تعذّر الوصول لقاعدة المحتوى مؤقتاً (HTTP ' + r1.status + ').');
      }
      bar.style.width = '32%';

      /* Step 2: Audit & repair STUDENTS_API */
      logStep('⏳', 'فحص قاعدة الطلاب والشات والحظر...');
      await pause(450);
      var r2 = await fetch(CLOUD_STU_URL + '?t=' + Date.now());
      if (r2.ok) {
        var j2 = await r2.json();
        var d2 = j2.data || {};
        var changed2 = false;
        ['students', 'messages', 'chats', 'pdfOrders', 'bannedPhones'].forEach(function (k) {
          if (!Array.isArray(d2[k])) { d2[k] = []; changed2 = true; fixes++; }
        });
        /* Clean & deduplicate bannedPhones */
        var cleanBans = Array.from(new Set(d2.bannedPhones.map(function (p) { return String(p || '').replace(/\D/g, ''); }).filter(Boolean)));
        if (cleanBans.length !== d2.bannedPhones.length) { d2.bannedPhones = cleanBans; changed2 = true; fixes++; }
        if (changed2) {
          await fetch(CLOUD_STU_URL, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: j2.name || 'sarh_alarabiya_students', data: d2 })
          });
          logStep('🛠', 'تم تنظيف وإصلاح بيانات الطلاب وقائمة الحظر.');
        } else {
          logStep('✅', 'قاعدة الطلاب سليمة (' + d2.students.length + ' طالب، ' + d2.chats.length + ' محادثة، ' + d2.bannedPhones.length + ' محظور).');
        }
      } else {
        logStep('⚠️', 'تعذّر الوصول لقاعدة الطلاب مؤقتاً (HTTP ' + r2.status + ').');
      }
      bar.style.width = '64%';

      /* Step 3: Clear stale caches & refresh Service Worker */
      logStep('⏳', 'تنظيف الكاش القديم وتحديث ملفات المتصفح...');
      await pause(450);
      try {
        var cleared = 0;
        if ('caches' in window) {
          var keys = await caches.keys();
          for (var i = 0; i < keys.length; i++) {
            await caches.delete(keys[i]);
            cleared++;
          }
        }
        if ('serviceWorker' in navigator) {
          var regs = await navigator.serviceWorker.getRegistrations();
          for (var j = 0; j < regs.length; j++) {
            await regs[j].update().catch(function () {});
          }
        }
        logStep('✅', 'تم تنظيف الكاش (' + cleared + ') وتحديث الـ Service Worker.');
      } catch (e) {
        logStep('⚠️', 'تم تجاوز تنظيف الكاش في هذا المتصفح.');
      }
      bar.style.width = '88%';

      /* Step 4: Refresh local API snapshots */
      logStep('⏳', 'تحديث النسخة الاحتياطية المحلية وتسجيل العملية...');
      await pause(400);
      addSecLog('تحديث وفحص وإصلاح الموقع (إصلاحات: ' + fixes + ')');
      bar.style.width = '100%';
      subEl.textContent = 'اكتمل الفحص والتحديث بنجاح!';
      logStep('🎉', 'انتهى الفحص: ' + (fixes > 0 ? ('تم تنفيذ ' + fixes + ' إصلاح فعلي ✓') : 'كل الأنظمة سليمة 100% ولا توجد أخطاء بيانات ✓'));
    } catch (e) {
      bar.style.width = '100%';
      subEl.textContent = 'انتهى الفحص مع ملاحظات';
      logStep('⚠️', 'حدث انقطاع مؤقت بالإنترنت — حاول مجدداً بعد ثوانٍ.');
    }

    closeBtn.style.display = 'inline-flex';
  }

  /* ── 6. Maintenance Mode Toggle (Protected by Master Password) ── */
  async function openMaintenanceModal() {
    ensureSecurityModals();
    var ok = await requireMasterPassword('تشغيل أو إيقاف وضع الصيانة المؤقت للمنصة');
    if (!ok) return;
    var modal = document.getElementById('iaMaintModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'iaMaintModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:9998;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(20,7,11,.68);backdrop-filter:blur(4px);';
      modal.innerHTML = [
        '<div style="width:100%;max-width:420px;background:#FFFDFB;border:1.5px solid #C8A25A;border-radius:24px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.35);">',
          '<div style="font-size:15px;font-weight:800;color:#5B1A2A;margin-bottom:4px;">🛠 التحكم في وضع الصيانة</div>',
          '<div style="font-size:11.5px;color:#755860;margin-bottom:14px;">عند التفعيل ستظهر شاشة صيانة أنيقة للطلاب بدل صفحات المنصة.</div>',
          '<label style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:#3E121D;background:#FAF3EA;border:1px solid #E8D9C5;border-radius:12px;padding:10px 12px;margin-bottom:12px;cursor:pointer;">',
            '<input id="iaMaintEnabledChk" type="checkbox" style="width:18px;height:18px;accent-color:#5B1A2A;" />',
            '<span>تفعيل وضع الصيانة المؤقت</span>',
          '</label>',
          '<textarea id="iaMaintMsgInput" rows="3" placeholder="رسالة الصيانة للطلاب..." style="width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid #D9C9BB;font-size:12.5px;outline:none;box-sizing:border-box;margin-bottom:12px;"></textarea>',
          '<div style="display:flex;gap:8px;">',
            '<button type="button" id="iaMaintSaveBtn" class="ia-pro-btn gold" style="flex:1;justify-content:center;padding:11px;">حفظ التطبيق</button>',
            '<button type="button" id="iaMaintCancelBtn" class="ia-pro-btn soft" style="padding:11px 16px;">إلغاء</button>',
          '</div>',
        '</div>'
      ].join('');
      document.body.appendChild(modal);
      modal.querySelector('#iaMaintCancelBtn').addEventListener('click', function () { modal.style.display = 'none'; });
      modal.addEventListener('click', function (ev) { if (ev.target === modal) modal.style.display = 'none'; });
      modal.querySelector('#iaMaintSaveBtn').addEventListener('click', async function () {
        var enabled = !!document.getElementById('iaMaintEnabledChk').checked;
        var msg = (document.getElementById('iaMaintMsgInput').value || '').trim() || 'المنصة في صيانة سريعة لتحسين الخدمة وإضافة محتوى جديد — راجعين خلال دقائق بإذن الله.';
        try {
          var getRes = await fetch(CLOUD_MAIN_URL + '?t=' + Date.now());
          if (!getRes.ok) throw new Error('GET ' + getRes.status);
          var raw = await getRes.json();
          var prevData = raw.data || {};
          var merged = Object.assign({}, prevData, { maintenance: { enabled: enabled, message: msg, updatedAt: Date.now() } });
          var putRes = await fetch(CLOUD_MAIN_URL, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: raw.name || 'sarh_alarabiya_db', data: merged })
          });
          if (!putRes.ok) throw new Error('PUT ' + putRes.status);
          addSecLog(enabled ? 'تفعيل وضع الصيانة المؤقت' : 'إيقاف وضع الصيانة المؤقت');
          modal.style.display = 'none';
          if (typeof toast === 'function') toast(enabled ? 'تم تفعيل وضع الصيانة ✓' : 'تم إيقاف وضع الصيانة والمنصة شغالة ✓');
        } catch (e) {
          if (typeof toast === 'function') toast('تعذّر حفظ وضع الصيانة مؤقتاً — جرّب تاني');
        }
      });
    }

    try {
      var r = await fetch(CLOUD_MAIN_URL + '?t=' + Date.now());
      if (r.ok) {
        var j = await r.json();
        var mt = (j.data && j.data.maintenance) || {};
        document.getElementById('iaMaintEnabledChk').checked = !!mt.enabled;
        document.getElementById('iaMaintMsgInput').value = mt.message || 'المنصة في صيانة سريعة لتحسين الخدمة وإضافة محتوى جديد — راجعين خلال دقائق بإذن الله.';
      }
    } catch (e) {}
    modal.style.display = 'flex';
  }


  /* ── 3B. Master-Only Live Site Control Panel (Features / Custom Sections / Branding / Normal Pass) ── */
  async function sha256HexLocal(str) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  window.__iaOpenSiteConfig = openSiteConfigModal;
  window.__iaOpenMaint = openMaintenanceModal;
  window.__iaRunSelfHeal = runSiteSelfHeal;
  window.__iaOpenSecLog = openSecurityLogModal;
  window.__iaDownloadBackup = downloadFullBackup;

  async function openSiteConfigModal() {
    var ok = await requireMasterPassword('الدخول لتحكم المالك في ميزات وإعدادات الموقع');
    if (!ok) return;

    var modal = document.getElementById('iaSiteConfigModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'iaSiteConfigModal';
      modal.className = 'ia-sec-overlay';
      modal.style.padding = '0';
      modal.innerHTML = [
        '<div class="ia-sec-box" style="width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;padding:0;overflow-y:auto;background:#FAF6F1;">',
          '<div style="position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:linear-gradient(135deg,#2A0B14,#5B1A2A);color:#FFFBF4;border-bottom:1px solid rgba(217,181,108,0.45);">',
            '<div>',
              '<div style="font-size:16px;font-weight:900;">مساحة تحكم المالك الكاملة</div>',
              '<div style="font-size:11px;color:#E7CFA2;">الحاجات اللي المالك بس بيتحكم فيها — بتتطبق لايف على المنصة</div>',
            '</div>',
            '<button type="button" id="iaCfgCloseX" style="padding:7px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.12);color:#FFFBF4;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap;">إغلاق</button>',
          '</div>',
          '<div style="max-width:760px;margin:0 auto;padding:14px 14px 40px;">',
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:7px;margin-bottom:12px;">',
              '<button type="button" onclick="window.__iaOpenSuperAdmin && window.__iaOpenSuperAdmin()" style="padding:9px 8px;border-radius:12px;border:1px solid #C8A25A;background:#5B1A2A;color:#FAF6F1;font-size:11px;font-weight:800;cursor:pointer;">المظهر والترتيب</button>',
              '<button type="button" onclick="window.__iaOpenMaint && window.__iaOpenMaint()" style="padding:9px 8px;border-radius:12px;border:1px solid #DECFC2;background:#FFFDFB;color:#5B1A2A;font-size:11px;font-weight:800;cursor:pointer;">وضع الصيانة</button>',
              '<button type="button" onclick="window.__iaRunSelfHeal && window.__iaRunSelfHeal()" style="padding:9px 8px;border-radius:12px;border:1px solid #DECFC2;background:#FFFDFB;color:#5B1A2A;font-size:11px;font-weight:800;cursor:pointer;">فحص وتحديث</button>',
              '<button type="button" onclick="window.__iaDownloadBackup && window.__iaDownloadBackup()" style="padding:9px 8px;border-radius:12px;border:1px solid #DECFC2;background:#FFFDFB;color:#5B1A2A;font-size:11px;font-weight:800;cursor:pointer;">نسخة احتياطية</button>',
              '<button type="button" onclick="window.__iaOpenSecLog && window.__iaOpenSecLog()" style="padding:9px 8px;border-radius:12px;border:1px solid #DECFC2;background:#FFFDFB;color:#5B1A2A;font-size:11px;font-weight:800;cursor:pointer;">سجل الأمان</button>',
            '</div>',

          '<div style="background:#FAF3EA;border:1px solid #E2D4C6;border-radius:16px;padding:12px 14px;margin-bottom:12px;">',
            '<div style="font-size:12.5px;font-weight:900;color:#5B1A2A;margin-bottom:8px;">1) تشغيل أو إيقاف الميزات لايف</div>',
            '<div id="iaCfgToggles" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px;font-size:12px;font-weight:700;color:#3A2622;"></div>',
          '</div>',

          '<div style="background:#FAF3EA;border:1px solid #E2D4C6;border-radius:16px;padding:12px 14px;margin-bottom:12px;">',
            '<div style="font-size:12.5px;font-weight:900;color:#5B1A2A;margin-bottom:8px;">2) هوية الموقع والترحيب والشريط الإعلاني</div>',
            '<div style="display:grid;gap:8px;">',
              '<input id="iaCfgSubtitle" type="text" placeholder="الوصف أسفل اسم المنصة (افتراضي: منصة طلاب الأزهر)" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<input id="iaCfgGateWelcome" type="text" placeholder="جملة الترحيب في بوابة تسجيل الطالب" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">',
                '<input id="iaCfgAnnText" type="text" placeholder="نص الشريط الإعلاني أعلى الرئيسية..." style="flex:1;min-width:180px;padding:9px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
                '<label style="display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:800;color:#5B1A2A;white-space:nowrap;"><input id="iaCfgAnnActive" type="checkbox" /> إظهار الإعلان</label>',
              '</div>',
            '</div>',
          '</div>',

          '<div style="background:#FAF3EA;border:1px solid #E2D4C6;border-radius:16px;padding:12px 14px;margin-bottom:12px;">',
            '<div style="font-size:12.5px;font-weight:900;color:#5B1A2A;margin-bottom:8px;">3) إضافة قسم أو بطاقة جديدة (تفتح داخل المنصة)</div>',
            '<div style="display:grid;gap:7px;">',
              '<input id="iaCfgSecTitle" type="text" placeholder="اسم القسم الجديد (مثال: نتائج الامتحانات)" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<input id="iaCfgSecDesc" type="text" placeholder="وصف قصير (اختياري)" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<input id="iaCfgSecUrl" type="text" placeholder="رابط PDF أو صفحة تفتح داخل المنصة (اختياري)" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<div style="display:flex;gap:8px;align-items:center;">',
                '<select id="iaCfgSecPlace" style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;">',
                  '<option value="both">الرئيسية + الشريط الجانبي</option>',
                  '<option value="home">الرئيسية فقط</option>',
                  '<option value="drawer">الشريط الجانبي فقط</option>',
                '</select>',
                '<button type="button" id="iaCfgAddSecBtn" class="ia-pro-btn gold" style="white-space:nowrap;">+ إضافة القسم</button>',
              '</div>',
            '</div>',
            '<div id="iaCfgSecList" style="margin-top:10px;display:grid;gap:6px;"></div>',
          '</div>',

          '<div style="background:#FFF6EE;border:1px solid #E5C89A;border-radius:16px;padding:12px 14px;margin-bottom:12px;">',
            '<div style="font-size:12.5px;font-weight:900;color:#5B1A2A;margin-bottom:6px;">4) تغيير كلمة سر النشر العادية (للمشرفين)</div>',
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">',
              '<input id="iaCfgNewPubPass" type="password" placeholder="كلمة سر الدخول العادية الجديدة (6 أحرف على الأقل)" style="flex:1;min-width:190px;padding:9px 12px;border-radius:10px;border:1px solid #DECFC2;background:#FFF;font-size:12px;" />',
              '<button type="button" id="iaCfgSavePubPassBtn" class="ia-pro-btn soft">تحديث كلمة النشر</button>',
            '</div>',
          '</div>',

          '<div style="display:flex;gap:8px;justify-content:flex-end;">',
            '<button type="button" id="iaCfgCancelBtn" class="ia-pro-btn soft">إلغاء</button>',
            '<button type="button" id="iaCfgSaveAllBtn" class="ia-pro-btn gold">حفظ وتطبيق لايف</button>',
          '</div>',
          '</div>',
        '</div>'
      ].join('');
      document.body.appendChild(modal);

      var closeModal = function () { modal.style.display = 'none'; };
      document.getElementById('iaCfgCloseX').addEventListener('click', closeModal);
      document.getElementById('iaCfgCancelBtn').addEventListener('click', closeModal);
    }

    var FEATS = [
      ['paidPdf', 'متجر الكتب والمذكرات PDF'],
      ['exchange', 'تبادل الخدمات بين الطلاب'],
      ['assistant', 'المساعد الذكي'],
      ['liveStudy', 'يلا نذاكر سوا (لايف)'],
      ['quiz', 'بنك الأسئلة والاختبارات'],
      ['dhikr', 'الذكر والقرآن'],
      ['studentGate', 'بوابة تسجيل الطالب الإجبارية']
    ];

    var state = {
      features: { paidPdf: true, exchange: true, assistant: true, liveStudy: true, quiz: true, dhikr: true, studentGate: true },
      branding: { subtitle: '', gateWelcome: '' },
      customSections: []
    };
    var fullData = {};
    var objName = 'sarh_alarabiya_db';

    try {
      var r = await fetch(CLOUD_MAIN_URL + '?t=' + Date.now());
      if (r.ok) {
        var j = await r.json();
        objName = j.name || objName;
        fullData = j.data || {};
        var sc = fullData.siteConfig || {};
        if (sc.features) FEATS.forEach(function (pair) { state.features[pair[0]] = sc.features[pair[0]] !== false; });
        if (sc.branding) state.branding = { subtitle: sc.branding.subtitle || '', gateWelcome: sc.branding.gateWelcome || '' };
        if (Array.isArray(sc.customSections)) state.customSections = sc.customSections.slice();
      }
    } catch (e) {}

    var togglesEl = document.getElementById('iaCfgToggles');
    togglesEl.innerHTML = FEATS.map(function (pair) {
      var k = pair[0], lbl = pair[1];
      return '<label style="display:flex;align-items:center;gap:6px;background:#FFF;border:1px solid #E2D4C6;border-radius:10px;padding:7px 10px;cursor:pointer;">' +
        '<input type="checkbox" data-ia-cfg-feat="' + k + '" ' + (state.features[k] !== false ? 'checked' : '') + ' />' +
        '<span>' + lbl + '</span>' +
      '</label>';
    }).join('');

    document.getElementById('iaCfgSubtitle').value = state.branding.subtitle || '';
    document.getElementById('iaCfgGateWelcome').value = state.branding.gateWelcome || '';
    var ann = fullData.announcement || {};
    document.getElementById('iaCfgAnnText').value = ann.text || '';
    document.getElementById('iaCfgAnnActive').checked = !!ann.active;

    function renderSecList() {
      var listEl = document.getElementById('iaCfgSecList');
      if (!state.customSections.length) {
        listEl.innerHTML = '<div style="font-size:11.5px;color:#7A665F;text-align:center;padding:8px;">مفيش أقسام مضافة حالياً</div>';
        return;
      }
      listEl.innerHTML = state.customSections.map(function (s, idx) {
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#FFF;border:1px solid #E2D4C6;border-radius:10px;padding:7px 10px;">' +
          '<div style="min-width:0;flex:1;">' +
            '<div style="font-size:12px;font-weight:800;color:#5B1A2A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + String(s.title || '').replace(/</g, '&lt;') + '</div>' +
            '<div style="font-size:10.5px;color:#7A665F;">' + (s.place === 'home' ? 'الرئيسية' : s.place === 'drawer' ? 'الشريط الجانبي' : 'الرئيسية + الشريط الجانبي') + (s.url ? ' · برابط داخل المنصة' : '') + '</div>' +
          '</div>' +
          '<button type="button" data-ia-del-sec="' + idx + '" style="padding:4px 9px;border-radius:8px;border:1px solid #E5B8B8;background:#FFF0F0;color:#8E1B2A;font-size:11px;font-weight:800;cursor:pointer;">حذف</button>' +
        '</div>';
      }).join('');
      listEl.querySelectorAll('[data-ia-del-sec]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.customSections.splice(Number(b.dataset.iaDelSec), 1);
          renderSecList();
        });
      });
    }
    renderSecList();

    document.getElementById('iaCfgAddSecBtn').onclick = function () {
      var t = (document.getElementById('iaCfgSecTitle').value || '').trim();
      var d = (document.getElementById('iaCfgSecDesc').value || '').trim();
      var u = (document.getElementById('iaCfgSecUrl').value || '').trim();
      var p = document.getElementById('iaCfgSecPlace').value || 'both';
      if (!t) { if (typeof toast === 'function') toast('اكتب اسم القسم الأول'); return; }
      state.customSections.push({ id: 'sec_' + Date.now(), title: t, desc: d, url: u, place: p, active: true });
      document.getElementById('iaCfgSecTitle').value = '';
      document.getElementById('iaCfgSecDesc').value = '';
      document.getElementById('iaCfgSecUrl').value = '';
      renderSecList();
    };

    document.getElementById('iaCfgSavePubPassBtn').onclick = async function () {
      var pbtn = this;
      var np = (document.getElementById('iaCfgNewPubPass').value || '').trim();
      if (np.length < 6) { if (typeof toast === 'function') toast('كلمة السر لازم تكون 6 أحرف على الأقل'); return; }
      if (pbtn.disabled) return;
      pbtn.disabled = true;
      var origP = pbtn.textContent;
      pbtn.textContent = 'جاري التحديث...';
      try {
        var h = await sha256HexLocal(np);
        var r2 = await fetch(CLOUD_MAIN_URL + '?t=' + Date.now());
        var j2 = await r2.json();
        var d2 = j2.data || {};
        d2.adminPassHash = h;
        var putRes = await fetch(CLOUD_MAIN_URL, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: j2.name || objName, data: d2 })
        });
        if (!putRes.ok) throw new Error('HTTP ' + putRes.status);
        if (typeof db !== 'undefined' && db) db.adminPassHash = h;
        document.getElementById('iaCfgNewPubPass').value = '';
        addSecLog('تغيير كلمة سر النشر العادية عبر المالك');
        if (typeof toast === 'function') toast('تم تحديث كلمة سر النشر العادية ✓');
      } catch (e) {
        if (typeof toast === 'function') toast('تعذّر تحديث كلمة السر — جرّب تاني');
      } finally {
        pbtn.disabled = false;
        pbtn.textContent = origP;
      }
    };

    document.getElementById('iaCfgSaveAllBtn').onclick = async function () {
      var sbtn = this;
      if (sbtn.disabled) return;
      sbtn.disabled = true;
      var origTxt = sbtn.textContent;
      sbtn.textContent = 'جاري الحفظ...';
      var feats = {};
      togglesEl.querySelectorAll('[data-ia-cfg-feat]').forEach(function (chk) {
        feats[chk.dataset.iaCfgFeat] = !!chk.checked;
      });
      var newCfg = {
        features: feats,
        branding: {
          subtitle: (document.getElementById('iaCfgSubtitle').value || '').trim(),
          gateWelcome: (document.getElementById('iaCfgGateWelcome').value || '').trim()
        },
        customSections: state.customSections
      };
      try {
        var r3 = await fetch(CLOUD_MAIN_URL + '?t=' + Date.now());
        var j3 = await r3.json();
        var d3 = j3.data || {};
        d3.siteConfig = newCfg;
        d3.announcement = {
          text: (document.getElementById('iaCfgAnnText').value || '').trim(),
          active: !!document.getElementById('iaCfgAnnActive').checked
        };
        var putRes = await fetch(CLOUD_MAIN_URL, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: j3.name || objName, data: d3 })
        });
        if (!putRes.ok) throw new Error('HTTP ' + putRes.status);
        addSecLog('تحديث إعدادات وميزات الموقع لايف');
        modal.style.display = 'none';
        if (typeof toast === 'function') toast('تم حفظ الإعدادات وتطبيقها لايف على المنصة ✓');
      } catch (e) {
        if (typeof toast === 'function') toast('تعذّر الحفظ مؤقتاً — جرّب تاني');
      } finally {
        sbtn.disabled = false;
        sbtn.textContent = origTxt;
      }
    };

    modal.style.display = 'flex';
  }

  /* ── 4. Enhanced Chat Identity (Student Name + Admin Label) & Search ── */
  function decorateChatMessages() {
    var msgsEl = document.getElementById('adminChatMessages');
    var nameEl = document.getElementById('adminActiveChatName');
    if (!msgsEl) return;

    var rawHeader = nameEl ? (nameEl.textContent || '').trim() : '';
    var studentName = rawHeader.split('·')[0].trim();
    if (!studentName || studentName.indexOf('اختر محادثة') !== -1) studentName = 'طالب';
    var adminName = getAdminName();

    var rows = msgsEl.children;
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row || !row.firstElementChild) continue;
      var bubble = row.firstElementChild;
      if (bubble.querySelector('.ia-chat-sender-tag')) continue;
      var cls = (row.className || '');
      var isAdmin = cls.indexOf('justify-start') !== -1;
      if (cls.indexOf('justify-start') === -1 && cls.indexOf('justify-end') === -1) continue;

      var tag = document.createElement('div');
      tag.className = 'ia-chat-sender-tag ' + (isAdmin ? 'admin' : 'student');
      tag.textContent = isAdmin ? ('🛡 ' + adminName) : ('👤 ' + studentName);
      bubble.insertBefore(tag, bubble.firstChild);
    }
  }

  function injectChatControls() {
    var threadsEl = document.getElementById('adminChatThreads');
    if (!threadsEl || document.getElementById('iaChatControlsWrap')) return;

    var wrap = document.createElement('div');
    wrap.id = 'iaChatControlsWrap';
    wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;align-items:center;';
    wrap.innerHTML = [
      '<input id="iaChatSearchInput" type="search" placeholder="🔎 ابحث باسم الطالب أو رقم الهاتف..." style="flex:1;min-width:190px;padding:9px 13px;border-radius:12px;border:1px solid #DECFC2;background:#FFFDFB;font-size:12px;outline:none;" />',
      '<div style="display:flex;align-items:center;gap:6px;background:#FAF3EA;border:1px solid #E2D4C6;border-radius:12px;padding:4px 10px;">',
        '<span style="font-size:11px;font-weight:700;color:#5B1A2A;white-space:nowrap;">اسمك كإدارة:</span>',
        '<input id="iaAdminNameInput" type="text" value="' + getAdminName().replace(/"/g, '&quot;') + '" placeholder="الإدارة" style="width:110px;padding:5px 8px;border-radius:8px;border:1px solid #DECFC2;background:#FFF;font-size:11.5px;font-weight:700;color:#5B1A2A;outline:none;" />',
      '</div>'
    ].join('');

    threadsEl.parentNode.parentNode.insertBefore(wrap, threadsEl.parentNode);

    var nameInp = document.getElementById('iaAdminNameInput');
    nameInp.addEventListener('change', function () {
      setAdminName(nameInp.value);
      var msgsEl = document.getElementById('adminChatMessages');
      if (msgsEl) {
        msgsEl.querySelectorAll('.ia-chat-sender-tag.admin').forEach(function (el) {
          el.textContent = '🛡 ' + getAdminName();
        });
      }
      if (typeof toast === 'function') toast('تم حفظ اسم الإدارة: ' + getAdminName());
    });

    var searchInp = document.getElementById('iaChatSearchInput');
    searchInp.addEventListener('input', function () {
      var q = (searchInp.value || '').trim().toLowerCase();
      Array.from(threadsEl.children).forEach(function (btn) {
        if (!btn.hasAttribute('data-open-chat')) return;
        var match = !q || (btn.textContent || '').toLowerCase().indexOf(q) !== -1;
        btn.style.display = match ? '' : 'none';
      });
    });
  }

  /* ── 5. Quick Search for Students Panel ── */
  function injectStudentsSearch() {
    var stuPanel = document.getElementById('apanel-students');
    var stuList = document.getElementById('studentsList');
    if (!stuPanel || !stuList || document.getElementById('iaStudentsSearch')) return;

    var inp = document.createElement('input');
    inp.id = 'iaStudentsSearch';
    inp.type = 'search';
    inp.placeholder = '🔎 ابحث في الطلاب بالاسم أو رقم الهاتف...';
    inp.style.cssText = 'width:100%;padding:10px 14px;border-radius:14px;border:1px solid #DECFC2;background:#FFFDFB;font-size:12.5px;outline:none;margin-bottom:8px;';
    stuList.parentNode.insertBefore(inp, stuList);

    inp.addEventListener('input', function () {
      var q = (inp.value || '').trim().toLowerCase();
      Array.from(stuList.children).forEach(function (card) {
        var match = !q || (card.textContent || '').toLowerCase().indexOf(q) !== -1;
        card.style.display = match ? '' : 'none';
      });
    });
  }

  function init() {
    injectStyles();
    ensureSecurityModals();
    installProtectionInterceptors();
    injectExecutiveStrip();
    injectChatControls();
    injectStudentsSearch();
    markProtectedButtons();
    decorateChatMessages();

    var obs = new MutationObserver(function () {
      markProtectedButtons();
      decorateChatMessages();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
