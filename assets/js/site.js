(function () {
  'use strict';
  var B = window.BIT, P = B.projects, root = document.documentElement;
  var STILL = root.classList.contains('still');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var lang = root.lang === 'en' ? 'en' : 'ar';
  var F = function (o, k) { return o[k + '_' + lang] || o[k + '_ar'] || ''; };
  var L = function (o) { return o ? o[lang] || o.ar : ''; };
  var byId = {}; P.forEach(function (p) { byId[p.id] = p; });
  var upright = matchMedia('(max-aspect-ratio: 1/1)');
  var T = {
    ar: { close: 'إغلاق', prev: 'السابق', next: 'التالي', does: 'ماذا يقدّم', facts: 'عن المشروع', on: 'يعمل على', sector: 'القطاع', year: 'السنة', status: 'الحالة', client: 'العميل', numbers: 'بالأرقام', film: 'فيديو', same: 'تريد نظاماً مثله لعملك؟', wa: 'راسلنا على واتساب', msg: 'مرحباً بت، شفت مشروع «{n}» وبدي نظام مشابه لعملي.', open: 'افتح مشروع {n}' },
    en: { close: 'Close', prev: 'Previous', next: 'Next', does: 'What it does', facts: 'About the project', on: 'Runs on', sector: 'Sector', year: 'Year', status: 'Status', client: 'Client', numbers: 'In numbers', film: 'Video', same: 'Want a system like this for your work?', wa: 'Message us on WhatsApp', msg: 'Hello BiT, I saw “{n}” and I would like something similar for my work.', open: 'Open {n}' }
  };
  var t = function (k, n) { return T[lang][k].replace('{n}', n || ''); };
  var wa = function (m) { return 'https://wa.me/' + B.company.whatsapp + '?text=' + encodeURIComponent(m); };

  /* ---- language: Arabic lives in the page, English in data-en ---- */
  $$('[data-en]').forEach(function (e) { e._ar = e.innerHTML; });
  $$('[data-en-label]').forEach(function (e) { e._arl = e.getAttribute('aria-label'); });
  /* the page already carries the Arabic wall and sectors, so they are drawn again only for a change of language */
  var drawn = $('#wall').children.length ? 'ar' : '';
  function setLang(l, save) {
    lang = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('[data-en]').forEach(function (e) { e.innerHTML = l === 'en' ? e.getAttribute('data-en') : e._ar; });
    $$('[data-en-label]').forEach(function (e) { e.setAttribute('aria-label', l === 'en' ? e.getAttribute('data-en-label') : e._arl); });
    var b = $('#lang'); b.textContent = l === 'en' ? 'العربية' : 'English'; b.lang = l === 'en' ? 'ar' : 'en'; b.setAttribute('aria-label', l === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
    $('#wa').href = wa(B.company['whatsapp_text_' + l].replace('BIT', l === 'ar' ? 'بت' : 'BiT'));
    if (save) try { localStorage.setItem('bit-lang', l); } catch (e) {}
    if (drawn !== l) { wall(); sectors(); drawn = l; } else settle();
    hots(); if (sheet.open) fill();
  }

  /* ---- hero film ---- */
  var box = $('#reelbox'), hero = $('.hero');
  function lit() { box.classList.add('done'); hero.classList.add('lit'); }
  (function film() {
    var c = navigator.connection || {};
    if (STILL || c.saveData || /2g/.test(c.effectiveType || '') || scrollY > innerHeight || hero.classList.contains('late')) { hero.classList.remove('wait'); lit(); return; }
    window.filmOn = true;
    var v = document.createElement('video'), k = upright.matches ? 'port' : 'land', over = false, clock;
    /* a lighter copy for slow lines and small windows */
    var light = k === 'land' && (c.effectiveType === '3g' || (c.downlink && c.downlink < 2.5) || innerWidth * (devicePixelRatio || 1) <= 1300);
    function stop() {
      if (over) return; over = true; clearTimeout(clock); lit(); hero.classList.remove('wait');
      if (!v.ended) { v.pause(); setTimeout(function () { v.removeAttribute('src'); v.load(); v.remove(); }, 900); }
    }
    /* nobody waits for the film: if the line cannot carry it, the finished picture takes its place */
    function arm(ms) { clearTimeout(clock); clock = setTimeout(function () { if (document.hidden) arm(ms); else stop(); }, ms); }
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto'; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
    v.poster = 'assets/film/sword-' + k + '-start.webp'; v.src = 'assets/film/sword-' + k + (light ? '-s' : '') + '.mp4';
    box.insertBefore(v, box.firstChild); arm(Math.max(1500, (k === 'port' ? 4500 : 6000) - performance.now()));
    v.addEventListener('playing', function () { clearTimeout(clock); });
    var stalls = 0;
    v.addEventListener('waiting', function () { if (v.currentTime > .1 && ++stalls > 2) stop(); else arm(3500); });
    v.addEventListener('timeupdate', function () { if (v.currentTime > 4.2) hero.classList.remove('wait'); });
    v.addEventListener('ended', stop); v.addEventListener('error', stop);
    upright.addEventListener('change', stop);
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function (e) { if (!over && e.name !== 'AbortError') stop(); }); };
    play();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !over && v.paused) play(); });
  })();

  /* the screens in the square open their projects */
  var HOT = {"land":{"myexams":[14.86,73.14,4.05,8.99],"qalam":[26.83,67.88,5.72,6.74],"engineer-guide":[44.42,67.13,4.59,6.11],"osea":[52.55,68.8,4.03,6.02],"mystore":[69.81,73.23,6.91,8.94]},"port":{"myexams":[19.66,76.38,7.69,5.39],"qalam":[42.35,73.23,10.84,4.04],"engineer-guide":[75.72,72.78,8.71,3.67]}};
  function hots() {
    var m = HOT[upright.matches ? 'port' : 'land'];
    $('#hots').innerHTML = Object.keys(m).map(function (id) {
      var r = m[id], n = F(byId[id], 'name');
      return '<a class="hot' + (r[1] < 20 ? ' low' : '') + '" href="#' + id + '" data-open="' + id + '" aria-label="' + esc(t('open', n)) + '" style="left:' + r[0] + '%;top:' + r[1] + '%;width:' + r[2] + '%;height:' + r[3] + '%"><span>' + esc(n) + '</span></a>';
    }).join('');
  }
  upright.addEventListener('change', hots);

  /* ---- the wall ----  [image, left%, top%, width in vw, ratio] ; m: the same on a phone */
  var A = 'assets/projects/', R = 'assets/brands/';
  var ph = function (src, x, y, w, mx, my, mw, film, ar) { return { k: 'ph', src: src, x: x, y: y, w: w, mx: mx, my: my, mw: mw, ar: ar || .4615, film: film }; };
  var sc = function (src, ar, x, y, w, mx, my, mw) { return { k: 'sc', src: src, ar: ar, x: x, y: y, w: w, mx: mx, my: my, mw: mw }; };
  var WALL = [
    [{ id: 'myexams', w: 60, s: '#FF7900', k: '#1c130b', mh: '88vw', v: [ph('media/myexams-lectures.jpg', 2.5, 24, 17.2, 5, 10, 42), ph('media/wall-myexams.jpg', 32.5, 14, 17.2, 53, 2, 42, 'media/wall-myexams.mp4')] },
     { id: 'mystore', w: 40, s: '#0b7a55', k: '#ffffff', mh: '88vw', v: [ph(A + 'mystore/s5.webp', 9, 47, 14.4, 5, 10, 42), ph('media/hero-mystore.jpg', 53, 40, 14.4, 53, 2, 42, 'media/hero-mystore.mp4')] }],
    [{ id: 'osea', w: 40, s: '#003471', k: '#ffffff', mh: '78vw', v: [sc(A + 'osea/web.webp', 1.111, 9, 50, 32, 5, 3, 90)] },
     { id: 'qalam', w: 60, s: '#cfdff6', k: '#0e2a47', mh: '92vw', v: [sc(A + 'qalam/dash.webp', 1.6, -28, 25, 52, -17, 3, 112), ph(R + 'qalam/app-attendance.webp', 42, 42, 13.4, 5, 30, 35)] }],
    [{ id: 'cafe-system', w: 60, s: '#05413a', k: '#f5f2ec', mh: '86vw', v: [sc(A + 'cafe-system/s2.webp', 1.778, -30, 12, 54, -16, 3, 108), sc(A + 'cafe-system/s3.webp', 1.439, 38, 63, 27, 38, 48, 68)] },
     { id: 'olabi-points', w: 40, s: '#f7f2ea', k: '#05413a', mh: '88vw', v: [ph(A + 'olabi-points/s2.webp', 9, 47, 14.4, 5, 10, 42), ph(A + 'olabi-points/s1.webp', 53, 40, 14.4, 53, 2, 42)] }],
    [{ id: 'engineer-guide', w: 40, s: '#1a1410', k: '#ffffff', mh: '88vw', v: [ph(A + 'engineer-guide/s1.webp', 9, 47, 14.4, 5, 10, 42, '', .5627), ph(A + 'engineer-guide/s2.webp', 53, 40, 14.4, 53, 2, 42, '', .5627)] },
     { id: 'dental', w: 60, s: '#bfe0f5', k: '#0b3b5c', mh: '66vw', v: [sc(A + 'dental/s1.webp', 1.92, -36, 34, 57, -25, 3, 120)] }],
    [{ id: 'masri', w: 60, s: '#0a1936', k: '#ffffff', mh: '72vw', v: [sc(A + 'masri/cover.webp', 1.6, -22, 26, 49, -6, 3, 106)] },
     { id: 'kolb', w: 40, s: '#6d28d9', k: '#ffffff', mh: '66vw', v: [sc(A + 'kolb/cover.webp', 2.4, 9, 54, 46, -20, 3, 140)] }]
  ];
  var plats = function (p) { return p.platforms.map(function (x) { return L(B.platforms[x]); }).join(lang === 'ar' ? '، ' : ', '); };
  var seen = {};
  function wall() {
    $('#wall').innerHTML = WALL.map(function (c, ci) {
      return '<div class="course" data-c="' + ci + '">' + c.map(function (d) {
        var p = byId[d.id], n = F(p, 'name');
        var v = d.v.map(function (o) {
          var st = '--x:' + o.x + '%;--y:' + o.y + '%;--d:' + o.w + 'vw;--mx:' + o.mx + '%;--my:' + o.my + '%;--md:' + o.mw + 'vw;aspect-ratio:' + o.ar + (o.k === 'ph' ? ';--r:' + (o.w * .125).toFixed(2) : '');
          var pic = '<img src="' + o.src + '" alt="" loading="lazy" decoding="async">';
          return '<div class="' + o.k + '" style="' + st + '">' + (o.film && !STILL ? '<video muted loop playsinline preload="none" poster="' + o.src + '" data-src="' + o.film + '" tabindex="-1"></video>' : pic) + '</div>';
        }).join('');
        return '<a class="tile ' + (d.w > 50 ? 'wide' : 'slim') + '" href="#' + d.id + '" data-open="' + d.id + '" style="--w:' + d.w + ';--s:' + d.s + ';--k:' + d.k + ';--mh:' + d.mh + '"><div class="v" aria-hidden="true">' + v + '</div><div class="t"><h3 class="' + (n.length > 26 ? 'long' : '') + '">' + esc(n) + '</h3><p>' + esc(F(p, 'tagline')) + '</p><p class="pl">' + esc(plats(p)) + '</p></div></a>';
      }).join('') + '</div>';
    }).join('');
    settle();
  }
  /* courses slide into their seats once; the films play only while they are on screen */
  function settle() {
    if (STILL || !io) return;
    $$('.course').forEach(function (c) { if (!seen[c.dataset.c] && c.getBoundingClientRect().top > innerHeight * .8) { c.classList.add('off'); io.observe(c); } });
    $$('#wall video').forEach(function (v) { vio.observe(v); });
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('off'); seen[e.target.dataset.c] = 1; io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -18% 0px' }) : null;
  var vio = io && new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: .15 });

  /* ---- sectors ---- */
  function sectors() {
    $('#sectors').innerHTML = B.sectors.map(function (s) {
      return '<div><dt>' + esc(L(s)) + '</dt><dd>' + esc(F(s, 'd')).replace(/\{([\w-]+)\|([^}]+)\}/g, '<a href="#$1" data-open="$1">$2</a>') + '</dd></div>';
    }).join('');
  }

  /* ---- the balcony: scroll turns the paper into screens ---- */
  var stage = $('.stage'), pics = $$('#shots picture'), says = $$('.say'), picks = $$('#picks button'), shots = $('#shots'), hdr = $('#hdr');
  var N = pics.length, now = 0, warm = false;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  function ledge() {
    if (STILL) return;
    var r = stage.getBoundingClientRect(), vh = innerHeight;
    if (!warm && r.top < vh * 2) { warm = true; $$('img', shots).forEach(function (i) { i.loading = 'eager'; }); }
    if (r.top > vh || r.bottom < 0) return;
    var p = clamp(-r.top / (r.height - vh)) * (N - 1);
    /* one camera, one balcony: a soft edge passes over the objects and leaves the next ones behind it */
    var far = upright.matches ? 100 : 58;
    pics.forEach(function (x, i) {
      if (!i) return;
      var o = clamp((p - i + .74) / .48), e = far - o * (far + 26);
      x.style.visibility = o > 0 ? 'visible' : 'hidden';
      x.style.webkitMaskImage = x.style.maskImage = o >= 1 ? 'none' : 'linear-gradient(to right,transparent ' + e.toFixed(1) + '%,#000 ' + (e + 26).toFixed(1) + '%)';
    });
    shots.style.transform = 'scale(' + (1 + p * .012).toFixed(4) + ')';
    var i = Math.round(p); if (i !== now) { now = i; says.forEach(function (s, k) { s.classList.toggle('on', k === i); s.classList.toggle('past', k < i); }); picks.forEach(function (b, k) { b.setAttribute('aria-current', String(k + 1 === i)); }); }
  }
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      var top = stage.getBoundingClientRect().top + scrollY, h = stage.offsetHeight - innerHeight;
      scrollTo({ top: top + h * (+b.dataset.to) / (N - 1), behavior: 'smooth' });
    });
  });

  /* ---- header: hides going down, returns going up ---- */
  var last = scrollY, tick = false;
  function onScroll() {
    tick = false; var y = scrollY;
    hdr.classList.toggle('solid', y > innerHeight * .6);
    if (Math.abs(y - last) > 6) { hdr.classList.toggle('up', y > last && y > 120 && !hdr.classList.contains('open')); last = y; }
    ledge();
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', function () { requestAnimationFrame(ledge); });
  var burger = $('#burger');
  function menu(on) { hdr.classList.toggle('open', on); burger.setAttribute('aria-expanded', String(on)); root.classList.toggle('locked', on); }
  burger.addEventListener('click', function () { menu(!hdr.classList.contains('open')); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  $('#lang').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar', true); });

  /* ---- project sheet ---- */
  var sheet = $('#sheet'), body = $('#shBody'), cur = 0, pushed = false;
  var LOOK = {}; WALL.forEach(function (c) { c.forEach(function (d) { LOOK[d.id] = d; }); });
  function fill() {
    var p = P[cur], d = LOOK[p.id], n = F(p, 'name'), b = p.brand || {}, links = p.links || [];
    sheet.style.setProperty('--s', d.s); sheet.style.setProperty('--k', d.k);
    var li = links.map(function (l, i) { return '<a class="' + (i ? 'lnk' : 'btn') + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(L(l)) + '</a>'; }).join('');
    var fact = function (k, v) { return v ? '<div><dt>' + esc(t(k)) + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
    var cat = B.categories.filter(function (c) { return c.key === p.category; })[0];
    var gal = (p.video ? '<figure><video controls playsinline preload="none" poster="' + esc(p.video.poster) + '" src="' + esc(p.video.src) + '"></video><figcaption>' + t('film') + '</figcaption></figure>' : '') +
      (p.gallery || []).map(function (g) { return '<figure class="' + (g.w > g.h ? 'd' : '') + '"><img src="' + esc(g.src) + '" width="' + g.w + '" height="' + g.h + '" alt="' + esc(L(g)) + '" loading="lazy" decoding="async"><figcaption>' + esc(L(g)) + '</figcaption></figure>'; }).join('');
    var logo = b.logo && p.id !== 'mystore' ? b.logo : b.mark;
    body.innerHTML =
      '<div class="sh-bar"><button type="button" data-x autofocus>' + t('close') + '</button><span><button type="button" data-go="-1">' + t('prev') + '</button><button type="button" data-go="1">' + t('next') + '</button></span></div>' +
      '<div class="sh-top"><div><h2 id="shName" class="' + (n.length > 26 ? 'long' : '') + '">' + esc(n) + '</h2><p>' + esc(F(p, 'tagline')) + '</p>' + (li ? '<div class="sh-links">' + li + '</div>' : '') + '</div>' + (logo ? '<img src="' + esc(logo) + '" alt="">' : '') + '</div>' +
      '<div class="sh-in"><p class="sh-sum">' + esc(F(p, 'summary')) + '</p>' + (F(p, 'note') ? '<p style="margin-top:1em">' + esc(F(p, 'note')) + '</p>' : '') + '</div>' +
      '<div class="gal" tabindex="0" role="region" aria-label="' + esc(n) + '">' + gal + '</div>' +
      '<div class="sh-in sh-cols"><div><h3>' + t('does') + '</h3><ul>' + (p['features_' + lang] || p.features_ar || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3>' + t('facts') + '</h3><dl class="facts">' + fact('on', plats(p)) + fact('sector', L(cat)) + fact('client', F(p, 'client')) + fact('year', p.year) + fact('status', L(B.statuses[p.status])) +
      (p.stats || []).map(function (s) { return '<div><dt class="num">' + esc(s.value) + '</dt><dd>' + esc(L(s)) + '</dd></div>'; }).join('') + '</dl></div></div>' +
      '<div class="sh-foot"><span>' + t('same') + '</span><a class="btn dark" target="_blank" rel="noopener" href="' + esc(wa(t('msg', n))) + '">' + t('wa') + '</a></div>';
    sheet.scrollTop = 0;
  }
  function show(id, push) {
    var i = P.indexOf(byId[id]); if (i < 0) return;
    cur = i; fill();
    if (push) { if (sheet.open) history.replaceState({ p: id }, '', '#' + id); else { history.pushState({ p: id }, '', '#' + id); pushed = true; } }
    if (!sheet.open) { sheet.showModal(); root.classList.add('locked'); }
  }
  sheet.addEventListener('close', function () {
    root.classList.remove('locked'); body.innerHTML = '';
    if (byId[location.hash.slice(1)]) { if (pushed) history.back(); else history.replaceState(null, '', location.pathname + location.search); }
    pushed = false;
  });
  sheet.addEventListener('click', function (e) {
    if (e.target === sheet || e.target.closest('[data-x]')) { sheet.close(); return; }
    var g = e.target.closest('[data-go]'); if (g) { show(P[(cur + +g.dataset.go + P.length) % P.length].id, true); $('[data-go="' + g.dataset.go + '"]', body).focus(); }
  });
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); show(o.dataset.open, true); }
  });
  addEventListener('popstate', function () { var id = location.hash.slice(1); if (byId[id]) show(id, false); else if (sheet.open) { pushed = false; sheet.close(); } });

  $('#yr').textContent = new Date().getFullYear();
  setLang(lang, false); onScroll();
  if (byId[location.hash.slice(1)]) show(location.hash.slice(1), false);
})();
