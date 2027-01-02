/* ابن الأزهر — كتب الكلية PDF (Student 3-Step Flow + Admin Manager) v68 */
(function () {
  'use strict';

  var MAIN_API = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a2ca55602e727c';
  var CACHE_KEY = 'ia_college_books_cache_v1';

  /* حالياً كلية اللغة العربية فقط — جاهزة لإضافة كليات أخرى مستقبلاً */
  var FACULTIES = [
    {
      id: 'arabic',
      name: 'كلية اللغة العربية',
      sub: 'جامعة الأزهر — المنصورة · شعبة عامة',
      years: [
        { id: 'y1', name: 'الفرقة الأولى', short: '1' },
        { id: 'y2', name: 'الفرقة الثانية', short: '2' },
        { id: 'y3', name: 'الفرقة الثالثة', short: '3' },
        { id: 'y4', name: 'الفرقة الرابعة', short: '4' }
      ]
    }
  ];

  var IS_ADMIN = !!document.getElementById('apanel-lectures');

  var state = {
    books: [],
    loaded: false,
    step: 'faculties', /* 'faculties' | 'years' | 'books' | 'viewer' */
    selectedFacultyId: 'arabic',
    selectedYearId: 'y1',
    search: '',
    activeBook: null,
    adminFilterYear: 'all',
    editingId: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    if (typeof window.toast === 'function') {
      try { window.toast(msg); return; } catch (e) {}
    }
    var t = document.getElementById('toast');
    if (t) {
      t.textContent = msg;
      t.classList.remove('hidden', 'opacity-0');
      clearTimeout(t.__iaCbTimer);
      t.__iaCbTimer = setTimeout(function () { t.classList.add('hidden'); }, 2600);
    }
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function writeCache(arr) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  async function fetchBooks() {
    try {
      var res = await fetch(MAIN_API + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var json = await res.json();
      var data = (json && json.data) || {};
      var arr = Array.isArray(data.collegeBooks) ? data.collegeBooks : [];
      state.books = arr;
      state.loaded = true;
      writeCache(arr);
      updateHomeCountBadge();
      return arr;
    } catch (e) {
      if (!state.loaded) {
        state.books = readCache();
        state.loaded = true;
      }
      updateHomeCountBadge();
      return state.books;
    }
  }

  async function saveBooks(nextBooks) {
    var getRes = await fetch(MAIN_API + '?t=' + Date.now(), { cache: 'no-store' });
    if (!getRes.ok) throw new Error('تعذّر قراءة البيانات الحالية');
    var obj = await getRes.json();
    var merged = Object.assign({}, (obj && obj.data) || {}, { collegeBooks: nextBooks });
    var putRes = await fetch(MAIN_API, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: (obj && obj.name) || 'ibn_alazhar_main', data: merged })
    });
    if (!putRes.ok) throw new Error('تعذّر حفظ التعديلات على السحابة');
    state.books = nextBooks;
    writeCache(nextBooks);
    updateHomeCountBadge();
    return true;
  }

  function toEmbedUrl(rawUrl) {
    var u = String(rawUrl || '').trim();
    if (!u) return '';
    var dm = u.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
    if (dm) return 'https://drive.google.com/file/d/' + encodeURIComponent(dm[1]) + '/preview';
    var openId = u.match(/[?&]id=([^&]+)/i);
    if (/drive\.google\.com/i.test(u) && openId) {
      return 'https://drive.google.com/file/d/' + encodeURIComponent(openId[1]) + '/preview';
    }
    return u;
  }

  function countForFaculty(fid) {
    return state.books.filter(function (b) { return (b.facultyId || 'arabic') === fid; }).length;
  }

  function countForYear(fid, yid) {
    return state.books.filter(function (b) {
      return (b.facultyId || 'arabic') === fid && (b.yearId || 'y1') === yid;
    }).length;
  }

  function formatCount(n) {
    if (n === 0) return 'لا توجد كتب بعد';
    if (n === 1) return 'كتاب واحد';
    if (n === 2) return 'كتابان';
    if (n <= 10) return n + ' كتب';
    return n + ' كتاباً';
  }

  function injectStyles() {
    if (document.getElementById('iaCbStyles')) return;
    var st = document.createElement('style');
    st.id = 'iaCbStyles';
    st.textContent = [
      '.ia-cb-overlay { position: fixed; inset: 0; z-index: 90; background: rgba(18, 7, 12, 0.74); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); display: none; align-items: flex-end; justify-content: center; padding: 0; }',
      '.ia-cb-overlay.open { display: flex; }',
      '@media (min-width: 640px) { .ia-cb-overlay { align-items: center; padding: 16px; } }',
      '.ia-cb-sheet { width: 100%; max-width: 680px; max-height: 92dvh; display: flex; flex-direction: column; background: var(--bg, #FAF6F1); color: var(--text, #240D14); border: 1px solid rgba(200,162,90,.42); border-radius: 24px 24px 0 0; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,.38); }',
      '@media (min-width: 640px) { .ia-cb-sheet { border-radius: 24px; max-height: 88dvh; } }',
      '.ia-cb-sheet.viewer-mode { max-width: 960px; height: 94dvh; max-height: 94dvh; }',
      '.ia-cb-head { background: linear-gradient(135deg, #4A1523 0%, #5B1A2A 65%, #6E2235 100%); color: #FAF6F1; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 1px solid rgba(200,162,90,.4); flex-shrink: 0; }',
      '.ia-cb-head-btn { min-height: 36px; padding: 6px 12px; border-radius: 12px; border: 1px solid rgba(240,213,148,.35); background: rgba(255,255,255,.1); color: #FAF6F1; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap; }',
      '.ia-cb-head-btn:active { transform: scale(0.96); }',
      '.ia-cb-body { padding: 16px; overflow-y: auto; -webkit-overflow-scrolling: touch; flex: 1; }',
      '.ia-cb-body.viewer-body { padding: 8px; overflow: hidden; display: flex; flex-direction: column; }',
      '.ia-cb-card { width: 100%; text-align: right; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px; border-radius: 18px; border: 1px solid rgba(200,162,90,.35); background: var(--surface, #FFFDFB); color: var(--text, #240D14); cursor: pointer; transition: border-color .15s ease, transform .12s ease; }',
      '.ia-cb-card:hover { border-color: #C8A25A; }',
      '.ia-cb-card:active { transform: scale(0.985); }',
      '.ia-cb-icon { width: 46px; height: 46px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; background: #5B1A2A; color: #F0D594; flex-shrink: 0; font-weight: 900; font-size: 16px; border: 1px solid rgba(200,162,90,.45); }',
      '.ia-cb-badge { display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 800; background: rgba(200,162,90,.18); color: #5B1A2A; border: 1px solid rgba(200,162,90,.4); white-space: nowrap; }',
      'html.dark .ia-cb-badge, .dark .ia-cb-badge { color: #F0D594; background: rgba(200,162,90,.14); }',
      '.ia-cb-crumbs { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; font-weight: 700; color: var(--muted, #7A6369); margin-bottom: 12px; }',
      '.ia-cb-search { width: 100%; min-height: 42px; padding: 8px 14px; border-radius: 14px; border: 1px solid var(--border, #E5D7CC); background: var(--surface, #FFFDFB); color: var(--text, #240D14); font-size: 12.5px; outline: none; margin-bottom: 12px; }',
      '.ia-cb-search:focus { border-color: #C8A25A; }',
      '.ia-cb-empty { text-align: center; padding: 32px 16px; border-radius: 18px; border: 1px dashed rgba(200,162,90,.45); background: var(--surface, #FFFDFB); color: var(--muted, #7A6369); }',
      '.ia-cb-read-btn { min-height: 38px; padding: 7px 14px; border-radius: 12px; background: #5B1A2A; color: #FAF6F1; border: 1px solid rgba(200,162,90,.4); font-size: 12px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }',
      '.ia-cb-read-btn:active { transform: scale(0.97); }',
      '.ia-cb-admin-card { background: var(--surface, #FFFDFB); border: 1px solid rgba(200,162,90,.45); border-radius: 20px; padding: 16px; }',
      '.ia-cb-input { width: 100%; min-height: 40px; padding: 8px 12px; border-radius: 12px; border: 1px solid var(--border, #E5D7CC); background: var(--surface-alt, #F6EFE9); color: var(--ink, #240D14); font-size: 12.5px; outline: none; }',
      '.ia-cb-input:focus { border-color: #C8A25A; }',
      '.ia-cb-filter-pill { padding: 6px 11px; border-radius: 10px; border: 1px solid var(--border, #E5D7CC); background: var(--surface-alt, #F6EFE9); color: var(--ink, #4A1523); font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }',
      '.ia-cb-filter-pill.active { background: #5B1A2A; color: #FAF6F1; border-color: #5B1A2A; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function updateHomeCountBadge() {
    var el = document.getElementById('homeCollegeBooksCount');
    if (el) {
      el.textContent = state.books.length > 0
        ? 'كلية اللغة العربية · ' + formatCount(state.books.length)
        : 'اللغة العربية · اختر الفرقة';
    }
  }

  /* ── Student 3-Step Modal ── */
  function ensureStudentModal() {
    var modal = document.getElementById('iaCollegeBooksModal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'iaCollegeBooksModal';
    modal.className = 'ia-cb-overlay p36-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'كتب الكلية PDF');
    modal.innerHTML = [
      '<div class="ia-cb-sheet" id="iaCbSheet">',
      '  <div class="ia-cb-head">',
      '    <div style="min-width:0;">',
      '      <div id="iaCbTitle" style="font-size:15px;font-weight:900;line-height:1.25;">الكتب PDF</div>',
      '      <div id="iaCbSub" style="font-size:11px;color:#F0D594;margin-top:2px;">اختر الكلية ثم الفرقة</div>',
      '    </div>',
      '    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">',
      '      <button type="button" id="iaCbBackBtn" class="ia-cb-head-btn" style="display:none;">رجوع ←</button>',
      '      <button type="button" id="iaCbCloseBtn" class="ia-cb-head-btn">إغلاق ✕</button>',
      '    </div>',
      '  </div>',
      '  <div id="iaCbBody" class="ia-cb-body"></div>',
      '</div>'
    ].join('');
    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeStudentModal();
    });
    modal.querySelector('#iaCbCloseBtn').addEventListener('click', closeStudentModal);
    modal.querySelector('#iaCbBackBtn').addEventListener('click', function () {
      if (state.step === 'viewer') { state.step = 'books'; state.activeBook = null; renderStudentModal(); return; }
      if (state.step === 'books') { state.step = 'years'; state.search = ''; renderStudentModal(); return; }
      if (state.step === 'years') { state.step = 'faculties'; renderStudentModal(); return; }
      closeStudentModal();
    });
    return modal;
  }

  function openStudentModal() {
    injectStyles();
    ensureStudentModal();
    state.step = 'faculties';
    state.search = '';
    state.activeBook = null;
    if (!state.loaded) state.books = readCache();
    var modal = document.getElementById('iaCollegeBooksModal');
    modal.classList.add('open');
    renderStudentModal();
    fetchBooks().then(function () {
      if (modal.classList.contains('open') && state.step !== 'viewer') renderStudentModal();
    });
  }

  function closeStudentModal() {
    var modal = document.getElementById('iaCollegeBooksModal');
    if (modal) modal.classList.remove('open');
  }

  function renderStudentModal() {
    var sheet = document.getElementById('iaCbSheet');
    var titleEl = document.getElementById('iaCbTitle');
    var subEl = document.getElementById('iaCbSub');
    var backBtn = document.getElementById('iaCbBackBtn');
    var body = document.getElementById('iaCbBody');
    if (!body || !sheet) return;

    var fac = FACULTIES.find(function (f) { return f.id === state.selectedFacultyId; }) || FACULTIES[0];
    var year = fac.years.find(function (y) { return y.id === state.selectedYearId; }) || fac.years[0];

    sheet.classList.toggle('viewer-mode', state.step === 'viewer');
    body.classList.toggle('viewer-body', state.step === 'viewer');

    if (state.step === 'faculties') {
      titleEl.textContent = 'الكتب PDF';
      subEl.textContent = 'أقسام الكليات';
      backBtn.style.display = 'none';
      body.innerHTML = [
        '<div style="font-size:12px;font-weight:800;margin-bottom:10px;color:var(--muted,#7A6369);">اختر الكلية لعرض الفرق والكتب الدراسية</div>',
        '<div style="display:grid;gap:10px;">',
        FACULTIES.map(function (f) {
          var cnt = countForFaculty(f.id);
          return [
            '<button type="button" class="ia-cb-card" data-cb-fac="' + esc(f.id) + '">',
            '  <div style="display:flex;align-items:center;gap:12px;min-width:0;">',
            '    <span class="ia-cb-icon" aria-hidden="true">',
            '      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L3 7v2h18V7l-9-5z"/><path d="M5 11v7M9 11v7M15 11v7M19 11v7M3 20h18"/></svg>',
            '    </span>',
            '    <div style="min-width:0;">',
            '      <div style="font-size:14.5px;font-weight:900;">' + esc(f.name) + '</div>',
            '      <div style="font-size:11.5px;color:var(--muted,#7A6369);margin-top:2px;">' + esc(f.sub) + '</div>',
            '    </div>',
            '  </div>',
            '  <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">',
            '    <span class="ia-cb-badge">' + esc(formatCount(cnt)) + '</span>',
            '    <span style="color:#C8A25A;font-weight:900;font-size:15px;">‹</span>',
            '  </div>',
            '</button>'
          ].join('');
        }).join(''),
        '</div>'
      ].join('');
      body.querySelectorAll('[data-cb-fac]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.selectedFacultyId = btn.getAttribute('data-cb-fac');
          state.step = 'years';
          renderStudentModal();
        });
      });
      return;
    }

    if (state.step === 'years') {
      titleEl.textContent = fac.name;
      subEl.textContent = 'اختر الفرقة الدراسية';
      backBtn.style.display = 'inline-flex';
      body.innerHTML = [
        '<div class="ia-cb-crumbs"><span>الكتب PDF</span><span>‹</span><span>' + esc(fac.name) + '</span></div>',
        '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">',
        fac.years.map(function (y) {
          var cnt = countForYear(fac.id, y.id);
          return [
            '<button type="button" class="ia-cb-card" data-cb-year="' + esc(y.id) + '" style="flex-direction:column;align-items:flex-start;gap:10px;">',
            '  <div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;">',
            '    <span class="ia-cb-icon" style="width:40px;height:40px;font-size:15px;">' + esc(y.short) + '</span>',
            '    <span style="color:#C8A25A;font-weight:900;font-size:16px;">‹</span>',
            '  </div>',
            '  <div>',
            '    <div style="font-size:14px;font-weight:900;">' + esc(y.name) + '</div>',
            '    <div class="ia-cb-badge" style="margin-top:6px;">' + esc(formatCount(cnt)) + '</div>',
            '  </div>',
            '</button>'
          ].join('');
        }).join(''),
        '</div>'
      ].join('');
      body.querySelectorAll('[data-cb-year]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.selectedYearId = btn.getAttribute('data-cb-year');
          state.step = 'books';
          state.search = '';
          renderStudentModal();
        });
      });
      return;
    }

    if (state.step === 'books') {
      titleEl.textContent = year.name;
      subEl.textContent = fac.name + ' · الكتب PDF';
      backBtn.style.display = 'inline-flex';
      var list = state.books.filter(function (b) {
        return (b.facultyId || 'arabic') === fac.id && (b.yearId || 'y1') === year.id;
      });
      var q = state.search.trim().toLowerCase();
      if (q) {
        list = list.filter(function (b) {
          return (String(b.title || '') + ' ' + String(b.subject || '') + ' ' + String(b.desc || '')).toLowerCase().indexOf(q) !== -1;
        });
      }
      body.innerHTML = [
        '<div class="ia-cb-crumbs"><span>الكتب PDF</span><span>‹</span><span>' + esc(fac.name) + '</span><span>‹</span><span>' + esc(year.name) + '</span></div>',
        '<input id="iaCbSearchInput" type="search" class="ia-cb-search" placeholder="ابحث باسم الكتاب أو المادة..." value="' + esc(state.search) + '" />',
        '<div id="iaCbBooksList"></div>'
      ].join('');
      var renderList = function () {
        var box = document.getElementById('iaCbBooksList');
        if (!box) return;
        var filtered = state.books.filter(function (b) {
          return (b.facultyId || 'arabic') === fac.id && (b.yearId || 'y1') === year.id;
        });
        var qq = state.search.trim().toLowerCase();
        if (qq) {
          filtered = filtered.filter(function (b) {
            return (String(b.title || '') + ' ' + String(b.subject || '') + ' ' + String(b.desc || '')).toLowerCase().indexOf(qq) !== -1;
          });
        }
        if (!filtered.length) {
          box.innerHTML = [
            '<div class="ia-cb-empty">',
            '  <div style="margin-bottom:8px;color:#C8A25A;display:flex;justify-content:center;">',
            '    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
            '  </div>',
            '  <div style="font-size:13.5px;font-weight:800;color:var(--text,#240D14);">' + (qq ? 'لا توجد كتب مطابقة للبحث' : 'لا توجد كتب مضافة لـ ' + esc(year.name) + ' حالياً') + '</div>',
            '  <div style="font-size:11.5px;margin-top:4px;">' + (qq ? 'جرّب كلمة بحث أخرى' : 'سيتم إضافة الكتب من لوحة الإدارة قريباً.') + '</div>',
            '</div>'
          ].join('');
          return;
        }
        box.innerHTML = '<div style="display:grid;gap:10px;">' + filtered.map(function (b) {
          return [
            '<div class="ia-cb-card" style="cursor:default;flex-direction:column;align-items:stretch;gap:10px;">',
            '  <div style="display:flex;align-items:flex-start;gap:12px;">',
            '    <span class="ia-cb-icon" style="width:42px;height:42px;font-size:11px;letter-spacing:.3px;">PDF</span>',
            '    <div style="min-width:0;flex:1;">',
            '      <div style="font-size:13.5px;font-weight:900;line-height:1.4;">' + esc(b.title) + '</div>',
            (b.subject ? '      <span class="ia-cb-badge" style="margin-top:4px;">' + esc(b.subject) + '</span>' : ''),
            (b.desc ? '      <div style="font-size:11.5px;color:var(--muted,#7A6369);margin-top:5px;line-height:1.5;">' + esc(b.desc) + '</div>' : ''),
            '    </div>',
            '  </div>',
            '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
            '    <button type="button" class="ia-cb-filter-pill" data-cb-share="' + esc(b.id) + '">مشاركة الرابط</button>',
            '    <button type="button" class="ia-cb-read-btn" data-cb-read="' + esc(b.id) + '">',
            '      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
            '      <span>قراءة الكتاب داخل المنصة</span>',
            '    </button>',
            '  </div>',
            '</div>'
          ].join('');
        }).join('') + '</div>';
        box.querySelectorAll('[data-cb-share]').forEach(function (sb) {
          sb.addEventListener('click', function () {
            var id = sb.getAttribute('data-cb-share');
            var link = window.location.origin + window.location.pathname + '?book=' + encodeURIComponent(id);
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(link).then(function () { showToast('تم نسخ رابط الكتاب للمشاركة ✓'); }).catch(function () { prompt('انسخ رابط الكتاب:', link); });
            } else {
              prompt('انسخ رابط الكتاب:', link);
            }
          });
        });
        box.querySelectorAll('[data-cb-read]').forEach(function (rb) {
          rb.addEventListener('click', function () {
            var id = rb.getAttribute('data-cb-read');
            var found = state.books.find(function (x) { return String(x.id) === String(id); });
            if (!found || !found.url) { showToast('رابط الملف غير متاح'); return; }
            state.activeBook = found;
            state.step = 'viewer';
            renderStudentModal();
          });
        });
      };
      renderList();
      var sInp = document.getElementById('iaCbSearchInput');
      if (sInp) {
        sInp.addEventListener('input', function () {
          state.search = sInp.value || '';
          renderList();
        });
      }
      return;
    }

    var modalEl = document.getElementById('iaCollegeBooksModal');
    var sheetEl = modalEl ? (modalEl.querySelector('.ia-cb-sheet') || modalEl.firstElementChild) : null;
    if (sheetEl) {
      if (state.step === 'viewer') {
        modalEl.style.padding = '0';
        sheetEl.style.maxWidth = '100vw';
        sheetEl.style.width = '100vw';
        sheetEl.style.height = '100dvh';
        sheetEl.style.maxHeight = '100dvh';
        sheetEl.style.borderRadius = '0';
        body.style.padding = '4px 0 0';
      } else {
        modalEl.style.padding = '';
        sheetEl.style.maxWidth = '';
        sheetEl.style.width = '';
        sheetEl.style.height = '';
        sheetEl.style.maxHeight = '';
        sheetEl.style.borderRadius = '';
        body.style.padding = '';
      }
    }
    if (state.step === 'viewer' && state.activeBook) {
      titleEl.textContent = state.activeBook.title || 'قراءة PDF';
      subEl.textContent = 'قراءة كاملة داخل المنصة';
      backBtn.style.display = 'inline-flex';
      var pdfUrl = String(state.activeBook.url || '');
      var dlName = (state.activeBook.title || 'book').replace(/[^\w\u0600-\u06FF\- ]/g, '').trim() + '.pdf';
      body.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:6px 8px;background:rgba(91,26,42,.18);border:1px solid rgba(212,175,55,.28);border-radius:12px;margin-bottom:8px;flex-shrink:0;">' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<button type="button" id="iaPdfZoomOut" class="ia-cb-filter-pill" style="padding:4px 10px;">−</button>' +
            '<span id="iaPdfStatus" style="font-size:11.5px;font-weight:700;color:var(--text,#fff);">جاري تحميل الكتاب...</span>' +
            '<button type="button" id="iaPdfZoomIn" class="ia-cb-filter-pill" style="padding:4px 10px;">+</button>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<a href="' + esc(pdfUrl) + '" download="' + esc(dlName) + '" class="ia-cb-filter-pill" style="text-decoration:none;background:#5B1A2A;color:#F3DC93;border-color:rgba(212,175,55,.55);">حفظ على الموبايل ⬇</a>' +
            '<a href="' + esc(pdfUrl) + '" target="_blank" rel="noopener" class="ia-cb-filter-pill" style="text-decoration:none;">خارجي ↗</a>' +
          '</div>' +
        '</div>' +
        '<div id="iaPdfCanvasWrap" style="flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#110D10;border-radius:0;padding:4px 0 24px;display:flex;flex-direction:column;align-items:center;gap:8px;overflow-x:auto;">' +
          '<div id="iaPdfLoader" style="padding:36px 12px;text-align:center;color:#F3DC93;font-size:13px;font-weight:700;">جاري تجهيز صفحات الكتاب للقراءة المباشرة...</div>' +
        '</div>';

      (function mountPdfJs(url) {
        var wrap = document.getElementById('iaPdfCanvasWrap');
        var statusEl = document.getElementById('iaPdfStatus');
        var loader = document.getElementById('iaPdfLoader');
        var zoomScale = 1.0;
        var pdfDocRef = null;
        var rendered = {};

        function loadLib(cb) {
          if (window.pdfjsLib) { cb(); return; }
          var s = document.createElement('script');
          s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
          s.onload = function () {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            cb();
          };
          s.onerror = function () {
            if (loader) loader.innerHTML = 'تعذّر تحميل القارئ الداخلي. استخدم زر <b style="color:#fff;">حفظ على الموبايل ⬇</b> أو <b style="color:#fff;">خارجي ↗</b>.';
          };
          document.head.appendChild(s);
        }

        function renderPage(num, canvas) {
          if (!pdfDocRef || rendered[num + '_' + zoomScale]) return;
          rendered[num + '_' + zoomScale] = true;
          pdfDocRef.getPage(num).then(function (page) {
            var baseVp = page.getViewport({ scale: 1 });
            var targetW = Math.max(340, wrap.clientWidth) * zoomScale;
            var scale = targetW / baseVp.width;
            var dpr = Math.max(2, Math.min(window.devicePixelRatio || 2, 3));
            var vp = page.getViewport({ scale: scale });
            canvas.width = Math.floor(vp.width * dpr);
            canvas.height = Math.floor(vp.height * dpr);
            canvas.style.width = Math.floor(vp.width) + 'px';
            canvas.style.height = Math.floor(vp.height) + 'px';
            var ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            page.render({ canvasContext: ctx, viewport: vp });
          }).catch(function () {});
        }

        function buildPages() {
          if (!pdfDocRef || !wrap) return;
          rendered = {};
          wrap.innerHTML = '';
          var total = pdfDocRef.numPages;
          if (statusEl) statusEl.textContent = total + ' صفحة';
          var observer = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
            entries.forEach(function (ent) {
              if (ent.isIntersecting) {
                var pNum = Number(ent.target.getAttribute('data-page'));
                var cvs = ent.target.querySelector('canvas');
                if (cvs) renderPage(pNum, cvs);
              }
            });
          }, { root: wrap, rootMargin: '600px 0px' }) : null;

          for (var i = 1; i <= total; i++) {
            var holder = document.createElement('div');
            holder.setAttribute('data-page', String(i));
            holder.style.cssText = 'position:relative;background:#fff;border-radius:2px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.5);min-height:260px;width:fit-content;max-width:none;';
            var cvs = document.createElement('canvas');
            cvs.style.display = 'block';
            cvs.style.imageRendering = 'auto';
            var tag = document.createElement('div');
            tag.textContent = i + ' / ' + total;
            tag.style.cssText = 'position:absolute;bottom:6px;left:6px;background:rgba(15,10,14,.72);color:#F3DC93;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;';
            holder.appendChild(cvs);
            holder.appendChild(tag);
            wrap.appendChild(holder);
            if (i <= 2 || !observer) renderPage(i, cvs);
            if (observer) observer.observe(holder);
          }
        }

        loadLib(function () {
          window.pdfjsLib.getDocument({ url: url, withCredentials: false }).promise.then(function (doc) {
            pdfDocRef = doc;
            buildPages();
            var zIn = document.getElementById('iaPdfZoomIn');
            var zOut = document.getElementById('iaPdfZoomOut');
            if (zIn) zIn.onclick = function () { zoomScale = Math.min(3.0, +(zoomScale + 0.25).toFixed(2)); buildPages(); };
            if (zOut) zOut.onclick = function () { zoomScale = Math.max(0.75, +(zoomScale - 0.25).toFixed(2)); buildPages(); };
          }).catch(function () {
            if (loader) loader.innerHTML = 'تعذّر قراءة ملف PDF مباشرة. اضغط <a href="' + esc(url) + '" download="' + esc(dlName) + '" style="color:#F3DC93;font-weight:900;">حفظ على الموبايل ⬇</a> أو <a href="' + esc(url) + '" target="_blank" rel="noopener" style="color:#93C5FD;font-weight:900;">فتح خارجي ↗</a>.';
            if (statusEl) statusEl.textContent = 'تعذّر التحميل';
          });
        });
      })(pdfUrl);
    }
  }

  /* ── Admin Panel inside «المحتوى» ── */
  function injectAdminSection() {
    var lecPanel = document.getElementById('apanel-lectures');
    if (!lecPanel || document.getElementById('iaCbAdminSection')) return;
    injectStyles();

    var card = document.createElement('section');
    card.id = 'iaCbAdminSection';
    card.className = 'ia-cb-admin-card space-y-3';
    card.style.marginTop = '16px';
    card.innerHTML = [
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">',
      '  <div>',
      '    <h3 style="font-size:15px;font-weight:900;color:#5B1A2A;">كتب الكلية PDF (الكلية ← الفرقة ← الكتب)</h3>',
      '    <p style="font-size:11.5px;color:var(--muted,#7A6369);margin-top:2px;">أي كتاب تضيفه هنا يظهر مباشرة للطلاب داخل زرار «الكتب PDF».</p>',
      '  </div>',
      '  <span id="iaCbAdminTotal" class="ia-cb-badge">0 كتاب</span>',
      '</div>',
      '<form id="iaCbAdminForm" style="display:grid;gap:8px;background:var(--surface-alt,#F7F0EA);padding:12px;border-radius:14px;border:1px solid var(--border,#E5D7CC);">',
      '  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">',
      '    <div>',
      '      <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:3px;">الكلية</label>',
      '      <select id="iaCbFacInput" class="ia-cb-input">',
      '        <option value="arabic">كلية اللغة العربية</option>',
      '      </select>',
      '    </div>',
      '    <div>',
      '      <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:3px;">الفرقة</label>',
      '      <select id="iaCbYearInput" class="ia-cb-input">',
      '        <option value="y1">الفرقة الأولى</option>',
      '        <option value="y2">الفرقة الثانية</option>',
      '        <option value="y3">الفرقة الثالثة</option>',
      '        <option value="y4">الفرقة الرابعة</option>',
      '      </select>',
      '    </div>',
      '  </div>',
      '  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">',
      '    <div>',
      '      <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:3px;">اسم الكتاب *</label>',
      '      <input id="iaCbTitleInput" type="text" required placeholder="مثال: علم اللغة العام" class="ia-cb-input" />',
      '    </div>',
      '    <div>',
      '      <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:3px;">المادة (اختياري)</label>',
      '      <input id="iaCbSubjectInput" type="text" placeholder="مثال: علم اللغة" class="ia-cb-input" />',
      '    </div>',
      '  </div>',
      '  <div>',
      '    <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:3px;">ملف الكتاب PDF *</label>',
      '    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px;">',
      '      <label for="iaCbFileInput" class="ia-cb-filter-pill" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px;background:#5B1A2A;color:#F0D594;border-color:#C8A25A;"><span>رفع ملف PDF من موبايلك</span></label>',
      '      <input id="iaCbFileInput" type="file" accept="application/pdf,.pdf" style="display:none;" />',
      '      <span id="iaCbUploadHint" style="font-size:11px;color:var(--muted,#7A6369);">أو الصق رابطاً مباشراً بالأسفل</span>',
      '    </div>',
      '    <input id="iaCbUrlInput" type="text" required placeholder="سيتم تعبئته تلقائياً بعد الرفع — أو الصق رابط PDF" class="ia-cb-input" />',
      '  </div>',
      '  <div>',
      '    <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:3px;">وصف مختصر (اختياري)</label>',
      '    <input id="iaCbDescInput" type="text" placeholder="مثال: كتاب الكلية المقرر — شعبة عامة" class="ia-cb-input" />',
      '  </div>',
      '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px;">',
      '    <button type="submit" id="iaCbSaveBtn" class="ia-cb-read-btn">إضافة الكتاب</button>',
      '    <button type="button" id="iaCbCancelEditBtn" class="ia-cb-filter-pill" style="display:none;">إلغاء التعديل</button>',
      '    <span id="iaCbStatusMsg" style="font-size:11.5px;font-weight:700;color:#5B1A2A;"></span>',
      '  </div>',
      '</form>',
      '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;" id="iaCbAdminFilters">',
      '  <button type="button" class="ia-cb-filter-pill active" data-cb-fyear="all">الكل</button>',
      '  <button type="button" class="ia-cb-filter-pill" data-cb-fyear="y1">الأولى</button>',
      '  <button type="button" class="ia-cb-filter-pill" data-cb-fyear="y2">الثانية</button>',
      '  <button type="button" class="ia-cb-filter-pill" data-cb-fyear="y3">الثالثة</button>',
      '  <button type="button" class="ia-cb-filter-pill" data-cb-fyear="y4">الرابعة</button>',
      '</div>',
      '<div id="iaCbAdminList" style="display:grid;gap:8px;"></div>'
    ].join('');

    lecPanel.appendChild(card);

    var form = document.getElementById('iaCbAdminForm');
    var saveBtn = document.getElementById('iaCbSaveBtn');
    var cancelBtn = document.getElementById('iaCbCancelEditBtn');
    var statusEl = document.getElementById('iaCbStatusMsg');

    function resetForm() {
      state.editingId = null;
      form.reset();
      saveBtn.textContent = 'إضافة الكتاب';
      cancelBtn.style.display = 'none';
    }

    cancelBtn.addEventListener('click', resetForm);

    var fileInp = document.getElementById('iaCbFileInput');
    var upHint = document.getElementById('iaCbUploadHint');
    if (fileInp) {
      fileInp.addEventListener('change', async function () {
        var f = fileInp.files && fileInp.files[0];
        if (!f) return;
        if (typeof window.__iaUploadPdfToSupabase !== 'function') {
          upHint.textContent = 'خدمة الرفع غير جاهزة حالياً';
          return;
        }
        saveBtn.disabled = true;
        upHint.textContent = 'جاري رفع «' + f.name + '»...';
        try {
          var pubUrl = await window.__iaUploadPdfToSupabase(f, function (m) { upHint.textContent = m; });
          document.getElementById('iaCbUrlInput').value = pubUrl;
          var tInp = document.getElementById('iaCbTitleInput');
          if (tInp && !tInp.value.trim()) {
            tInp.value = f.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
          }
          upHint.textContent = '✓ تم رفع الملف بنجاح — اضغط «إضافة الكتاب» للحفظ';
        } catch (err) {
          upHint.textContent = (err && err.message) ? err.message : 'تعذّر رفع الملف';
        } finally {
          saveBtn.disabled = false;
          fileInp.value = '';
        }
      });
    }

    card.querySelectorAll('[data-cb-fyear]').forEach(function (fb) {
      fb.addEventListener('click', function () {
        state.adminFilterYear = fb.getAttribute('data-cb-fyear');
        card.querySelectorAll('[data-cb-fyear]').forEach(function (x) { x.classList.toggle('active', x === fb); });
        renderAdminList();
      });
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var title = (document.getElementById('iaCbTitleInput').value || '').trim();
      var url = (document.getElementById('iaCbUrlInput').value || '').trim();
      var facId = document.getElementById('iaCbFacInput').value || 'arabic';
      var yearId = document.getElementById('iaCbYearInput').value || 'y1';
      var subject = (document.getElementById('iaCbSubjectInput').value || '').trim();
      var desc = (document.getElementById('iaCbDescInput').value || '').trim();

      if (!title || !url) {
        statusEl.textContent = 'من فضلك اكتب اسم الكتاب ورابط الملف.';
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = 'جاري الحفظ...';
      statusEl.textContent = '';

      try {
        var latest = await fetchBooks();
        var next = latest.slice();
        if (state.editingId) {
          next = next.map(function (b) {
            if (String(b.id) === String(state.editingId)) {
              return { id: b.id, facultyId: facId, yearId: yearId, title: title, subject: subject, url: url, desc: desc, updatedAt: Date.now() };
            }
            return b;
          });
        } else {
          next.unshift({
            id: 'cb-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            facultyId: facId,
            yearId: yearId,
            title: title,
            subject: subject,
            url: url,
            desc: desc,
            createdAt: Date.now()
          });
        }
        await saveBooks(next);
        statusEl.textContent = state.editingId ? 'تم تعديل الكتاب بنجاح ✓' : 'تمت إضافة الكتاب بنجاح ✓';
        resetForm();
        renderAdminList();
      } catch (err) {
        statusEl.textContent = err && err.message ? err.message : 'حدث خطأ أثناء الحفظ';
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = state.editingId ? 'حفظ التعديل' : 'إضافة الكتاب';
      }
    });

    fetchBooks().then(renderAdminList);
  }

  function renderAdminList() {
    var box = document.getElementById('iaCbAdminList');
    var totalEl = document.getElementById('iaCbAdminTotal');
    if (totalEl) totalEl.textContent = formatCount(state.books.length);
    if (!box) return;

    var fac = FACULTIES[0];
    var yearLabel = function (yid) {
      var y = fac.years.find(function (x) { return x.id === yid; });
      return y ? y.name : 'الفرقة الأولى';
    };

    var list = state.books.filter(function (b) {
      return state.adminFilterYear === 'all' || (b.yearId || 'y1') === state.adminFilterYear;
    });

    if (!list.length) {
      box.innerHTML = '<div style="text-align:center;padding:18px;font-size:12px;color:var(--muted,#7A6369);border:1px dashed var(--border,#E5D7CC);border-radius:12px;">لا توجد كتب مضافة هنا بعد.</div>';
      return;
    }

    box.innerHTML = list.map(function (b) {
      return [
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid var(--border,#E5D7CC);background:var(--surface-alt,#FAF5F0);flex-wrap:wrap;">',
        '  <div style="min-width:0;flex:1;">',
        '    <div style="font-size:13px;font-weight:900;">' + esc(b.title) + '</div>',
        '    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;font-size:10.5px;color:var(--muted,#7A6369);">',
        '      <span class="ia-cb-badge">' + esc(yearLabel(b.yearId)) + '</span>',
        (b.subject ? '      <span class="ia-cb-badge">' + esc(b.subject) + '</span>' : ''),
        '    </div>',
        '  </div>',
        '  <div style="display:flex;gap:6px;flex-shrink:0;">',
        '    <button type="button" class="ia-cb-filter-pill" data-cb-edit="' + esc(b.id) + '">تعديل</button>',
        '    <button type="button" class="ia-cb-filter-pill" style="color:#9B1C2E;border-color:rgba(155,28,46,.3);" data-cb-del="' + esc(b.id) + '">حذف</button>',
        '  </div>',
        '</div>'
      ].join('');
    }).join('');

    box.querySelectorAll('[data-cb-edit]').forEach(function (eb) {
      eb.addEventListener('click', function () {
        var found = state.books.find(function (x) { return String(x.id) === String(eb.getAttribute('data-cb-edit')); });
        if (!found) return;
        state.editingId = found.id;
        document.getElementById('iaCbFacInput').value = found.facultyId || 'arabic';
        document.getElementById('iaCbYearInput').value = found.yearId || 'y1';
        document.getElementById('iaCbTitleInput').value = found.title || '';
        document.getElementById('iaCbSubjectInput').value = found.subject || '';
        document.getElementById('iaCbUrlInput').value = found.url || '';
        document.getElementById('iaCbDescInput').value = found.desc || '';
        document.getElementById('iaCbSaveBtn').textContent = 'حفظ التعديل';
        document.getElementById('iaCbCancelEditBtn').style.display = 'inline-flex';
        document.getElementById('iaCbAdminForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    box.querySelectorAll('[data-cb-del]').forEach(function (db) {
      db.addEventListener('click', async function () {
        var id = db.getAttribute('data-cb-del');
        var found = state.books.find(function (x) { return String(x.id) === String(id); });
        if (!found) return;
        if (!confirm('متأكد إنك عايز تحذف كتاب «' + found.title + '»؟')) return;
        db.disabled = true;
        try {
          var latest = await fetchBooks();
          var next = latest.filter(function (x) { return String(x.id) !== String(id); });
          await saveBooks(next);
          renderAdminList();
          showToast('تم حذف الكتاب ✓');
        } catch (err) {
          showToast('تعذّر حذف الكتاب');
        } finally {
          db.disabled = false;
        }
      });
    });
  }

  function bindHomeButton() {
    var btn = document.getElementById('homeOpenCollegeBooksBtn');
    if (btn && !btn.__iaCbBound) {
      btn.__iaCbBound = true;
      btn.addEventListener('click', openStudentModal);
    }
  }

  function init() {
    injectStyles();
    if (IS_ADMIN) {
      injectAdminSection();
    } else {
      bindHomeButton();
      state.books = readCache();
      updateHomeCountBadge();
      fetchBooks().then(function (list) {
        try {
          var bp = new URLSearchParams(window.location.search).get('book');
          if (bp && Array.isArray(list)) {
            var hit = list.find(function (x) { return String(x.id) === String(bp); });
            if (hit) {
              ensureStudentModal();
              state.selectedFacultyId = hit.facultyId || 'arabic';
              state.selectedYearId = hit.yearId || 'y1';
              state.activeBook = hit;
              state.step = 'viewer';
              document.getElementById('iaCollegeBooksModal').classList.add('open');
              renderStudentModal();
            }
          }
        } catch (e) {}
      });
    }
  }

  function openArabicYearsDirectly() {
    ensureStudentModal();
    state.selectedFacultyId = 'arabic';
    state.selectedYearId = null;
    state.activeBook = null;
    state.step = 'years';
    document.getElementById('iaCollegeBooksModal').classList.add('open');
    renderStudentModal();
    fetchBooks(false).then(function () {
      updateArabicFolderCardCount();
      if (document.getElementById('iaCollegeBooksModal').classList.contains('open')) renderStudentModal();
    });
  }

  function updateArabicFolderCardCount() {
    var btn = document.getElementById('openArabicFacultyFolderBtn');
    if (!btn) return;
    var count = (Array.isArray(state.books) ? state.books : []).filter(function (b) { return (b.facultyId || 'arabic') === 'arabic'; }).length;
    // Update truncated subtitle cleanly
    var ps = btn.querySelectorAll('p, div, span');
    ps.forEach(function (el) {
      if (el.children.length === 0) {
        var t = (el.textContent || '').trim();
        if (t.indexOf('جامعة الأزهر') !== -1) el.textContent = '4 فرق · اضغط لاختيار الفرقة وعرض الكتب PDF';
        if (t === '0 ملف' || /^\d+ ملف$/.test(t) || /^\d+ كتاب$/.test(t)) el.textContent = count + (count === 1 ? ' كتاب PDF' : ' كتب PDF');
        if (t === '8 مواد دراسية') el.textContent = '4 فرق دراسية';
      }
    });
  }

  function bindArabicFolderBtn() {
    var btn = document.getElementById('openArabicFacultyFolderBtn');
    if (!btn || btn.dataset.iaYearsWired) return;
    btn.dataset.iaYearsWired = '1';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      openArabicYearsDirectly();
    }, true);
    updateArabicFolderCardCount();
  }

  setTimeout(bindArabicFolderBtn, 150);
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(bindArabicFolderBtn, 200);
    setTimeout(updateArabicFolderCardCount, 900);
  });

  window.__iaOpenArabicYears = openArabicYearsDirectly;
  window.__iaOpenCollegeBooks = openStudentModal;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
