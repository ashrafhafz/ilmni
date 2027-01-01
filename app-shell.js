/* علمني شكرا — تسجيل التطبيق (service worker) وشريط التثبيت */
(function () {
  var root = document.documentElement;
  var KEY = 'ilmni-install-dismissed-v1';
  var deferred = null;
  var bar = document.getElementById('installbar');

  function dismissed() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function sync() {
    if (!bar) return;
    var on = bar.getAttribute('data-show') === '1';
    if (document.body) document.body.classList.toggle('install-on', on);
    if (on) root.style.setProperty('--installbar-h', bar.offsetHeight + 'px');
  }
  function hide() { if (bar) bar.removeAttribute('data-show'); sync(); }
  function show() { if (bar && !dismissed()) { bar.setAttribute('data-show', '1'); sync(); } }
  /* وقت تشغيل فيديو: الشريط يستخبى، ويرجع لما الصفحة تتغير أو الفيديو يخلص */
  function away(on) { if (bar) bar.classList.toggle('installbar--away', !!on); }
  document.addEventListener('play', function (e) {
    if (e.target && e.target.tagName === 'VIDEO') away(true);
  }, true);
  document.addEventListener('ended', function (e) {
    if (e.target && e.target.tagName === 'VIDEO') away(false);
  }, true);
  window.addEventListener('hashchange', function () { away(false); });
  window.addEventListener('resize', sync);

  /* service worker */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        root.dataset.sw = 'registered';
        window.__ilmniSW = reg;
      }).catch(function (err) {
        root.dataset.sw = 'error:' + (err && err.name);
      });
    });
  } else {
    root.dataset.sw = 'unsupported';
  }

  /* تثبيت على أندرويد/كروم */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    root.dataset.install = 'available';
    show();
  });

  window.addEventListener('appinstalled', function () {
    root.dataset.install = 'installed';
    hide();
  });

  /* آيفون: مفيش beforeinstallprompt، بنشرح الخطوات */
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (isIOS && !standalone && !dismissed()) {
    setTimeout(function () {
      if (!bar) return;
      var go = bar.querySelector('.installbar__go');
      var txt = bar.querySelector('.installbar__t span');
      if (go) go.style.display = 'none';
      if (txt) txt.textContent = 'اضغط زر المشاركة في سفاري، وبعدها «إضافة إلى الشاشة الرئيسية».';
      show();
    }, 2200);
  }

  if (bar) {
    bar.addEventListener('click', function (e) {
      if (e.target.closest('.installbar__x')) {
        try { localStorage.setItem(KEY, '1'); } catch (err) {}
        hide();
        return;
      }
      if (e.target.closest('.installbar__go')) {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') { root.dataset.install = 'accepted'; hide(); }
          else { hide(); }
          deferred = null;
        });
      }
    });
  }
})();
