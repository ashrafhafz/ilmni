/* علمني — شريط العدّادات: عدد الزوار وعدد مشاهدات الفيديو.
   المصدر: Abacus (https://abacus.jasoncameron.dev) — خدمة عدّ مجانية، بلا حساب وبلا مفتاح.
   القاعدة: مفيش رقم بيظهر غير لو وصل من الخدمة فعلاً؛ ولو الاتصال فشل الشريط كله بيتخفي. */
(function () {
  'use strict';

  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'ashrafhafz.github.io';
  var KEY_VISIT = 'ilmni_visitors';
  var KEY_VIDEO = 'ilmni_video_plays';
  var SEEN_LS = 'ilmni_seen_v1';
  var SEEN_COOKIE = 'ilmni_seen';

  var DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var GROUP = '٬';

  /* رقم عربي بالفواصل */
  function arabic(n) {
    var s = String(Math.max(0, Math.round(n)));
    var out = '';
    for (var i = 0; i < s.length; i++) {
      out += DIGITS[+s.charAt(i)];
      var left = s.length - 1 - i;
      if (left > 0 && left % 3 === 0) out += GROUP;
    }
    return out;
  }

  /* كل طلب بيتكسر الكاش: no-store + بارامتر فريد */
  function api(path) {
    var url = API + path + (path.indexOf('?') === -1 ? '?' : '&') + 'n=' + Date.now();
    return fetch(url, {
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors',
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (!res.ok) {
        var err = new Error('HTTP ' + res.status);
        err.status = res.status;
        throw err;
      }
      return res.json();
    }).then(function (body) {
      var v = body && body.value;
      if (typeof v !== 'number' || !isFinite(v) || v < 0) throw new Error('bad payload');
      return v;
    });
  }

  /* ---------- الزوار: كل متصفح بيتحسب مرة واحدة ---------- */
  function seen() {
    try { if (localStorage.getItem(SEEN_LS)) return true; } catch (e) {}
    return document.cookie.indexOf(SEEN_COOKIE + '=1') !== -1;
  }
  function markSeen() {
    try { localStorage.setItem(SEEN_LS, '1'); } catch (e) {}
    try { document.cookie = SEEN_COOKIE + '=1; max-age=31536000; path=/; SameSite=Lax'; } catch (e) {}
  }
  function countVisit() {
    if (!seen()) {
      return api('/hit/' + NS + '/' + KEY_VISIT).then(function (v) { markSeen(); return v; });
    }
    return api('/get/' + NS + '/' + KEY_VISIT).catch(function (err) {
      if (err && err.status === 404) return api('/hit/' + NS + '/' + KEY_VISIT);
      throw err;
    });
  }

  /* ---------- مشاهدات الفيديو: كل مرة يبدأ فيها تشغيل فيديو ---------- */
  function countPlay() { return api('/hit/' + NS + '/' + KEY_VIDEO); }
  function readPlays() {
    return api('/get/' + NS + '/' + KEY_VIDEO).catch(function (err) {
      if (err && err.status === 404) return 0;
      throw err;
    });
  }

  var state = { visit: null, video: null };

  function paint() {
    var bar = document.getElementById('ilmni-counters');
    if (!bar) return;
    var itemV = bar.querySelector('[data-item="visit"]');
    var itemD = bar.querySelector('[data-item="video"]');
    var sep = bar.querySelector('[data-sep]');
    if (state.visit !== null && itemV) {
      itemV.querySelector('[data-counter="visit"]').textContent = arabic(state.visit);
      itemV.hidden = false;
    }
    if (state.video !== null && itemD) {
      itemD.querySelector('[data-counter="video"]').textContent = arabic(state.video);
      itemD.hidden = false;
    }
    if (sep) sep.hidden = !(state.visit !== null && state.video !== null);
    bar.hidden = !(state.visit !== null || state.video !== null);
  }

  /* التشغيل بيتمسك على مستوى الصفحة، عشان يشتغل مع أي فيديو في أي درس */
  document.addEventListener('play', function (event) {
    var t = event.target;
    if (!t || t.tagName !== 'VIDEO') return;
    if (t.getAttribute('data-view-counted') === '1') return;
    t.setAttribute('data-view-counted', '1');
    countPlay().then(function (v) {
      if (state.video === null || v > state.video) state.video = v;
      paint();
    }).catch(function () {});
  }, true);

  function boot() {
    paint();
    countVisit().then(function (v) { state.visit = v; paint(); }).catch(function () {});
    readPlays().then(function (v) {
      if (state.video === null) { state.video = v; paint(); }
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
