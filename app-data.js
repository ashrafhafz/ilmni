/* علمني شكرا — بيانات أقسام التطبيق: المواد الدراسية وبرامج الذكاء الاصطناعي */
(function () {
  var I = {
    code: '<path d="M9 7l-4 5 4 5"/><path d="M15 7l4 5-4 5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M8.5 3v18"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.7 2.6 15.3 0 18"/><path d="M12 3c-2.6 2.7-2.6 15.3 0 18"/>',
    scroll: '<path d="M6 4h12v13a3 3 0 0 1-3 3H7"/><path d="M6 4a2 2 0 0 0 0 4h2"/><path d="M10 11h5"/><path d="M10 15h3"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v5l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 17l-5-9V3"/><path d="M7.5 15h9"/>',
    atom: '<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)"/>',
    sigma: '<path d="M17 5H7l6 7-6 7h10"/>',
    mind: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-.8.3-1 1-1 1.7v.5"/><path d="M12 17.4v.4"/>',
    case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7"/><path d="M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
    spark: '<path d="M12 3l1.9 4.8L18.7 9.7l-4.8 1.9L12 16.4l-1.9-4.8L5.3 9.7l4.8-1.9z"/>',
    chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.3A8 8 0 1 1 20 12z"/>',
    down: '<path d="M12 4v10"/><path d="M8 10l4 4 4-4"/><path d="M5 19h14"/>'
  };
  function svg(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (I[name] || I.book) + '</svg>';
  }

  var subjects = [
    { slug: 'programming-ai', name: 'البرمجة والذكاء الاصطناعي', note: 'منهج الصف الثاني الثانوي · شرح وفيديوهات واختبارات', icon: 'code', cls: 's1', ready: true, href: '#/curriculum' },
    { slug: 'arabic', name: 'عربي', note: 'قراءة ونصوص ونحو', icon: 'book', cls: 's2', ready: false },
    { slug: 'english', name: 'إنجليزي', note: 'قواعد وقطع وتقويمات', icon: 'globe', cls: 's3', ready: false },
    { slug: 'history', name: 'تاريخ', note: 'شرح المنهج بالفيديو', icon: 'scroll', cls: 's4', ready: false },
    { slug: 'chemistry', name: 'كيمياء', note: 'شرح وتجارب ومراجعة', icon: 'flask', cls: 's5', ready: false },
    { slug: 'physics', name: 'فيزياء', note: 'قوانين ومسائل محلولة', icon: 'atom', cls: 's6', ready: false },
    { slug: 'math', name: 'رياضيات', note: 'جبر وتفاضل وحساب مثلثات', icon: 'sigma', cls: 's7', ready: false },
    { slug: 'psychology', name: 'علم نفس', note: 'شرح ومراجعة نهائية', icon: 'mind', cls: 's8', ready: false },
    { slug: 'business', name: 'إدارة أعمال', note: 'شرح المنهج بالفيديو', icon: 'case', cls: 's9', ready: false },
    { slug: 'accounting', name: 'محاسبة', note: 'شرح وتمارين محلولة', icon: 'calc', cls: 's10', ready: false }
  ];

  var ai = [
    { slug: 'gemini', name: 'جيمني', latin: 'Gemini', desc: 'من أول سؤال لملف كامل، على شاشة الموبايل.', status: 'ready', cls: 'g',
      video: 'video/gemini-film.mp4', poster: 'video/gemini-film.jpg',
      portrait: true,
      caption: 'خمس دقايق على شاشة الموبايل: إزاي تحوّل طلب عام لرد مفيد، وتطلع مستند جاهز تسلّمه — من أول سؤال لحد الملف.' },
    { slug: 'claude', name: 'كلود', latin: 'Claude', desc: 'من الكلام للكود، والملفات الطويلة.', status: 'ready', cls: 'c',
      video: 'video/claude-film.mp4', poster: 'video/claude-film.jpg',
      portrait: true,
      caption: 'أربع دقايق على شاشة الموبايل: إزاي تسأله صح، وترفع ملف أو صورة، وتلمّ شغل موضوع واحد في مشروع — من أول سؤال لحد نتيجة تستخدمها.' },
    { slug: 'chatgpt', name: 'شات جي بي تي', latin: 'ChatGPT', desc: 'المساعد اليومي: تلخيص، صور، وتدريب.', status: 'ready', cls: 't',
      video: 'video/chatgpt-film.mp4', poster: 'video/chatgpt-film.jpg',
      portrait: true,
      caption: 'أربع دقايق على شاشة الموبايل: حسابك، وأول سؤال، وأسلوبك في الكلام، وملفاتك في مكان واحد — لحد ما يبقى مساعدك اليومي.' },
    { slug: 'prompt', name: 'إزاي تكتب برومبت صح', latin: '', desc: 'الدرس اللي ينفع مع التلات أدوات: خمس حاجات لازم تكون في طلبك.', status: 'ready', cls: 'p',
      glyph: '✎',
      video: 'video/prompt-film.mp4', poster: 'video/prompt-film.jpg',
      portrait: true,
      caption: 'تلات دقايق على شاشة الموبايل: الخمس حاجات اللي أي برومبت محتاجها — مين، وعايز إيه، والمستوى، والشكل، ومثال — ونفس السؤال مرتين عشان تفرق بنفسك، وخطة درس جاهزة تاخدها وتنفّذها.' }
  ];

  window.ILMNI_APP = { subjects: subjects, ai: ai, svg: svg };
})();
