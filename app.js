/* علمني — app */
(function () {
  var DATA = window.ILMNI || { curriculum: [], lessons: {}, quizzes: {} };
  var STORE = 'ilmni-progress-v1';
  var READY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  function lsGet() {
    try { return JSON.parse(localStorage.getItem(STORE) || '[]') || []; } catch (e) { return []; }
  }
  function lsSet(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {} }
  function isDone(n) { return lsGet().indexOf(n) !== -1; }
  function markDone(n) { var v = lsGet(); if (v.indexOf(n) === -1) { v.push(n); lsSet(v); } }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function rich(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code class="ic" dir="ltr">$1</code>');
  }
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

  /* ---------- pieces ---------- */
  function codeBlock(c) {
    if (!c) return '';
    return '<figure class="code"><pre dir="ltr"><code>' + esc(c.source) + '</code></pre>' +
      (c.caption ? '<figcaption>' + rich(c.caption) + '</figcaption>' : '') + '</figure>';
  }

  function callout(c) {
    if (!c) return '';
    return '<div class="callout callout--' + c.kind + '">' +
      '<p class="callout__title">' + rich(c.title) + '</p>' +
      '<p>' + rich(c.text) + '</p></div>';
  }

  function sectionHTML(s) {
    var cls = 'section' + (s.tone === 'alert' ? ' section--alert' : '');
    var h = '<section class="' + cls + '">';
    if (s.title) h += '<h3>' + rich(s.title) + '</h3>';
    (s.paragraphs || []).forEach(function (p) { h += '<p>' + rich(p) + '</p>'; });
    if (s.bullets && s.bullets.length) {
      h += '<ul>' + s.bullets.map(function (b) { return '<li>' + rich(b) + '</li>'; }).join('') + '</ul>';
    }
    h += codeBlock(s.code);
    h += callout(s.callout);
    return h + '</section>';
  }

  function exerciseHTML(ex, key) {
    if (!ex) return '';
    return '<div class="exercise"><h3>تدريب</h3>' +
      '<p class="exercise__task">' + rich(ex.task) + '</p>' +
      '<div class="exercise__actions">' +
      '<button class="btn btn--small btn--ghost" style="color:#7a5300;border-color:#c9a44a" data-toggle="hint-' + key + '">أظهر التلميح</button>' +
      '<button class="btn btn--small btn--red" data-toggle="ans-' + key + '">أظهر الحل</button></div>' +
      '<div class="reveal hidden" id="hint-' + key + '"><h4>تلميح</h4><p>' + rich(ex.hint) + '</p></div>' +
      '<div class="reveal reveal--answer hidden" id="ans-' + key + '"><h4>الحل</h4>' + codeBlock({ source: ex.answer }) +
      (ex.answerNote ? '<p class="note">' + rich(ex.answerNote) + '</p>' : '') + '</div></div>';
  }

  function quizHTML(qs, lessonN) {
    if (!qs || !qs.length) return '';
    var h = '<div class="quiz" id="quiz"><div class="quiz__head"><h2>اختبار الدرس — ' + ar(qs.length) + ' أسئلة</h2>' +
      '<span class="quiz__score" id="score">' + ar(0) + ' من ' + ar(qs.length) + '</span></div>';
    qs.forEach(function (q, i) {
      h += '<div class="q" data-q="' + i + '"><span class="q__n">سؤال ' + ar(i + 1) + '</span>' +
        '<p class="q__text">' + rich(q.q) + '</p>' + codeBlock(q.code ? { source: q.code } : null) +
        '<div class="opts">' + q.options.map(function (o, j) {
          return '<button class="opt" data-q="' + i + '" data-o="' + j + '">' +
            '<span class="opt__key">' + ['أ', 'ب', 'ج', 'د'][j] + '</span><span>' + rich(o) + '</span></button>';
        }).join('') + '</div><div class="fb"></div></div>';
    });
    h += '<div class="quiz__foot"><span class="quiz__result" id="result">اختار إجابة لكل سؤال.</span>' +
      '<button class="btn btn--small btn--ghost" style="color:#0b2545;border-color:#0b2545" id="retry">إعادة الاختبار</button></div></div>';
    return h;
  }

  /* ---------- pages ---------- */
  function homePage() {
    var stats = '<div class="stats">' +
      '<div class="stat"><span class="stat__num">' + ar(DATA.curriculum.length) + '</span><span class="stat__lbl">دروس نظرية</span></div>' +
      '<div class="stat"><span class="stat__num">' + ar(DATA.curriculum.reduce(function (a, c) { return a + (c.py ? c.py.length : 0); }, 0)) + '</span><span class="stat__lbl">درس بايثون</span></div>' +
      '<div class="stat"><span class="stat__num">' + ar(READY.length) + '</span><span class="stat__lbl">جاهز الآن</span></div>' +
      '<div class="stat"><span class="stat__num">٠</span><span class="stat__lbl">جنيه</span></div></div>';

    var features = '<div class="grid grid--3">' +
      '<div class="card"><h3 style="color:#0c7a74">شرح مكتوب</h3><p class="note" style="margin:6px 0 0">كل درس مقسّم أقسامًا قصيرة، بلغة سهلة، وبأمثلة من الحياة اليومية.</p></div>' +
      '<div class="card"><h3 style="color:#57379f">كود وتدريبات</h3><p class="note" style="margin:6px 0 0">كود بايثون جاهز للتجربة، وتدريبان بتلميح وحل نموذجي.</p></div>' +
      '<div class="card"><h3 style="color:#c62828">اختبار فوري</h3><p class="note" style="margin:6px 0 0">خمسة أسئلة بتصحيح فوري وشرح لكل إجابة، وتقدمك بيتحفظ على جهازك.</p></div></div>';

    var preview = DATA.curriculum.slice(0, 3).map(function (u) { return unitCard(u); }).join('');

    return '<section class="hero"><div class="wrap"><div class="hero__grid">' +
      '<div><span class="hero__kicker">مجاني · بدون حساب · بالعربي</span>' +
      '<h1>تعلّم البرمجة والذكاء الاصطناعي<span class="hero__sub">الصف الثاني الثانوي</span></h1>' +
      '<p>منصة «علمني شكرا»: شرح مبسّط لمنهج البرمجة والذكاء الاصطناعي، مع مسار بايثون عملي، وتدريبات واختبارات تصحّح نفسها. مفتوحة للجميع بدون تسجيل.</p>' +
      '<div class="hero__actions"><a class="btn btn--primary" href="#/lesson/1">ابدأ الدرس الأول</a>' +
      '<a class="btn btn--ghost" href="#/curriculum">شوف المنهج</a></div></div>' +
      '<div class="hero__identity"><picture>' +
      '<source media="(min-width:760px)" srcset="identity.jpg">' +
      '<img src="identity-square.jpg" alt="علمني شكرا — منصة البرمجة والذكاء الاصطناعي، أشرف جابر حافظ، خبير الذكاء الاصطناعي" width="1080" height="1080"></picture></div>' +
      '</div>' + stats + '</div></section>' +
      '<div class="wrap page">' + quickTiles() + '<div class="sec-title"><h2>إيه اللي هتلاقيه</h2></div>' + features +
      '<div class="sec-title"><h2>أول الدروس</h2></div><div class="grid">' + preview + '</div>' +
      '<p style="margin-top:16px"><a class="btn btn--small btn--primary" href="#/curriculum">كل الدروس</a></p></div>';
  }

  function unitCard(u) {
    var ready = READY.indexOf(u.n) !== -1;
    var done = isDone(u.n);
    var badge = done ? '<span class="badge badge--done">مكتمل</span>' :
      (ready ? '<span class="badge badge--ready">جاهز</span>' : '<span class="badge badge--soon">قريبًا</span>');
    var py = (u.py || []).map(function (p) {
      return '<div class="py-item"><span class="py-item__n">بايثون ' + ar(p.n) + '</span><div>' +
        '<p class="py-item__t">' + rich(p.title) + '</p>' +
        '<p class="py-item__s">' + rich(p.summary) + '</p></div></div>';
    }).join('');
    var inner = '<div class="unit-card__top"><div style="display:flex;gap:12px">' +
      '<span class="unit-card__n">' + ar(u.n) + '</span><div>' +
      '<p class="unit-card__t">' + rich(u.title) + '</p>' +
      '<p class="unit-card__c">' + rich(u.covers) + '</p></div></div>' + badge + '</div>' +
      '<div class="py-list">' + py + '</div>';
    var open = ready ? '<a href="#/lesson/' + u.n + '" style="display:block;color:inherit">' + inner + '</a>' : inner;
    return '<div class="unit-card' + (ready ? '' : ' unit-card--soon') + '">' + open + '</div>';
  }

  function curriculumPage() {
    var done = lsGet().filter(function (n) { return READY.indexOf(n) !== -1; }).length;
    var pct = Math.round((done / DATA.curriculum.length) * 100);
    var bar = '<div class="progress"><span class="progress__txt">' + ar(done) + ' من ' + ar(DATA.curriculum.length) + ' درسًا مكتملًا</span>' +
      '<div class="progress__bar"><div class="progress__fill" style="width:' + pct + '%"></div></div></div>';
    return '<div class="wrap page"><div class="sec-title"><h2>المنهج الكامل</h2></div>' + bar +
      '<div class="grid" style="margin-top:16px">' + DATA.curriculum.map(unitCard).join('') + '</div></div>';
  }

  function lessonPage(n) {
    var L = DATA.lessons[n];
    if (!L) return '<div class="wrap page"><div class="card"><h2>الدرس مش جاهز لسه</h2><p>الدروس الجاهزة الآن: ' + READY.map(ar).join(' و ') + '.</p><a class="btn btn--small btn--primary" href="#/curriculum">رجوع للمنهج</a></div></div>';
    var units = L.units.map(function (u, ui) {
      var isPy = u.kind === 'python';
      var body = '<p class="unit__intro">' + rich(u.intro) + '</p>' +
        u.sections.map(sectionHTML).join('') +
        '<div class="keypoints"><h3>أهم النقاط</h3><ul>' + u.keyPoints.map(function (k) { return '<li>' + rich(k) + '</li>'; }).join('') + '</ul></div>' +
        exerciseHTML(u.exercise, n + '-' + ui) +
        unitVideoHTML(n, u);
      return '<section class="unit' + (isPy ? ' unit--python' : '') + '"><div class="unit__head">' +
        '<h2>' + rich(u.title) + '</h2>' +
        '<span class="badge ' + (isPy ? 'badge--python' : 'badge--theory') + '">' + (isPy ? 'بايثون عملي' : 'نظري') + ' · ' + ar(u.minutes) + ' دقيقة</span>' +
        '</div><div class="unit__body">' + body + '</div></section>';
    }).join('');
    var done = isDone(n);
    return '<div class="wrap page"><div class="lesson-head">' +
      '<span class="chip">الدرس ' + ar(n) + ' من ' + ar(DATA.curriculum.length) + '</span>' +
      '<h1>' + rich(L.title) + '</h1><p>' + rich(L.summary) + '</p>' +
      '<div class="lesson-meta"><span class="chip">' + ar(L.minutes) + ' دقيقة نظري</span>' +
      '<span class="chip">دروس بايثون: ' + ar(L.units.filter(function (u) { return u.kind === 'python'; }).length) + '</span>' +
      (done ? '<span class="chip">مكتمل</span>' : '') + '</div></div>' +
      '<div class="outcomes"><h3>هتتعلم إيه</h3><ul>' +
      L.outcomes.map(function (o) { return '<li>' + rich(o) + '</li>'; }).join('') + '</ul></div>' +
      videoHTML(n, L) + units + quizHTML(DATA.quizzes[n], n) +
      '<p style="margin-top:22px"><a class="btn btn--small btn--ghost" style="color:#0b2545;border-color:#0b2545" href="#/curriculum">رجوع للمنهج</a></p></div>';
  }

  function aboutPage() {
    return '<div class="wrap page"><div class="sec-title"><h2>عن المنصة</h2></div>' +
      '<div class="card about__grid"><div class="about__img"><img src="identity-square.jpg" alt="أشرف جابر حافظ — خبير الذكاء الاصطناعي" width="1080" height="1080"></div>' +
      '<div><p class="about__name">أشرف جابر حافظ</p><p class="about__role">خبير الذكاء الاصطناعي</p>' +
      '<p>«علمني شكرا» منصة تعليمية مجانية لشرح منهج البرمجة والذكاء الاصطناعي للصف الثاني الثانوي بالعربي، مع مسار بايثون عملي من الصفر: شرح مكتوب، كود، تدريبات، واختبارات بتصحح نفسها.</p>' +
      '<p class="note">المنصة مجانية بالكامل، وبدون حساب: تفتح الدرس وتتعلم. تقدمك بيتحفظ على جهازك أنت، ومفيش بيانات بتتجمع عنك.</p>' +
      '<div class="callout callout--tip"><p class="callout__title">محتوى المنهج</p>' +
      '<p>الدروس النظرية مبنية على كتاب الوزارة للصف الثاني الثانوي ٢٠٢٦/٢٠٢٧، ومسار بايثون العملي إضافة على موضوعات الكتاب نفسه.</p></div>' +
      '</div></div></div>';
  }

  /* ---------- أقسام التطبيق: المواد الدراسية وبرامج الذكاء الاصطناعي ---------- */
  var APP = window.ILMNI_APP || { subjects: [], ai: [], svg: function () { return ''; } };
  var WHATSAPP = 'https://wa.me/201287056612';

  function quickTiles() {
    return '<div class="quick">' +
      '<a class="quick__tile" href="#/subjects"><span class="quick__ic s1">' + APP.svg('book') + '</span>' +
      '<span class="quick__t"><b>المناهج الدراسية</b><span>' + ar(APP.subjects.length) + ' مواد · مادتك أول واحدة</span></span></a>' +
      '<a class="quick__tile" href="#/ai"><span class="quick__ic s6">' + APP.svg('spark') + '</span>' +
      '<span class="quick__t"><b>برامج الذكاء الاصطناعي</b><span>جيمني وكلود وشات جي بي تي</span></span></a>' +
      '<a class="quick__tile" href="#/lesson/1"><span class="quick__ic s3">' + APP.svg('code') + '</span>' +
      '<span class="quick__t"><b>الدروس والفيديوهات</b><span>' + ar(READY.length) + ' دروس جاهزة دلوقتي</span></span></a>' +
      '</div>';
  }

  function subjectsPage() {
    var cards = APP.subjects.map(function (s) {
      var href = s.ready ? (s.href || ('#/subject/' + s.slug)) : ('#/subject/' + s.slug);
      return '<a class="subj' + (s.ready ? ' subj--main' : '') + '" href="' + href + '">' +
        '<span class="subj__ic ' + s.cls + '">' + APP.svg(s.icon) + '</span>' +
        '<span class="subj__tx"><b>' + esc(s.name) + '</b><span>' + esc(s.note) + '</span></span>' +
        (s.ready ? '<span class="badge badge--ready">جاهز</span>' : '<span class="badge badge--soon">قريبًا</span>') +
        '</a>';
    }).join('');
    return '<div class="wrap page"><div class="sec-title"><h2>المناهج الدراسية</h2></div>' +
      '<p class="note">اختار المادة. مادة «البرمجة والذكاء الاصطناعي» جاهزة بالكامل، وباقي المواد بتتجهز واحدة ورا التانية.</p>' +
      '<div class="subj-grid">' + cards + '</div>' +
      '<p style="margin-top:22px"><a class="btn btn--small btn--ghost" style="color:#0b2545;border-color:#0b2545" href="#/">رجوع للرئيسية</a></p></div>';
  }

  function subjectPage(slug) {
    var sub = null;
    APP.subjects.forEach(function (x) { if (x.slug === slug) sub = x; });
    if (!sub) return '<div class="wrap page"><div class="card"><h2>المادة مش موجودة</h2>' +
      '<p><a href="#/subjects">رجوع لكل المواد</a></p></div></div>';
    if (sub.ready) return curriculumPage();
    var wa = WHATSAPP + '?text=' + encodeURIComponent('السلام عليكم أستاذ أشرف، محتاج شرح في مادة ' + sub.name);
    return '<div class="wrap page"><div class="subject-head ' + sub.cls + '">' +
      '<span class="subject-head__ic">' + APP.svg(sub.icon) + '</span>' +
      '<div><h1>' + esc(sub.name) + '</h1><p>' + esc(sub.note) + '</p></div></div>' +
      '<div class="card" style="margin-top:16px"><h3>شرح «' + esc(sub.name) + '» لسه بيتجهز</h3>' +
      '<p>دلوقتي الجاهز على المنصة هو مادة البرمجة والذكاء الاصطناعي: عشرة دروس نظرية، وعشرين درس بايثون، واختبارات.</p>' +
      '<p class="note">لو محتاج شرح حاجة معينة في المادة دي، ابعتها على واتساب وأنا أبدأ بيها.</p>' +
      '<p style="margin-top:14px"><a class="btn btn--small btn--red" target="_blank" rel="noopener" href="' + wa + '">كلّمني على واتساب</a></p></div>' +
      '<p style="margin-top:22px"><a class="btn btn--small btn--ghost" style="color:#0b2545;border-color:#0b2545" href="#/subjects">رجوع للمواد</a></p></div>';
  }

  function aiStatusBadge(t) {
    if (t.status === 'ready') return '<span class="badge badge--ready">جاهز</span>';
    if (t.status === 'progress') return '<span class="badge badge--soon">قيد التنفيذ</span>';
    return '<span class="badge badge--soon">قريبًا</span>';
  }

  function aiPage() {
    var cards = APP.ai.map(function (t) {
      var body = '<span class="ai-card__lg ' + t.cls + '">' + esc(t.glyph || (t.latin || t.name).charAt(0)) + '</span>' +
        '<span class="ai-card__tx"><b>' + esc(t.name) + (t.latin ? ' — ' + esc(t.latin) : '') + '</b><span>' + esc(t.desc) + '</span></span>' +
        aiStatusBadge(t);
      return t.video ? '<a class="ai-card" href="#/ai/' + t.slug + '">' + body + '</a>'
        : '<div class="ai-card ai-card--off">' + body + '</div>';
    }).join('');
    return '<div class="wrap page"><div class="sec-title"><h2>برامج الذكاء الاصطناعي</h2></div>' +
      '<p class="note">شرح عملي لكل أداة على شاشة الموبايل: إزاي تكتب الطلب، وإزاي تطلع نتيجة تستخدمها في المدرسة والشغل.</p>' +
      '<div class="ai-list">' + cards + '</div>' +
      '<div class="card" style="margin-top:18px"><h3>تلات أدوات ودرس برومبت</h3>' +
      '<p>جيمني وكلود وشات جي بي تي بقوا متاحين كاملين، وجنبهم درس «إزاي تكتب برومبت صح» اللي ينفع مع التلاتة. القسم هيكبر بأدوات تانية، ولو محتاج أداة معينة كلّمني.</p>' +
      '<p class="note">محتاج أداة معينة؟ <a href="' + WHATSAPP + '" target="_blank" rel="noopener">كلّمني على واتساب</a> وأضيفها للقسم.</p></div>' +
      '<p style="margin-top:22px"><a class="btn btn--small btn--ghost" style="color:#0b2545;border-color:#0b2545" href="#/">رجوع للرئيسية</a></p></div>';
  }

  function aiToolPage(slug) {
    var t = null;
    APP.ai.forEach(function (x) { if (x.slug === slug) t = x; });
    if (!t) return '<div class="wrap page"><div class="card"><h2>الأداة مش موجودة</h2><p><a href="#/ai">رجوع للقسم</a></p></div></div>';
    var body = t.video
      ? videoBlock('aiVideo', mediaURL(t.video, 'v'), mediaURL(t.poster, 'pv'), t.name + ' — ' + (t.latin || ''), t.caption, t.portrait)
      : '<div class="card"><h3>الفيديو لسه بيتجهز</h3><p>شرح «' + esc(t.name) + '» بيتصور دلوقتي، وأول ما يخلص هيتحط هنا.</p></div>';
    return '<div class="wrap page"><div class="sec-title"><h2>' + esc(t.name) + (t.latin ? ' — ' + esc(t.latin) : '') + '</h2></div>' +
      '<p class="note">' + esc(t.desc) + '</p>' + body +
      '<p style="margin-top:22px"><a class="btn btn--small btn--ghost" style="color:#0b2545;border-color:#0b2545" href="#/ai">رجوع للقسم</a></p></div>';
  }

  /* ---------- video slots (lesson + per unit, no rebuild needed) ---------- */
  /* Media cache-buster: bump MEDIA_V whenever films or posters are replaced in
     place, so a returning visitor never plays a cached copy of an old film. */
  var MEDIA_V = '3';
  function mediaURL(url, key) {
    if (!url) return url;
    return url + (url.indexOf('?') < 0 ? '?' + key + '=' + MEDIA_V : '');
  }

  function videoBlock(id, src, poster, title, cap, portrait) {
    return '<section class="video' + (portrait ? ' video--portrait' : '') + '" id="' + id + '" data-src="' + esc(src) +
      '" data-poster="' + esc(poster) + '" hidden>' +
      '<h2 class="video__title">' + rich(title) + '</h2>' +
      '<div class="video__frame"><video controls playsinline preload="none"></video></div>' +
      (cap ? '<p class="note">' + esc(cap) + '</p>' : '') +
      '</section>';
  }

  function videoHTML(n, L) {
    var v = (L && L.video) || {};
    var src = mediaURL(v.src || ('video/lesson-' + n + '.mp4'), 'v');
    var poster = mediaURL(v.poster || ('video/lesson-' + n + '.jpg'), 'pv');
    return videoBlock('videoSlot', src, poster, v.title || 'شرح الدرس بالفيديو');
  }

  function unitVideoHTML(n, u) {
    var v = u.video || {};
    var src = mediaURL(v.src || ('video/lesson-' + n + '-' + u.key + '.mp4'), 'v');
    var poster = mediaURL(v.poster || ('video/lesson-' + n + '-' + u.key + '.jpg'), 'pv');
    return videoBlock('video-' + u.key, src, poster, v.title || 'شرح الوحدة بالفيديو');
  }

  function probeVideo(box) {
    if (!box || !window.fetch) return;
    var src = box.getAttribute('data-src');
    var poster = box.getAttribute('data-poster');
    fetch(src, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      if (!r.ok) return;
      var v = box.querySelector('video');
      v.src = src;
      box.hidden = false;
      var pv = poster;
      fetch(pv, { method: 'HEAD', cache: 'no-store' }).then(function (pr) {
        if (pr.ok) v.poster = pv;
      }).catch(function () {});
    }).catch(function () {});
  }

  function wireVideo(root) {
    var boxes = root.querySelectorAll('.video[data-src]');
    for (var i = 0; i < boxes.length; i++) probeVideo(boxes[i]);
  }

  /* ---------- quiz logic ---------- */
  function wireQuiz(root, lessonN) {
    var quiz = root.querySelector('#quiz');
    if (!quiz) return;
    var qs = DATA.quizzes[lessonN] || [];
    var state = qs.map(function () { return null; });
    var scoreEl = quiz.querySelector('#score');
    var resultEl = quiz.querySelector('#result');

    function refresh() {
      var right = state.filter(function (v, i) { return v === qs[i].correct; }).length;
      var answered = state.filter(function (v) { return v !== null; }).length;
      scoreEl.textContent = ar(right) + ' من ' + ar(qs.length);
      if (answered < qs.length) {
        resultEl.className = 'quiz__result';
        resultEl.textContent = ar(answered) + ' من ' + ar(qs.length) + ' تمت الإجابة';
        return;
      }
      var pass = right >= Math.ceil(qs.length * 0.8);
      resultEl.className = 'quiz__result ' + (pass ? 'quiz__result--pass' : 'quiz__result--fail');
      if (pass) {
        resultEl.textContent = 'تمام! ' + ar(right) + ' من ' + ar(qs.length) + ' — الدرس اتحفظ كمكتمل.';
        markDone(lessonN);
      } else {
        resultEl.textContent = ar(right) + ' من ' + ar(qs.length) + ' — محتاج ' + ar(Math.ceil(qs.length * 0.8)) + ' على الأقل. راجع الشرح وأعد المحاولة.';
      }
    }

    quiz.addEventListener('click', function (e) {
      var btn = e.target.closest('.opt');
      if (btn) {
        var i = +btn.getAttribute('data-q'), o = +btn.getAttribute('data-o');
        if (state[i] !== null) return;
        state[i] = o;
        var block = quiz.querySelector('.q[data-q="' + i + '"]');
        var opts = block.querySelectorAll('.opt');
        for (var k = 0; k < opts.length; k++) {
          opts[k].classList.add('opt--locked');
          var kk = +opts[k].getAttribute('data-o');
          if (kk === qs[i].correct) opts[k].classList.add('opt--correct');
          else if (kk === o) opts[k].classList.add('opt--wrong');
        }
        var fb = block.querySelector('.fb');
        var good = o === qs[i].correct;
        fb.innerHTML = '<div class="why' + (good ? '' : ' why--red') + '"><strong>' + (good ? 'إجابة صحيحة. ' : 'إجابة غير صحيحة. ') + '</strong>' + rich(qs[i].why) + '</div>';
        refresh();
        return;
      }
      if (e.target.id === 'retry') {
        state = qs.map(function () { return null; });
        var fresh = el(quizHTML(qs, lessonN));
        quiz.replaceWith(fresh);
        wireQuiz(root, lessonN);
      }
    });
    refresh();
  }

  /* ---------- router ---------- */
  function route() {
    var h = (location.hash || '#/').replace(/^#/, '');
    var m = h.match(/^\/lesson\/(\d+)/);
    var ms = h.match(/^\/subject\/([a-z0-9-]+)/);
    var ma = h.match(/^\/ai\/([a-z0-9-]+)/);
    var root = document.getElementById('app');
    if (m) root.innerHTML = lessonPage(+m[1]);
    else if (h === '/curriculum') root.innerHTML = curriculumPage();
    else if (h === '/subjects') root.innerHTML = subjectsPage();
    else if (ms) root.innerHTML = subjectPage(ms[1]);
    else if (h === '/ai') root.innerHTML = aiPage();
    else if (ma) root.innerHTML = aiToolPage(ma[1]);
    else if (h === '/about') root.innerHTML = aboutPage();
    else root.innerHTML = homePage();

    document.querySelectorAll('.nav a').forEach(function (a) {
      var t = a.getAttribute('href').replace(/^#/, '');
      var active = (t === '/' && (h === '/' || h === '')) ||
        (t === '/curriculum' && (h === '/curriculum' || ms)) ||
        (t === '/subjects' && (h === '/subjects' || ms)) ||
        (t === '/ai' && (h === '/ai' || ma)) ||
        (t === '/about' && h === '/about');
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    var tab = (h === '/' || h === '') ? 'home'
      : (h === '/subjects' || ms) ? 'subjects'
      : (h === '/ai' || ma) ? 'ai'
      : (h === '/about') ? 'about'
      : (h === '/curriculum' || m) ? 'subjects' : 'home';
    document.querySelectorAll('.tabbar a').forEach(function (a) {
      if (a.getAttribute('data-tab') === tab) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    wireQuiz(root, m ? +m[1] : 0);
    wireVideo(root);
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toggle]');
    if (!t) return;
    var box = document.getElementById(t.getAttribute('data-toggle'));
    if (!box) return;
    var hidden = box.classList.toggle('hidden');
    t.textContent = hidden ? (t.getAttribute('data-toggle').indexOf('hint') === 0 ? 'أظهر التلميح' : 'أظهر الحل')
      : (t.getAttribute('data-toggle').indexOf('hint') === 0 ? 'إخفاء التلميح' : 'إخفاء الحل');
  });

  window.addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', route);
  if (document.readyState !== 'loading') route();
})();
