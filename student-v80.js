/* ابن الأزهر — Student Platform Expansion (v80 Phase 2)
 * Real, Supabase-connected modules:
 * 1) الملف الأكاديمي ولوحة الإنجاز
 * 2) بنك الأسئلة والامتحانات التفاعلية
 * 3) المجتمع الأزهري وتبادل الملخصات
 */
(function () {
  'use strict';

  var SUBJECTS = [
    'النحو', 'الصرف', 'البلاغة (علم المعاني)', 'الأصوات والتجويد',
    'النصوص الأدبية', 'التفسير', 'الفقه', 'القرآن الكريم'
  ];

  var BUILTIN_QUESTIONS = [
    { q: 'ما علامة رفع جمع المذكر السالم؟', opts: ['الضمة', 'الواو', 'الألف', 'ثبوت النون'], ans: 1, subject: 'النحو', exp: 'يُرفع جمع المذكر السالم بالواو ويُنصب ويُجر بالياء.' },
    { q: 'ما الميزان الصرفي لكلمة «استخرج»؟', opts: ['افتعَل', 'استفعَل', 'انفعَل', 'تفَعَّل'], ans: 1, subject: 'الصرف', exp: 'الأصل (خرج) على وزن (فعل) فزيادة الألف والسين والتاء تعطي (استفعل).' },
    { q: 'من مباحث علم المعاني في البلاغة:', opts: ['التشبيه والاستعارة', 'الجناس والطباق', 'الخبر والإنشاء', 'السجع'], ans: 2, subject: 'البلاغة (علم المعاني)', exp: 'الخبر والإنشاء من أهم أبواب علم المعاني.' },
    { q: 'كم عدد مخارج الحروف العامة عند الخليل وابن الجزري؟', opts: ['3 مخارج', '5 مخارج', '7 مخارج', '10 مخارج'], ans: 1, subject: 'الأصوات والتجويد', exp: 'المخارج العامة خمسة: الجوف، الحلق، اللسان، الشفتان، الخيشوم.' },
    { q: 'ما أعلى مراتب التفسير بالمأثور؟', opts: ['تفسير القرآن بالقرآن', 'الرأي المجرد', 'القياس اللغوي فقط', 'الإسرائيليات'], ans: 0, subject: 'التفسير', exp: 'أصح طرق التفسير وأعلاها تفسير القرآن بالقرآن.' },
    { q: 'تفعيلة بحر المتقارب هي:', opts: ['فعولن', 'فاعلن', 'متفاعلن', 'مفاعيلن'], ans: 0, subject: 'النصوص الأدبية', exp: 'بحر المتقارب يقوم على تكرار تفعيلة (فعولن).' }
  ];

  var state = {
    tab: 'profile',
    subjectFilter: 'الكل',
    communityFilter: 'الكل',
    quizIdx: 0,
    quizSelected: null,
    quizScore: 0,
    quizDone: false,
    questions: BUILTIN_QUESTIONS.slice(),
    posts: [],
    loadingPosts: false,
    msg: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeUrl(u) {
    if (!u) return '';
    var s = String(u).trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }

  function loadProfile() {
    try {
      var raw = localStorage.getItem('ia_academic_profile_v80');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      name: '',
      year: 'الفرقة الأولى',
      goal: 'إتمام مراجعة المواد الأساسية أسبوعياً',
      completed: {}
    };
  }

  function saveProfile(p) {
    try { localStorage.setItem('ia_academic_profile_v80', JSON.stringify(p)); } catch (e) {}
  }

  function loadQuizStats() {
    try {
      var raw = localStorage.getItem('ia_quiz_stats_v80');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { attempts: 0, bestPct: 0, totalCorrect: 0 };
  }

  function saveQuizStats(st) {
    try { localStorage.setItem('ia_quiz_stats_v80', JSON.stringify(st)); } catch (e) {}
  }

  async function loadAdminQuestions() {
    try {
      if (!window.__iaKvGet) return;
      var main = await window.__iaKvGet('main', {});
      var raw = (main && (main.quiz || main.questions || main.quizzes)) || [];
      if (!Array.isArray(raw) || !raw.length) return;
      var mapped = raw.map(function (q) {
        var opts = q.opts || q.options || q.choices || [];
        if (!q.q && !q.question) return null;
        if (!Array.isArray(opts) || opts.length < 2) return null;
        return {
          q: String(q.q || q.question),
          opts: opts.map(String),
          ans: Number(q.ans != null ? q.ans : (q.correct != null ? q.correct : 0)),
          subject: String(q.subject || q.course || 'عام'),
          exp: String(q.exp || q.explanation || '')
        };
      }).filter(Boolean);
      state.questions = mapped.concat(BUILTIN_QUESTIONS);
    } catch (e) {}
  }

  async function loadPosts() {
    state.loadingPosts = true;
    renderBody();
    try {
      var remote = window.__iaKvGet ? await window.__iaKvGet('community_posts', []) : [];
      state.posts = Array.isArray(remote) ? remote : [];
    } catch (e) {
      state.posts = [];
      state.msg = 'تعذّر تحميل منشورات المجتمع مؤقتاً.';
    }
    state.loadingPosts = false;
    renderBody();
  }

  function filteredQuestions() {
    if (state.subjectFilter === 'الكل') return state.questions;
    return state.questions.filter(function (q) { return q.subject === state.subjectFilter; });
  }

  function renderProfile() {
    var p = loadProfile();
    var stats = loadQuizStats();
    var doneCount = Object.keys(p.completed || {}).filter(function (k) { return p.completed[k]; }).length;
    var pct = Math.round((doneCount / SUBJECTS.length) * 100);
    return '' +
      '<div class="iav80-card">' +
        '<div class="iav80-card-h">الملف الأكاديمي — كلية اللغة العربية</div>' +
        '<div class="iav80-grid2">' +
          '<input id="iav80Name" class="iav80-inp" placeholder="اسمك (اختياري)" value="' + esc(p.name) + '" />' +
          '<select id="iav80Year" class="iav80-inp">' +
            ['الفرقة الأولى', 'الفرقة الثانية', 'الفرقة الثالثة', 'الفرقة الرابعة'].map(function (y) {
              return '<option ' + (p.year === y ? 'selected' : '') + '>' + y + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<input id="iav80Goal" class="iav80-inp" style="margin-top:8px;" placeholder="هدفك الأسبوعي في المذاكرة" value="' + esc(p.goal) + '" />' +
        '<button class="iav80-btn" id="iav80SaveProfileBtn" style="margin-top:8px;">حفظ الملف الأكاديمي</button>' +
      '</div>' +
      '<div class="iav80-kpis">' +
        '<div class="iav80-kpi"><strong>' + pct + '%</strong><span>إنجاز المواد</span></div>' +
        '<div class="iav80-kpi"><strong>' + stats.attempts + '</strong><span>امتحانات مكتملة</span></div>' +
        '<div class="iav80-kpi"><strong>' + stats.bestPct + '%</strong><span>أفضل نتيجة</span></div>' +
      '</div>' +
      '<div class="iav80-card">' +
        '<div class="iav80-card-h">متابعة تقدمك في المواد (' + doneCount + ' / ' + SUBJECTS.length + ')</div>' +
        '<div class="iav80-bar"><div style="width:' + pct + '%;"></div></div>' +
        '<div class="iav80-sublist">' +
          SUBJECTS.map(function (s) {
            var checked = p.completed && p.completed[s];
            return '<label class="iav80-chk">' +
              '<input type="checkbox" data-sub="' + esc(s) + '" ' + (checked ? 'checked' : '') + ' />' +
              '<span>' + esc(s) + '</span>' +
            '</label>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  function renderQuiz() {
    var list = filteredQuestions();
    var subjects = ['الكل'].concat(Array.from(new Set(state.questions.map(function (q) { return q.subject; }))));
    var filterHtml = '<div class="iav80-chips">' + subjects.map(function (s) {
      return '<button class="iav80-chip ' + (state.subjectFilter === s ? 'active' : '') + '" data-qsub="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('') + '</div>';

    if (!list.length) {
      return filterHtml + '<div class="iav80-card">لا توجد أسئلة في هذا التصنيف حالياً.</div>';
    }

    if (state.quizDone) {
      var pct = Math.round((state.quizScore / list.length) * 100);
      return filterHtml +
        '<div class="iav80-card" style="text-align:center;">' +
          '<div class="iav80-card-h">نتيجتك في الاختبار</div>' +
          '<div style="font-size:32px;font-weight:900;color:#F3DC93;">' + state.quizScore + ' / ' + list.length + ' (' + pct + '%)</div>' +
          '<button class="iav80-btn" id="iav80RestartQuiz" style="margin-top:12px;">إعادة الاختبار</button>' +
        '</div>';
    }

    var item = list[state.quizIdx] || list[0];
    return filterHtml +
      '<div class="iav80-card">' +
        '<div class="iav80-muted">سؤال ' + (state.quizIdx + 1) + ' من ' + list.length + ' · ' + esc(item.subject) + '</div>' +
        '<div style="font-size:15px;font-weight:800;margin:8px 0 12px;">' + esc(item.q) + '</div>' +
        '<div class="iav80-opts">' +
          item.opts.map(function (o, idx) {
            var cls = 'iav80-opt';
            if (state.quizSelected !== null) {
              if (idx === item.ans) cls += ' right';
              else if (idx === state.quizSelected) cls += ' wrong';
            }
            return '<button class="' + cls + '" data-opt="' + idx + '">' + esc(o) + '</button>';
          }).join('') +
        '</div>' +
        (state.quizSelected !== null && item.exp ? '<div class="iav80-exp">' + esc(item.exp) + '</div>' : '') +
        (state.quizSelected !== null ? '<button class="iav80-btn" id="iav80NextQuiz" style="margin-top:10px;">' + (state.quizIdx + 1 < list.length ? 'السؤال التالي ←' : 'عرض النتيجة') + '</button>' : '') +
      '</div>';
  }

  function renderCommunity() {
    var cats = ['الكل', 'ملخص', 'سؤال', 'نصيحة', 'امتحان'];
    var filtered = state.communityFilter === 'الكل' ? state.posts : state.posts.filter(function (p) { return p.cat === state.communityFilter; });
    return '' +
      '<div class="iav80-card">' +
        '<div class="iav80-card-h">شارك ملخصاً أو سؤالاً مع طلاب الأزهر</div>' +
        '<div class="iav80-grid2">' +
          '<input id="iav80PostAuthor" class="iav80-inp" placeholder="اسمك / لقبك" value="' + esc(loadProfile().name) + '" />' +
          '<select id="iav80PostCat" class="iav80-inp">' +
            ['ملخص', 'سؤال', 'نصيحة', 'امتحان'].map(function (c) { return '<option>' + c + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<textarea id="iav80PostText" class="iav80-inp" style="margin-top:8px;min-height:66px;" placeholder="اكتب سؤالك أو نصيحتك أو وصف الملخص..."></textarea>' +
        '<input id="iav80PostLink" class="iav80-inp" style="margin-top:8px;" placeholder="رابط الملخص إن وجد (https://...)" />' +
        '<button class="iav80-btn" id="iav80PublishPost" style="margin-top:8px;">نشر في المجتمع الأزهري</button>' +
      '</div>' +
      '<div class="iav80-chips">' + cats.map(function (c) {
        return '<button class="iav80-chip ' + (state.communityFilter === c ? 'active' : '') + '" data-ccat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div>' +
      (state.loadingPosts ? '<div class="iav80-card iav80-muted" style="text-align:center;">جاري تحميل المشاركات من Supabase...</div>' :
        (filtered.length ? filtered.map(function (post, idx) {
          var url = safeUrl(post.link);
          return '<div class="iav80-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;opacity:.8;">' +
              '<strong>' + esc(post.author || 'طالب أزهري') + '</strong>' +
              '<span class="iav80-pill">' + esc(post.cat || 'مشاركة') + '</span>' +
            '</div>' +
            '<div style="margin:7px 0;font-size:13.5px;line-height:1.55;">' + esc(post.text) + '</div>' +
            (url ? '<a class="iav80-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">فتح الرابط المرفق ↗</a>' : '') +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11px;opacity:.7;">' +
              '<span>' + esc((post.ts || '').slice(0, 10)) + '</span>' +
              '<button class="iav80-like" data-like="' + esc(post.id || idx) + '">❤ ' + Number(post.likes || 0) + '</button>' +
            '</div>' +
          '</div>';
        }).join('') : '<div class="iav80-card iav80-muted">لا توجد مشاركات في هذا القسم بعد — كن أول من يشارك!</div>'));
  }

  function bindEvents(body) {
    var saveP = body.querySelector('#iav80SaveProfileBtn');
    if (saveP) {
      saveP.onclick = function () {
        var p = loadProfile();
        p.name = (body.querySelector('#iav80Name').value || '').trim().slice(0, 40);
        p.year = body.querySelector('#iav80Year').value;
        p.goal = (body.querySelector('#iav80Goal').value || '').trim().slice(0, 120);
        saveProfile(p);
        state.msg = 'تم حفظ ملفك الأكاديمي ✅';
        renderBody();
      };
    }
    body.querySelectorAll('[data-sub]').forEach(function (chk) {
      chk.onchange = function () {
        var p = loadProfile();
        p.completed = p.completed || {};
        p.completed[chk.getAttribute('data-sub')] = chk.checked;
        saveProfile(p);
        renderBody();
      };
    });

    body.querySelectorAll('[data-qsub]').forEach(function (btn) {
      btn.onclick = function () {
        state.subjectFilter = btn.getAttribute('data-qsub');
        state.quizIdx = 0; state.quizSelected = null; state.quizScore = 0; state.quizDone = false;
        renderBody();
      };
    });
    body.querySelectorAll('[data-opt]').forEach(function (btn) {
      btn.onclick = function () {
        if (state.quizSelected !== null) return;
        var list = filteredQuestions();
        var item = list[state.quizIdx];
        var pick = Number(btn.getAttribute('data-opt'));
        state.quizSelected = pick;
        if (pick === item.ans) state.quizScore += 1;
        renderBody();
      };
    });
    var nextQ = body.querySelector('#iav80NextQuiz');
    if (nextQ) {
      nextQ.onclick = function () {
        var list = filteredQuestions();
        if (state.quizIdx + 1 < list.length) {
          state.quizIdx += 1;
          state.quizSelected = null;
        } else {
          state.quizDone = true;
          var pct = Math.round((state.quizScore / list.length) * 100);
          var st = loadQuizStats();
          st.attempts += 1;
          st.totalCorrect += state.quizScore;
          if (pct > st.bestPct) st.bestPct = pct;
          saveQuizStats(st);
        }
        renderBody();
      };
    }
    var restQ = body.querySelector('#iav80RestartQuiz');
    if (restQ) {
      restQ.onclick = function () {
        state.quizIdx = 0; state.quizSelected = null; state.quizScore = 0; state.quizDone = false;
        renderBody();
      };
    }

    body.querySelectorAll('[data-ccat]').forEach(function (btn) {
      btn.onclick = function () {
        state.communityFilter = btn.getAttribute('data-ccat');
        renderBody();
      };
    });

    var pubBtn = body.querySelector('#iav80PublishPost');
    if (pubBtn) {
      pubBtn.onclick = async function () {
        var author = (body.querySelector('#iav80PostAuthor').value || '').trim().slice(0, 40) || 'طالب أزهري';
        var cat = body.querySelector('#iav80PostCat').value;
        var text = (body.querySelector('#iav80PostText').value || '').trim().slice(0, 500);
        var link = safeUrl(body.querySelector('#iav80PostLink').value);
        if (text.length < 4) {
          state.msg = 'اكتب نص المشاركة أولاً (4 أحرف على الأقل).';
          return renderBody();
        }
        var post = {
          id: 'p_' + Date.now(),
          author: author,
          cat: cat,
          text: text,
          link: link,
          likes: 0,
          ts: new Date().toISOString()
        };
        try {
          var next = [post].concat(state.posts).slice(0, 100);
          if (window.__iaKvSet) await window.__iaKvSet('community_posts', next);
          state.posts = next;
          state.msg = 'تم نشر مشاركتك بنجاح ✅';
        } catch (e) {
          state.msg = 'تعذّر النشر: ' + (e.message || e);
        }
        renderBody();
      };
    }

    body.querySelectorAll('[data-like]').forEach(function (btn) {
      btn.onclick = async function () {
        var id = btn.getAttribute('data-like');
        var hit = state.posts.find(function (p, i) { return String(p.id || i) === id; });
        if (!hit) return;
        hit.likes = Number(hit.likes || 0) + 1;
        try { if (window.__iaKvSet) await window.__iaKvSet('community_posts', state.posts); } catch (e) {}
        renderBody();
      };
    });
  }

  function renderBody() {
    var body = document.getElementById('iav80Body');
    if (!body) return;
    document.querySelectorAll('.iav80-tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-tab') === state.tab);
    });
    var msgHtml = state.msg ? '<div class="iav80-msg">' + esc(state.msg) + '</div>' : '';
    var html = '';
    if (state.tab === 'profile') html = renderProfile();
    else if (state.tab === 'quiz') html = renderQuiz();
    else if (state.tab === 'community') html = renderCommunity();
    body.innerHTML = msgHtml + html;
    bindEvents(body);
  }

  function injectStyles() {
    if (document.getElementById('iav80Styles')) return;
    var st = document.createElement('style');
    st.id = 'iav80Styles';
    st.textContent =
      '#iav80LaunchRow{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0;}' +
      '.iav80-launch{background:rgba(21,16,19,0.9);color:#F5EFE6;border:1px solid rgba(212,175,55,0.28);border-radius:14px;padding:10px 8px;text-align:center;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:flex;flex-direction:column;gap:4px;align-items:center;}' +
      '.iav80-launch span:first-child{font-size:16px;}' +
      '#iav80Modal{position:fixed;inset:0;z-index:9998;background:rgba(10,8,10,.8);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:10px;direction:rtl;font-family:inherit;}' +
      '#iav80Modal.open{display:flex;}' +
      '.iav80-shell{width:100%;max-width:680px;max-height:90vh;background:#110D10;color:#F5EFE6;border:1px solid rgba(212,175,55,.25);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;}' +
      '.iav80-head{background:linear-gradient(135deg,#4A1422,#240A11);padding:13px 15px;display:flex;justify-content:space-between;align-items:center;}' +
      '.iav80-title{font-weight:800;font-size:15px;color:#F3DC93;}' +
      '.iav80-close{background:rgba(255,255,255,.1);color:#fff;border:none;border-radius:9px;padding:6px 11px;cursor:pointer;font-weight:700;}' +
      '.iav80-tabs{display:flex;gap:6px;padding:9px 12px;border-bottom:1px solid rgba(255,255,255,.08);background:#161114;overflow-x:auto;}' +
      '.iav80-tab{background:rgba(255,255,255,.05);color:#ddd;border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:6px 13px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;}' +
      '.iav80-tab.active{background:#5B1A2A;color:#F3DC93;border-color:rgba(212,175,55,.5);}' +
      '#iav80Body{padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;}' +
      '.iav80-card{background:#181316;border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:12px;}' +
      '.iav80-card-h{font-size:13px;font-weight:800;color:#F3DC93;margin-bottom:8px;}' +
      '.iav80-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;}' +
      '.iav80-inp{width:100%;box-sizing:border-box;background:#0F0B0E;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:9px 10px;font-size:12.5px;font-family:inherit;}' +
      '.iav80-btn{width:100%;background:linear-gradient(135deg,#5B1A2A,#7C243A);color:#F3DC93;border:1px solid rgba(212,175,55,.45);border-radius:10px;padding:9px 12px;font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit;}' +
      '.iav80-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}' +
      '.iav80-kpi{background:#181316;border:1px solid rgba(255,255,255,.08);border-top:2px solid #D4AF37;border-radius:12px;padding:10px;text-align:center;}' +
      '.iav80-kpi strong{display:block;font-size:18px;color:#F3DC93;}' +
      '.iav80-kpi span{font-size:10.5px;opacity:.75;}' +
      '.iav80-bar{height:8px;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden;margin-bottom:10px;}' +
      '.iav80-bar>div{height:100%;background:linear-gradient(90deg,#C94A67,#D4AF37);transition:width .3s;}' +
      '.iav80-sublist{display:grid;grid-template-columns:1fr 1fr;gap:7px;}' +
      '.iav80-chk{display:flex;align-items:center;gap:6px;font-size:12px;background:rgba(255,255,255,.04);padding:7px 9px;border-radius:9px;}' +
      '.iav80-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;}' +
      '.iav80-chip{background:rgba(255,255,255,.06);color:#ddd;border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:5px 11px;font-size:11.5px;white-space:nowrap;cursor:pointer;}' +
      '.iav80-chip.active{background:#5B1A2A;color:#F3DC93;border-color:rgba(212,175,55,.45);}' +
      '.iav80-opts{display:flex;flex-direction:column;gap:7px;}' +
      '.iav80-opt{text-align:right;background:rgba(255,255,255,.05);color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:9px 11px;font-size:13px;cursor:pointer;font-family:inherit;}' +
      '.iav80-opt.right{background:rgba(16,185,129,.22);border-color:#10B981;color:#A7F3D0;}' +
      '.iav80-opt.wrong{background:rgba(239,68,68,.22);border-color:#EF4444;color:#FCA5A5;}' +
      '.iav80-exp{margin-top:9px;padding:8px 10px;background:rgba(212,175,55,.12);border-radius:10px;font-size:12px;color:#F3DC93;}' +
      '.iav80-pill{background:rgba(212,175,55,.16);color:#F3DC93;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:700;}' +
      '.iav80-link{display:inline-block;color:#93C5FD;font-size:12px;text-decoration:none;font-weight:700;}' +
      '.iav80-like{background:rgba(255,255,255,.07);color:#FCA5A5;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:3px 10px;cursor:pointer;font-size:11.5px;}' +
      '.iav80-muted{font-size:12px;opacity:.72;}' +
      '.iav80-msg{padding:8px 11px;background:rgba(16,185,129,.16);color:#6EE7B7;border-radius:10px;font-size:12px;font-weight:700;}';
    document.head.appendChild(st);
  }

  function openHub(tab) {
    var modal = document.getElementById('iav80Modal');
    if (!modal) return;
    state.tab = tab || 'profile';
    state.msg = '';
    modal.classList.add('open');
    renderBody();
    if (tab === 'quiz') loadAdminQuestions().then(renderBody);
    if (tab === 'community') loadPosts();
  }

  function mount() {
    if (document.getElementById('iav80Modal')) return;
    injectStyles();

    var anchor = document.getElementById('iaStudentFoldersHost') || document.getElementById('view-home');
    if (anchor) {
      var row = document.createElement('div');
      row.id = 'iav80LaunchRow';
      row.innerHTML =
        '<button type="button" class="iav80-launch" data-open="profile"><span>🎓</span><span>ملفي الأكاديمي</span></button>' +
        '<button type="button" class="iav80-launch" data-open="quiz"><span>📝</span><span>بنك الأسئلة</span></button>' +
        '<button type="button" class="iav80-launch" data-open="community"><span>🤝</span><span>المجتمع الأزهري</span></button>';
      if (anchor.id === 'view-home') anchor.appendChild(row);
      else anchor.parentNode.insertBefore(row, anchor);
      row.querySelectorAll('[data-open]').forEach(function (b) {
        b.onclick = function () { openHub(b.getAttribute('data-open')); };
      });
    }

    var modal = document.createElement('div');
    modal.id = 'iav80Modal';
    modal.innerHTML =
      '<div class="iav80-shell">' +
        '<div class="iav80-head">' +
          '<div class="iav80-title">منظومة الطالب المتقدمة — v80</div>' +
          '<button class="iav80-close" id="iav80Close">إغلاق</button>' +
        '</div>' +
        '<div class="iav80-tabs">' +
          '<button class="iav80-tab active" data-tab="profile">الملف الأكاديمي</button>' +
          '<button class="iav80-tab" data-tab="quiz">بنك الأسئلة</button>' +
          '<button class="iav80-tab" data-tab="community">المجتمع الأزهري</button>' +
        '</div>' +
        '<div id="iav80Body"></div>' +
      '</div>';
    document.body.appendChild(modal);

    modal.querySelector('#iav80Close').onclick = function () { modal.classList.remove('open'); };
    modal.onclick = function (e) { if (e.target === modal) modal.classList.remove('open'); };
    modal.querySelectorAll('.iav80-tab').forEach(function (t) {
      t.onclick = function () { openHub(t.getAttribute('data-tab')); };
    });
  }

  window.IA_STUDENT_V80 = { open: openHub };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
