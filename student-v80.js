/* ابن الأزهر — Complete Student Platform Suite (v80 Final)
 * Live Supabase-connected modules:
 * 1) الملف الأكاديمي ولوحة الإنجاز
 * 2) بنك الأسئلة والامتحانات التفاعلية
 * 3) المجتمع الأزهري وتبادل الملخصات (community_posts)
 * 4) مجموعات المذاكرة (study_groups)
 * 5) الإشعارات الحية (notifications_feed)
 * 6) الدعم والشكاوى (support_tickets)
 * 7) ملاحظاتي السريعة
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
    quizIdx: 0, quizSelected: null, quizScore: 0, quizDone: false,
    questions: BUILTIN_QUESTIONS.slice(),
    posts: [], groups: [], notifs: [], tickets: [],
    loading: false,
    msg: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function safeUrl(u) {
    if (!u) return '';
    var s = String(u).trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }

  function lsGet(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function loadProfile() { return lsGet('ia_academic_profile_v80', { name: '', year: 'الفرقة الأولى', goal: 'إتمام مراجعة المواد الأساسية أسبوعياً', completed: {} }); }
  function loadQuizStats() { return lsGet('ia_quiz_stats_v80', { attempts: 0, bestPct: 0, totalCorrect: 0 }); }
  function loadNotes() { return lsGet('ia_notes_v80', []); }

  async function loadAdminQuestions() {
    try {
      if (!window.__iaKvGet) return;
      var main = await window.__iaKvGet('main', {});
      var raw = (main && (main.quiz || main.questions || main.quizzes)) || [];
      if (!Array.isArray(raw) || !raw.length) return;
      var mapped = raw.map(function (q) {
        var opts = q.opts || q.options || q.choices || [];
        if ((!q.q && !q.question) || !Array.isArray(opts) || opts.length < 2) return null;
        return {
          q: String(q.q || q.question), opts: opts.map(String),
          ans: Number(q.ans != null ? q.ans : (q.correct != null ? q.correct : 0)),
          subject: String(q.subject || q.course || 'عام'),
          exp: String(q.exp || q.explanation || '')
        };
      }).filter(Boolean);
      state.questions = mapped.concat(BUILTIN_QUESTIONS);
    } catch (e) {}
  }

  async function loadRemoteKey(key, targetProp) {
    state.loading = true; renderBody();
    try {
      var val = window.__iaKvGet ? await window.__iaKvGet(key, []) : [];
      state[targetProp] = Array.isArray(val) ? val : [];
    } catch (e) {
      state[targetProp] = [];
      state.msg = 'تعذّر الاتصال مؤقتاً بـ Supabase.';
    }
    state.loading = false; renderBody();
  }

  function filteredQuestions() {
    return state.subjectFilter === 'الكل' ? state.questions : state.questions.filter(function (q) { return q.subject === state.subjectFilter; });
  }

  function renderProfile() {
    var p = loadProfile(), stats = loadQuizStats();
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
        '<div class="iav80-kpi"><strong>' + stats.attempts + '</strong><span>امتحانات</span></div>' +
        '<div class="iav80-kpi"><strong>' + stats.bestPct + '%</strong><span>أفضل نتيجة</span></div>' +
      '</div>' +
      '<div class="iav80-card">' +
        '<div class="iav80-card-h">تقدمك في المواد (' + doneCount + ' / ' + SUBJECTS.length + ')</div>' +
        '<div class="iav80-bar"><div style="width:' + pct + '%;"></div></div>' +
        '<div class="iav80-sublist">' +
          SUBJECTS.map(function (s) {
            return '<label class="iav80-chk"><input type="checkbox" data-sub="' + esc(s) + '" ' + (p.completed && p.completed[s] ? 'checked' : '') + ' /><span>' + esc(s) + '</span></label>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  function renderQuiz() {
    var list = filteredQuestions();
    var subjects = ['الكل'].concat(Array.from(new Set(state.questions.map(function (q) { return q.subject; }))));
    var fHtml = '<div class="iav80-chips">' + subjects.map(function (s) {
      return '<button class="iav80-chip ' + (state.subjectFilter === s ? 'active' : '') + '" data-qsub="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('') + '</div>';
    if (!list.length) return fHtml + '<div class="iav80-card">لا توجد أسئلة في هذا التصنيف حالياً.</div>';
    if (state.quizDone) {
      var pct = Math.round((state.quizScore / list.length) * 100);
      return fHtml + '<div class="iav80-card" style="text-align:center;"><div class="iav80-card-h">نتيجتك</div><div style="font-size:30px;font-weight:900;color:#F3DC93;">' + state.quizScore + ' / ' + list.length + ' (' + pct + '%)</div><button class="iav80-btn" id="iav80RestartQuiz" style="margin-top:12px;">إعادة الاختبار</button></div>';
    }
    var item = list[state.quizIdx] || list[0];
    return fHtml + '<div class="iav80-card">' +
      '<div class="iav80-muted">سؤال ' + (state.quizIdx + 1) + ' من ' + list.length + ' · ' + esc(item.subject) + '</div>' +
      '<div style="font-size:15px;font-weight:800;margin:8px 0 12px;">' + esc(item.q) + '</div>' +
      '<div class="iav80-opts">' + item.opts.map(function (o, idx) {
        var cls = 'iav80-opt';
        if (state.quizSelected !== null) { if (idx === item.ans) cls += ' right'; else if (idx === state.quizSelected) cls += ' wrong'; }
        return '<button class="' + cls + '" data-opt="' + idx + '">' + esc(o) + '</button>';
      }).join('') + '</div>' +
      (state.quizSelected !== null && item.exp ? '<div class="iav80-exp">' + esc(item.exp) + '</div>' : '') +
      (state.quizSelected !== null ? '<button class="iav80-btn" id="iav80NextQuiz" style="margin-top:10px;">' + (state.quizIdx + 1 < list.length ? 'السؤال التالي ←' : 'عرض النتيجة') + '</button>' : '') +
    '</div>';
  }

  function renderCommunity() {
    var cats = ['الكل', 'ملخص', 'سؤال', 'نصيحة', 'امتحان'];
    var filtered = state.communityFilter === 'الكل' ? state.posts : state.posts.filter(function (p) { return p.cat === state.communityFilter; });
    return '<div class="iav80-card">' +
      '<div class="iav80-card-h">شارك ملخصاً أو سؤالاً</div>' +
      '<div class="iav80-grid2">' +
        '<input id="iav80PostAuthor" class="iav80-inp" placeholder="اسمك / لقبك" value="' + esc(loadProfile().name) + '" />' +
        '<select id="iav80PostCat" class="iav80-inp">' + ['ملخص', 'سؤال', 'نصيحة', 'امتحان'].map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select>' +
      '</div>' +
      '<textarea id="iav80PostText" class="iav80-inp" style="margin-top:8px;min-height:60px;" placeholder="اكتب سؤالك أو نصيحتك..."></textarea>' +
      '<input id="iav80PostLink" class="iav80-inp" style="margin-top:8px;" placeholder="رابط الملخص إن وجد (https://...)" />' +
      '<button class="iav80-btn" id="iav80PublishPost" style="margin-top:8px;">نشر في المجتمع الأزهري</button>' +
    '</div>' +
    '<div class="iav80-chips">' + cats.map(function (c) {
      return '<button class="iav80-chip ' + (state.communityFilter === c ? 'active' : '') + '" data-ccat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('') + '</div>' +
    (state.loading ? '<div class="iav80-card iav80-muted">جاري التحميل...</div>' :
      (filtered.length ? filtered.map(function (post, idx) {
        var url = safeUrl(post.link);
        return '<div class="iav80-card">' +
          '<div style="display:flex;justify-content:space-between;font-size:11.5px;opacity:.8;"><strong>' + esc(post.author || 'طالب أزهري') + '</strong><span class="iav80-pill">' + esc(post.cat || 'مشاركة') + '</span></div>' +
          '<div style="margin:7px 0;font-size:13.5px;line-height:1.5;">' + esc(post.text) + '</div>' +
          (url ? '<a class="iav80-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">فتح الرابط ↗</a>' : '') +
          '<div style="display:flex;justify-content:space-between;margin-top:7px;font-size:11px;opacity:.7;"><span>' + esc((post.ts || '').slice(0, 10)) + '</span><button class="iav80-like" data-like="' + esc(post.id || idx) + '">❤ ' + Number(post.likes || 0) + '</button></div>' +
        '</div>';
      }).join('') : '<div class="iav80-card iav80-muted">لا توجد مشاركات بعد.</div>'));
  }

  function renderGroups() {
    return '<div class="iav80-card">' +
      '<div class="iav80-card-h">إنشاء مجموعة مذاكرة</div>' +
      '<div class="iav80-grid2">' +
        '<input id="iav80GrpName" class="iav80-inp" placeholder="اسم المجموعة (مثال: مراجعة نحو)" />' +
        '<select id="iav80GrpSub" class="iav80-inp">' + SUBJECTS.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select>' +
      '</div>' +
      '<input id="iav80GrpDesc" class="iav80-inp" style="margin-top:8px;" placeholder="موعد أو وصف المجموعة" />' +
      '<button class="iav80-btn" id="iav80AddGrp" style="margin-top:8px;">إنشاء المجموعة</button>' +
    '</div>' +
    (state.loading ? '<div class="iav80-card iav80-muted">جاري التحميل...</div>' :
      (state.groups.length ? state.groups.map(function (g) {
        return '<div class="iav80-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
          '<div><div style="font-weight:800;font-size:13.5px;">' + esc(g.name) + '</div><div class="iav80-muted">' + esc(g.subject) + (g.desc ? ' · ' + esc(g.desc) : '') + '</div></div>' +
          '<button class="iav80-like" data-join="' + esc(g.id) + '">انضم (' + Number(g.members || 1) + ')</button>' +
        '</div>';
      }).join('') : '<div class="iav80-card iav80-muted">لا توجد مجموعات حالياً — أنشئ أول مجموعة مذاكرة!</div>'));
  }

  function renderNotifs() {
    var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    var notifBar = '<div class="iav80-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
      '<div style="font-size:12px;">' +
        (perm === 'granted' ? '✅ إشعارات شريط الموبايل مفعّلة' : perm === 'denied' ? '⚠ الإشعارات مرفوضة من إعدادات المتصفح' : 'فعّل الإشعارات لتصلك تنبيهات المنصة في شريط هاتفك') +
      '</div>' +
      (perm === 'default' ? '<button class="iav80-like" id="iav80EnableNotifBtn">تفعيل</button>' : '') +
      (perm === 'granted' ? '<button class="iav80-like" id="iav80TestNotifBtn">تجربة</button>' : '') +
    '</div>';
    return notifBar + (state.loading ? '<div class="iav80-card iav80-muted">جاري تحميل الإشعارات...</div>' :
      ((state.notifs.length ? state.notifs.map(function (n) {
        return '<div class="iav80-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="color:#F3DC93;font-size:13.5px;">' + esc(n.title) + '</strong><span class="iav80-pill">' + esc(n.cat || 'إشعار') + '</span></div>' +
          '<div style="margin-top:6px;font-size:13px;line-height:1.5;">' + esc(n.body) + '</div>' +
          '<div class="iav80-muted" style="margin-top:5px;">' + esc((n.ts || '').slice(0, 16).replace('T', ' ')) + '</div>' +
        '</div>';
      }).join('') : '<div class="iav80-card iav80-muted">لا توجد إشعارات جديدة من الإدارة حالياً.</div>')));
  }

  function renderSupport() {
    return '<div class="iav80-card">' +
      '<div class="iav80-card-h">إرسال طلب دعم أو شكوى أو اقتراح</div>' +
      '<div class="iav80-grid2">' +
        '<input id="iav80TkName" class="iav80-inp" placeholder="اسمك (اختياري)" value="' + esc(loadProfile().name) + '" />' +
        '<select id="iav80TkType" class="iav80-inp"><option>اقتراح</option><option>مشكلة تقنية</option><option>طلب كتاب</option><option>شكوى</option></select>' +
      '</div>' +
      '<textarea id="iav80TkMsg" class="iav80-inp" style="margin-top:8px;min-height:66px;" placeholder="اشرح رسالتك بوضوح..."></textarea>' +
      '<button class="iav80-btn" id="iav80SendTk" style="margin-top:8px;">إرسال للإدارة</button>' +
    '</div>' +
    (state.tickets.length ? state.tickets.slice(0, 10).map(function (t) {
      return '<div class="iav80-card">' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;"><strong>' + esc(t.type) + ' — ' + esc(t.name || 'طالب') + '</strong><span class="iav80-pill">' + esc(t.status || 'جديد') + '</span></div>' +
        '<div style="margin:6px 0;font-size:13px;">' + esc(t.msg) + '</div>' +
        (t.reply ? '<div class="iav80-exp">رد الإدارة: ' + esc(t.reply) + '</div>' : '') +
      '</div>';
    }).join('') : '<div class="iav80-card iav80-muted">لا توجد تذاكر مرسلة حالياً.</div>');
  }

  function renderNotes() {
    var notes = loadNotes();
    return '<div class="iav80-card">' +
      '<div class="iav80-card-h">ملاحظة سريعة جديدة</div>' +
      '<input id="iav80NoteTitle" class="iav80-inp" placeholder="عنوان الملاحظة" />' +
      '<textarea id="iav80NoteBody" class="iav80-inp" style="margin-top:8px;min-height:60px;" placeholder="اكتب ملخصك أو تذكيرك هنا..."></textarea>' +
      '<button class="iav80-btn" id="iav80AddNote" style="margin-top:8px;">حفظ الملاحظة</button>' +
    '</div>' +
    (notes.length ? notes.map(function (n, i) {
      return '<div class="iav80-card" style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">' +
        '<div><strong style="font-size:13.5px;color:#F3DC93;">' + esc(n.title) + '</strong><div style="font-size:12.5px;margin-top:4px;white-space:pre-wrap;">' + esc(n.body) + '</div></div>' +
        '<button class="iav80-like" data-delnote="' + i + '">حذف</button>' +
      '</div>';
    }).join('') : '<div class="iav80-card iav80-muted">لا توجد ملاحظات محفوظة بعد.</div>');
  }

  function bindEvents(body) {
    var sp = body.querySelector('#iav80SaveProfileBtn');
    if (sp) sp.onclick = function () {
      var p = loadProfile();
      p.name = (body.querySelector('#iav80Name').value || '').trim().slice(0, 40);
      p.year = body.querySelector('#iav80Year').value;
      p.goal = (body.querySelector('#iav80Goal').value || '').trim().slice(0, 120);
      lsSet('ia_academic_profile_v80', p); state.msg = 'تم حفظ ملفك الأكاديمي ✅'; renderBody();
    };
    body.querySelectorAll('[data-sub]').forEach(function (chk) {
      chk.onchange = function () {
        var p = loadProfile(); p.completed = p.completed || {};
        p.completed[chk.getAttribute('data-sub')] = chk.checked;
        lsSet('ia_academic_profile_v80', p); renderBody();
      };
    });

    body.querySelectorAll('[data-qsub]').forEach(function (b) { b.onclick = function () { state.subjectFilter = b.getAttribute('data-qsub'); state.quizIdx = 0; state.quizSelected = null; state.quizScore = 0; state.quizDone = false; renderBody(); }; });
    body.querySelectorAll('[data-opt]').forEach(function (b) { b.onclick = function () { if (state.quizSelected !== null) return; var item = filteredQuestions()[state.quizIdx]; var pick = Number(b.getAttribute('data-opt')); state.quizSelected = pick; if (pick === item.ans) state.quizScore += 1; renderBody(); }; });
    var nq = body.querySelector('#iav80NextQuiz');
    if (nq) nq.onclick = function () { var list = filteredQuestions(); if (state.quizIdx + 1 < list.length) { state.quizIdx += 1; state.quizSelected = null; } else { state.quizDone = true; var pct = Math.round((state.quizScore / list.length) * 100); var st = loadQuizStats(); st.attempts += 1; st.totalCorrect += state.quizScore; if (pct > st.bestPct) st.bestPct = pct; lsSet('ia_quiz_stats_v80', st); } renderBody(); };
    var rq = body.querySelector('#iav80RestartQuiz');
    if (rq) rq.onclick = function () { state.quizIdx = 0; state.quizSelected = null; state.quizScore = 0; state.quizDone = false; renderBody(); };

    body.querySelectorAll('[data-ccat]').forEach(function (b) { b.onclick = function () { state.communityFilter = b.getAttribute('data-ccat'); renderBody(); }; });
    var pub = body.querySelector('#iav80PublishPost');
    if (pub) pub.onclick = async function () {
      var text = (body.querySelector('#iav80PostText').value || '').trim().slice(0, 500);
      if (text.length < 4) { state.msg = 'اكتب نص المشاركة أولاً.'; return renderBody(); }
      var post = { id: 'p_' + Date.now(), author: (body.querySelector('#iav80PostAuthor').value || '').trim() || 'طالب أزهري', cat: body.querySelector('#iav80PostCat').value, text: text, link: safeUrl(body.querySelector('#iav80PostLink').value), likes: 0, ts: new Date().toISOString() };
      var next = [post].concat(state.posts).slice(0, 100);
      try { if (window.__iaKvSet) await window.__iaKvSet('community_posts', next); state.posts = next; state.msg = 'تم النشر ✅'; } catch (e) { state.msg = 'فشل النشر: ' + (e.message || e); }
      renderBody();
    };
    body.querySelectorAll('[data-like]').forEach(function (b) {
      b.onclick = async function () {
        var id = b.getAttribute('data-like');
        var hit = state.posts.find(function (p, i) { return String(p.id || i) === id; });
        if (!hit) return; hit.likes = Number(hit.likes || 0) + 1;
        try { if (window.__iaKvSet) await window.__iaKvSet('community_posts', state.posts); } catch (e) {}
        renderBody();
      };
    });

    var addG = body.querySelector('#iav80AddGrp');
    if (addG) addG.onclick = async function () {
      var name = (body.querySelector('#iav80GrpName').value || '').trim().slice(0, 60);
      if (!name) { state.msg = 'اكتب اسم المجموعة.'; return renderBody(); }
      var grp = { id: 'g_' + Date.now(), name: name, subject: body.querySelector('#iav80GrpSub').value, desc: (body.querySelector('#iav80GrpDesc').value || '').trim().slice(0, 120), members: 1, ts: new Date().toISOString() };
      var next = [grp].concat(state.groups).slice(0, 60);
      try { if (window.__iaKvSet) await window.__iaKvSet('study_groups', next); state.groups = next; state.msg = 'تم إنشاء المجموعة ✅'; } catch (e) { state.msg = 'خطأ: ' + (e.message || e); }
      renderBody();
    };
    body.querySelectorAll('[data-join]').forEach(function (b) {
      b.onclick = async function () {
        var id = b.getAttribute('data-join');
        var hit = state.groups.find(function (g) { return g.id === id; });
        if (!hit) return; hit.members = Number(hit.members || 1) + 1;
        try { if (window.__iaKvSet) await window.__iaKvSet('study_groups', state.groups); state.msg = 'تم تسجيل انضمامك ✅'; } catch (e) {}
        renderBody();
      };
    });

    var sendTk = body.querySelector('#iav80SendTk');
    if (sendTk) sendTk.onclick = async function () {
      var msg = (body.querySelector('#iav80TkMsg').value || '').trim().slice(0, 500);
      if (msg.length < 5) { state.msg = 'اكتب تفاصيل الرسالة أولاً.'; return renderBody(); }
      var tk = { id: 't_' + Date.now(), name: (body.querySelector('#iav80TkName').value || '').trim() || 'طالب', type: body.querySelector('#iav80TkType').value, msg: msg, status: 'جديد', reply: '', ts: new Date().toISOString() };
      var next = [tk].concat(state.tickets).slice(0, 100);
      try { if (window.__iaKvSet) await window.__iaKvSet('support_tickets', next); state.tickets = next; state.msg = 'تم إرسال رسالتك للإدارة ✅'; } catch (e) { state.msg = 'فشل الإرسال: ' + (e.message || e); }
      renderBody();
    };

    var enN = body.querySelector('#iav80EnableNotifBtn');
    if (enN) enN.onclick = async function () {
      if (!('Notification' in window)) return;
      var p = await Notification.requestPermission();
      state.msg = p === 'granted' ? 'تم تفعيل إشعارات شريط الهاتف ✅' : 'لم يتم منح صلاحية الإشعارات.';
      renderBody();
    };
    var tN = body.querySelector('#iav80TestNotifBtn');
    if (tN) tN.onclick = function () {
      window.__iaShowPhoneNotif('منصة ابن الأزهر', 'الإشعارات شغّالة بنجاح على هاتفك ✓');
    };
    var addN = body.querySelector('#iav80AddNote');
    if (addN) addN.onclick = function () {
      var t = (body.querySelector('#iav80NoteTitle').value || '').trim().slice(0, 80);
      var b = (body.querySelector('#iav80NoteBody').value || '').trim().slice(0, 1000);
      if (!t && !b) return;
      var notes = [{ title: t || 'ملاحظة', body: b, ts: new Date().toISOString() }].concat(loadNotes()).slice(0, 60);
      lsSet('ia_notes_v80', notes); state.msg = 'تم حفظ الملاحظة ✅'; renderBody();
    };
    body.querySelectorAll('[data-delnote]').forEach(function (b) {
      b.onclick = function () {
        var notes = loadNotes(); notes.splice(Number(b.getAttribute('data-delnote')), 1);
        lsSet('ia_notes_v80', notes); renderBody();
      };
    });
  }

  function renderBody() {
    var body = document.getElementById('iav80Body');
    if (!body) return;
    document.querySelectorAll('.iav80-tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === state.tab); });
    var msgHtml = state.msg ? '<div class="iav80-msg">' + esc(state.msg) + '</div>' : '';
    var map = { profile: renderProfile, quiz: renderQuiz, community: renderCommunity, groups: renderGroups, notifs: renderNotifs, support: renderSupport, notes: renderNotes };
    body.innerHTML = msgHtml + (map[state.tab] ? map[state.tab]() : '');
    bindEvents(body);
  }

  function injectStyles() {
    if (document.getElementById('iav80Styles')) return;
    var st = document.createElement('style');
    st.id = 'iav80Styles';
    st.textContent =
      '#iav80LaunchRow{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0;}' +
      '.iav80-launch{background:rgba(21,16,19,0.9);color:#F5EFE6;border:1px solid rgba(212,175,55,0.28);border-radius:14px;padding:10px 6px;text-align:center;font-size:11px;font-weight:800;cursor:pointer;font-family:inherit;display:flex;flex-direction:column;gap:4px;align-items:center;}' +
      '.iav80-launch span:first-child{font-size:16px;}' +
      '#iav80Modal{position:fixed;inset:0;z-index:9998;background:rgba(10,8,10,.8);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:10px;direction:rtl;font-family:inherit;}' +
      '#iav80Modal.open{display:flex;}' +
      '.iav80-shell{width:100%;max-width:720px;max-height:91vh;background:#110D10;color:#F5EFE6;border:1px solid rgba(212,175,55,.25);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;}' +
      '.iav80-head{background:linear-gradient(135deg,#4A1422,#240A11);padding:13px 15px;display:flex;justify-content:space-between;align-items:center;}' +
      '.iav80-title{font-weight:800;font-size:15px;color:#F3DC93;}' +
      '.iav80-close{background:rgba(255,255,255,.1);color:#fff;border:none;border-radius:9px;padding:6px 11px;cursor:pointer;font-weight:700;}' +
      '.iav80-tabs{display:flex;gap:6px;padding:9px 12px;border-bottom:1px solid rgba(255,255,255,.08);background:#161114;overflow-x:auto;}' +
      '.iav80-tab{background:rgba(255,255,255,.05);color:#ddd;border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;}' +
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
      '.iav80-like{background:rgba(255,255,255,.07);color:#FCA5A5;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:3px 10px;cursor:pointer;font-size:11.5px;white-space:nowrap;}' +
      '.iav80-muted{font-size:12px;opacity:.72;}' +
      '.iav80-msg{padding:8px 11px;background:rgba(16,185,129,.16);color:#6EE7B7;border-radius:10px;font-size:12px;font-weight:700;}';
    document.head.appendChild(st);
  }

  function openHub(tab) {
    var modal = document.getElementById('iav80Modal');
    if (!modal) return;
    state.tab = tab || 'profile'; state.msg = '';
    modal.classList.add('open');
    renderBody();
    if (tab === 'quiz') loadAdminQuestions().then(renderBody);
    if (tab === 'community') loadRemoteKey('community_posts', 'posts');
    if (tab === 'groups') loadRemoteKey('study_groups', 'groups');
    if (tab === 'notifs') loadRemoteKey('notifications_feed', 'notifs');
    if (tab === 'support') loadRemoteKey('support_tickets', 'tickets');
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
        '<button type="button" class="iav80-launch" data-open="community"><span>🤝</span><span>المجتمع الأزهري</span></button>' +
        '<button type="button" class="iav80-launch" data-open="groups"><span>👥</span><span>مجموعات المذاكرة</span></button>' +
        '<button type="button" class="iav80-launch" data-open="notifs"><span>🔔</span><span>الإشعارات</span></button>' +
        '<button type="button" class="iav80-launch" data-open="support"><span>💬</span><span>الدعم والملاحظات</span></button>';
      if (anchor.id === 'view-home') anchor.appendChild(row);
      else anchor.parentNode.insertBefore(row, anchor);
      row.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { openHub(b.getAttribute('data-open')); }; });
    }
    var modal = document.createElement('div');
    modal.id = 'iav80Modal';
    modal.innerHTML =
      '<div class="iav80-shell">' +
        '<div class="iav80-head"><div class="iav80-title">منظومة الطالب المتكاملة — v80</div><button class="iav80-close" id="iav80Close">إغلاق</button></div>' +
        '<div class="iav80-tabs">' +
          '<button class="iav80-tab active" data-tab="profile">ملفي</button>' +
          '<button class="iav80-tab" data-tab="quiz">الأسئلة</button>' +
          '<button class="iav80-tab" data-tab="community">المجتمع</button>' +
          '<button class="iav80-tab" data-tab="groups">المجموعات</button>' +
          '<button class="iav80-tab" data-tab="notifs">الإشعارات</button>' +
          '<button class="iav80-tab" data-tab="support">الدعم</button>' +
          '<button class="iav80-tab" data-tab="notes">ملاحظاتي</button>' +
        '</div>' +
        '<div id="iav80Body"></div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.querySelector('#iav80Close').onclick = function () { modal.classList.remove('open'); };
    modal.onclick = function (e) { if (e.target === modal) modal.classList.remove('open'); };
    modal.querySelectorAll('.iav80-tab').forEach(function (t) { t.onclick = function () { openHub(t.getAttribute('data-tab')); }; });
  }

  function playNotifChime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var now = ctx.currentTime;
      [660, 880].forEach(function (freq, i) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.3);
      });
    } catch (e) {}
  }
  window.__iaShowPhoneNotif = async function (title, bodyText) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      playNotifChime();
      var opts = { body: bodyText, icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'ar', silent: false, vibrate: [180, 90, 180], renotify: true, tag: 'ia-notif-' + Date.now() };
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        var reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(title, opts);
          return;
        }
      }
      new Notification(title, opts);
    } catch (e) {}
  };
  /* Check for new admin notifications & push to phone notification bar */
  setTimeout(async function () {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted' || !window.__iaKvGet) return;
      var list = await window.__iaKvGet('notifications_feed', []);
      if (!Array.isArray(list) || !list.length) return;
      var latest = list[0];
      var lastId = localStorage.getItem('ia_last_notif_id_v81');
      if (latest && latest.id && latest.id !== lastId) {
        localStorage.setItem('ia_last_notif_id_v81', latest.id);
        window.__iaShowPhoneNotif(latest.title || 'إشعار جديد — ابن الأزهر', latest.body || '');
      }
    } catch (e) {}
  }, 4000);
  window.IA_STUDENT_V80 = { open: openHub };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
