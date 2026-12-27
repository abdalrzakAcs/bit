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
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var upright = matchMedia('(max-aspect-ratio: 1/1)');
  var T = {
    ar: { close: 'إغلاق', prev: 'السابق', next: 'التالي', on: 'يعمل على', sector: 'القطاع', status: 'الحالة', client: 'العميل', film: 'فيديو', same: 'تريد نظاماً مثله لعملك؟', wa: 'راسلنا على واتساب', msg: 'مرحباً بت، شفت مشروع «{n}» وبدي نظام مشابه لعملي.', open: 'افتح مشروع {n}', enter: 'ادخل المشروع' },
    en: { close: 'Close', prev: 'Previous', next: 'Next', on: 'Runs on', sector: 'Sector', status: 'Status', client: 'Client', film: 'Video', same: 'Want a system like this for your work?', wa: 'Message us on WhatsApp', msg: 'Hello BiT, I saw “{n}” and I would like something similar for my work.', open: 'Open {n}', enter: 'Step inside' }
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

  /* ---- the works: one place per project, its real screen running on the device ---- */
  var A = 'assets/projects/', Z = 'assets/works/s/';
  /* name: [width, height, Arabic, English] */
  var PIC = {'cafe-cashier': [1439, 1000, 'واجهة الكاشير', 'The cashier screen'], 'cafe-kitchen': [1600, 900, 'شاشة التحضير في المطبخ', 'The kitchen screen'], 'cafe-menu': [640, 1385, 'المنيو على موبايل الزبون', 'The menu on a customer’s phone'], 'cafe-ready': [1440, 900, 'شاشة «جاهز للاستلام»', 'The “ready for pickup” screen'], 'cafe-waiter': [1180, 820, 'شاشة الغرسون بمخطط الطاولات', 'The waiter’s table plan'], 'dental-classic': [1480, 833, 'صفحة العيادة بهوية «كلاسيك»', 'The clinic’s page, Classic look'], 'dental-emerald': [1480, 833, 'صفحة العيادة بهوية «زمرّدي»', 'The clinic’s page, Emerald look'], 'dental-luxury': [1480, 833, 'صفحة العيادة بهوية «فخامة»', 'The clinic’s page, Luxury look'], 'guide-article': [640, 1138, 'مادة من الكود', 'An article of the code'], 'guide-glossary': [640, 1138, 'معجم المصطلحات', 'Glossary'], 'guide-home': [640, 1138, 'الرئيسية', 'Home'], 'guide-maps': [640, 1138, 'الخرائط الذهنية', 'Mind maps'], 'guide-quiz': [640, 1138, 'بنك الأسئلة', 'Question bank'], 'guide-section': [640, 1138, 'تسليح مقطع', 'Reinforcing a section'], 'guide-tools': [640, 1138, 'أدوات الحساب', 'Calculation tools'], 'kolb-start': [640, 1385, 'بداية الاختبار', 'The start of the test'], 'masri-mobile': [560, 4308, 'الموقع على الموبايل', 'The website on a phone'], 'masri-site': [1200, 3000, 'موقع شركة مصري', 'The Masri company website'], 'myexams-hello': [600, 1333, 'شاشة الترحيب', 'Welcome screen'], 'myexams-lectures': [432, 952, 'محاضرات وملخصات المادة', 'Lectures and summaries of a subject'], 'myexams-publish': [600, 1333, 'منصة النشر للأساتذة', 'Publishing platform for teachers'], 'myexams-result': [432, 952, 'نتيجة الاختبار', 'Quiz result'], 'mystore-cart': [640, 1427, 'السلة والكوبونات', 'Cart and coupons'], 'mystore-home': [640, 1427, 'الصفحة الرئيسية للتطبيق', 'The app’s home screen'], 'mystore-item': [640, 1427, 'تفاصيل المنتج', 'Product details'], 'mystore-list': [640, 1427, 'المنتجات بفئات مرتّبة', 'Products in neat categories'], 'mystore-web': [1440, 900, 'المتجر على الويب', 'The web store'], 'osea-certificate': [640, 1345, 'شهادة موثّقة، مثال تجريبي', 'A verified certificate, demo data'], 'osea-exam': [640, 1345, 'سؤال من الامتحان التجريبي', 'A question from the practice exam'], 'osea-home': [640, 1345, 'الصفحة الرئيسية للتطبيق', 'The app’s home screen'], 'osea-lessons': [640, 1345, 'الفيديوهات التدريبية', 'Training videos'], 'osea-library': [640, 1345, 'مكتبة الأكواد', 'The code library'], 'osea-reader': [640, 1345, 'القارئ المحمي بعلامة مائية', 'The protected reader with its watermark'], 'osea-web': [1366, 659, 'الموقع العام للمنصة', 'The platform’s public website'], 'points-card': [640, 1387, 'صفحة نقاط العلبي', 'The Olabi Points page'], 'points-hello': [640, 1385, 'التعريف داخل التطبيق', 'The app’s introduction'], 'points-how': [390, 844, 'كيف تُجمع النقاط', 'How points are collected'], 'points-poster': [1414, 1000, 'ملصق التسجيل في الفرع', 'The sign-up poster in the branch'], 'qalam-attendance': [1178, 737, 'تسجيل الحضور', 'Taking attendance'], 'qalam-dash': [1179, 737, 'لوحة القيادة في قلم', 'The Qalam dashboard'], 'qalam-parent': [463, 1072, 'تطبيق وليّ الأمر', 'The parent app'], 'qalam-reports': [1133, 708, 'التقارير والإحصاءات', 'Reports and statistics'], 'qalam-site': [1200, 2167, 'موقع قلم', 'The Qalam website']};
  /* where the glass sits inside each picture: [picture width, height, corners] */
  var AT = {'cafe-system': {'land': [1920, 1080, [[66.2, 324.9], [999.5, 314.3], [1025.6, 950.7], [59.1, 982.9]]], 'ar': 1.4407, 'r': 0.0157, 'port': [1080, 2160, [[93.2, 1152.7], [944.0, 1129.0], [989.8, 1731.0], [96.0, 1793.2]]]}, 'dental': {'land': [1920, 1080, [[82.8, 130.1], [1093.3, 133.9], [1095.5, 686.7], [93.7, 703.3]]], 'ar': 1.7767, 'r': 0.011, 'port': [1080, 2160, [[124.8, 1015.6], [928.2, 1013.6], [930.5, 1455.7], [128.4, 1483.3]]]}, 'engineer-guide': {'land': [1920, 1080, [[240.9, 312.1], [645.2, 310.4], [652.4, 1024.7], [240.0, 1034.4]]], 'ar': 0.5625, 'r': 0.1128, 'port': [1080, 2160, [[233.2, 1053.4], [753.6, 1044.6], [776.9, 1971.5], [249.3, 2008.0]]]}, 'kolb': {'land': [1920, 1080, [[260.3, 290.6], [609.4, 288.1], [619.2, 1037.6], [265.7, 1047.1]]], 'ar': 0.4621, 'r': 0.1327, 'port': [1080, 2160, [[238.7, 1023.6], [737.2, 1011.0], [752.1, 2038.0], [273.2, 2077.1]]]}, 'masri': {'land': [1920, 1080, [[91.9, 343.6], [940.9, 335.0], [922.6, 790.4], [127.7, 815.6]]], 'ar': 1.6, 'r': 0.0168, 'port': [1080, 2160, [[114.3, 1158.3], [882.5, 1134.6], [829.5, 1510.0], [141.1, 1555.0]]]}, 'myexams': {'land': [1920, 1080, [[291.4, 282.9], [618.7, 280.2], [630.9, 1001.3], [298.6, 1011.7]]], 'ar': 0.45, 'r': 0.1363, 'port': [1080, 2160, [[270.1, 984.5], [711.3, 972.6], [732.7, 1919.5], [304.0, 1957.2]]]}, 'mystore': {'land': [1920, 1080, [[264.1, 289.1], [604.8, 286.8], [614.7, 1036.5], [271.2, 1045.7]]], 'ar': 0.45, 'r': 0.1363, 'port': [1080, 2160, [[244.8, 1023.0], [732.8, 1010.7], [744.1, 2032.7], [280.0, 2070.5]]]}, 'olabi-points': {'land': [1920, 1080, [[260.6, 290.6], [609.1, 288.1], [618.9, 1037.6], [266.1, 1047.1]]], 'ar': 0.4613, 'r': 0.133, 'port': [1080, 2160, [[239.1, 1023.6], [736.7, 1011.0], [751.6, 2038.0], [273.7, 2077.1]]]}, 'osea': {'land': [1920, 1080, [[281.3, 281.3], [628.0, 278.5], [640.3, 999.9], [289.5, 1010.8]]], 'ar': 0.4758, 'r': 0.1289, 'port': [1080, 2160, [[256.8, 984.0], [725.5, 971.3], [742.9, 1913.7], [291.4, 1953.3]]]}, 'qalam': {'land': [1920, 1080, [[87.8, 344.6], [940.7, 336.0], [922.3, 793.2], [124.0, 818.6]]], 'ar': 1.6, 'r': 0.0168, 'port': [1080, 2160, [[111.1, 1161.1], [884.9, 1137.0], [831.4, 1514.5], [138.4, 1560.2]]]}};
  /* s surface, k ink on it, soft a pale companion; on: what runs on the device; page: how the project page unfolds.
     h and p point at the project's own feature lines, or carry their own words */
  var SCENES = [
    { id: 'myexams', n: ['ماي اكزامس', 'My Exams'], s: '#FF7900', k: '#1c130b', soft: '#ffe7d1', film: 'media/wall-myexams.mp4', on: ['media/wall-myexams.jpg'],
      page: [{ t: 'fan', m: ['myexams-publish', 'myexams-lectures', '*', 'myexams-result', 'myexams-hello'] },
        { t: 'side', b: 'paper', h: 1, p: [0, 5], m: ['myexams-result', 'myexams-lectures'] },
        { t: 'film', b: 'ink', h: 2, p: [3] },
        { t: 'side', b: 'soft', h: 4, p: [], m: ['myexams-publish'] }] },
    { id: 'mystore', n: ['متجري', 'My Syrian Store'], s: '#0b7a55', k: '#ffffff', soft: '#d9efe4', film: 'media/hero-mystore.mp4', on: ['media/hero-mystore.jpg'],
      page: [{ t: 'fan', m: ['mystore-item', 'mystore-list', '*', 'mystore-cart', 'mystore-home'] },
        { t: 'side', b: 'paper', h: 0, p: [2], m: ['mystore-list', 'mystore-home'] },
        { t: 'wide', b: 'soft', h: ['المتجر نفسه على الويب', 'The same store on the web'], p: [], m: ['mystore-web'] },
        { t: 'side', b: 'paper', h: 1, p: [3], m: ['mystore-cart'] },
        { t: 'say', b: 'ink', p: [4, 5] }] },
    { id: 'osea', n: ['نقابة المهندسين', 'Engineers Syndicate'], s: '#003471', k: '#ffffff', soft: '#dfe8f3', on: ['osea-home', 'osea-library', 'osea-exam', 'osea-certificate'],
      page: [{ t: 'fan', m: ['osea-lessons', 'osea-library', 'osea-home', 'osea-exam', 'osea-certificate'] },
        { t: 'side', b: 'paper', h: 0, p: [], m: ['osea-reader', 'osea-library'] },
        { t: 'wide', b: 'soft', h: ['الموقع العام للمنصة', 'The platform’s public website'], p: [4], m: ['osea-web'] },
        { t: 'side', b: 'paper', h: 2, p: [1], m: ['osea-exam', 'osea-lessons'] },
        { t: 'side', b: 'ink', h: 3, p: [], m: ['osea-certificate'] }] },
    { id: 'qalam', n: ['قلم', 'Qalam'], s: '#1d4fc4', k: '#ffffff', soft: '#dfe8f8', on: ['qalam-dash', 'qalam-attendance', 'qalam-reports'],
      page: [{ t: 'open', m: ['qalam-dash'] },
        { t: 'wide', b: 'paper', h: 0, p: [2], m: ['qalam-attendance'] },
        { t: 'side', b: 'soft', h: 4, p: [1], m: ['qalam-parent'] },
        { t: 'wide', b: 'paper', h: 3, p: [5], m: ['qalam-reports'] },
        { t: 'tall', b: 'ink', h: ['موقع قلم', 'The Qalam website'], p: [], m: ['qalam-site'] }] },
    { id: 'cafe-system', n: ['بن العلبي', 'Olabi Coffee'], s: '#05413a', k: '#f5f2ec', soft: '#e6e4da', on: ['cafe-waiter', 'cafe-cashier'],
      page: [{ t: 'open', m: ['cafe-kitchen'] },
        { t: 'side', b: 'paper', h: 0, p: [], m: ['cafe-menu'] },
        { t: 'wide', b: 'soft', h: 2, p: [1], m: ['cafe-waiter'] },
        { t: 'wide', b: 'paper', h: 3, p: [], m: ['cafe-cashier'] },
        { t: 'wide', b: 'ink', h: ['شاشة «جاهز للاستلام» للزبائن', 'A “ready for pickup” screen for customers'], p: [4, 5], m: ['cafe-ready'] }] },
    { id: 'olabi-points', n: ['نقاط العلبي', 'Olabi Points'], s: '#05413a', k: '#f7f2ea', soft: '#efe7d8', on: ['points-card', 'points-hello'],
      page: [{ t: 'fan', m: ['points-how', 'points-card', 'points-hello'] },
        { t: 'wide', b: 'soft', h: 0, p: [], m: ['points-poster'] },
        { t: 'side', b: 'paper', h: 1, p: [2], m: ['points-card'] },
        { t: 'say', b: 'ink', p: [3, 4, 5] }] },
    { id: 'engineer-guide', n: ['دليل المهندس', 'Engineer’s Guide'], s: '#e8590c', k: '#1a0f08', soft: '#fbe7d8', on: ['guide-section', 'guide-home', 'guide-tools', 'guide-glossary'],
      page: [{ t: 'fan', m: ['guide-quiz', 'guide-tools', 'guide-home', 'guide-section', 'guide-glossary'] },
        { t: 'side', b: 'paper', h: 0, p: [5], m: ['guide-article'] },
        { t: 'side', b: 'soft', h: 1, p: [], m: ['guide-section', 'guide-tools'] },
        { t: 'side', b: 'ink', h: 2, p: [4, 3], m: ['guide-quiz', 'guide-maps'] }] },
    { id: 'dental', n: ['عيادات الأسنان', 'Dental clinics'], light: 1, s: '#0b5c8c', k: '#ffffff', soft: '#d8ebf5', on: ['dental-classic', 'dental-luxury', 'dental-emerald'],
      page: [{ t: 'open', m: ['dental-classic'] },
        { t: 'say', b: 'paper', p: [0, 1, 2] },
        { t: 'wide', b: 'soft', h: 4, p: [], m: ['dental-luxury'] },
        { t: 'wide', b: 'paper', h: ['ثلاث هويات جاهزة لصفحة العيادة', 'Three ready looks for the clinic’s page'], p: [], m: ['dental-emerald'] },
        { t: 'say', b: 'ink', p: [3, 5] }] },
    { id: 'masri', n: ['شركة مصري', 'Masri Trading'], s: '#0a1f4d', k: '#ffffff', soft: '#dce9f7', roll: 1, on: ['masri-site'],
      page: [{ t: 'tall', open: 1, m: ['masri-site'] },
        { t: 'side', b: 'soft', h: 1, p: [2], m: ['masri-mobile'] },
        { t: 'say', b: 'paper', p: [0, 3] }] },
    { id: 'kolb', n: ['اختبار كولب', 'Kolb test'], s: '#5b2bb0', k: '#ffffff', soft: '#ebe3f6', on: ['kolb-start'],
      page: [{ t: 'fan', m: ['kolb-start'] },
        { t: 'say', b: 'paper', p: [0, 1, 2, 3] }] }
  ];
  var S = {}; SCENES.forEach(function (d, i) { d.i = i; S[d.id] = d; });
  var plats = function (p) { return p.platforms.map(function (x) { return L(B.platforms[x]); }).join(lang === 'ar' ? '، ' : ', '); };
  var src = function (n) { return n.indexOf('/') > 0 ? n : Z + n + '.webp'; };
  var img = function (n, alt, now) { var d = PIC[n]; return '<img src="' + src(n) + '"' + (d ? ' width="' + d[0] + '" height="' + d[1] + '"' : '') + ' alt="' + (alt && d ? esc(d[lang === 'ar' ? 2 : 3]) : '') + '"' + (now ? '' : ' loading="lazy"') + ' decoding="async">'; };

  /* the picture is laid out at its own size and then scaled to cover its box, so the corners of the glass never drift */
  function plate(d, now) {
    var a = AT[d.id], ar = a.ar, w = 1000, h = Math.round(w / ar);
    var inner = d.film && !STILL ? '<video muted loop playsinline preload="none" poster="' + d.on[0] + '" data-src="' + d.film + '" tabindex="-1"></video>' : d.on.map(function (n, i) { return img(n, 0, now).replace('<img', '<img class="' + (i ? '' : 'on') + '"'); }).join('');
    return '<div class="plate"><picture><source media="(max-aspect-ratio: 1/1)" srcset="assets/works/' + d.id + '-port.webp"><img class="bg" src="assets/works/' + d.id + '-land.webp" width="1920" height="1080" alt=""' + (now ? '' : ' loading="lazy"') + ' decoding="async"></picture>' +
      '<div class="glass' + (d.roll ? ' roll' : '') + '" style="width:' + w + 'px;height:' + h + 'px;border-radius:' + Math.round(a.r * w) + 'px">' + inner + '</div></div>';
  }
  var size = function (n) { return n.length > 24 ? 'long' : n.length > 13 ? 'mid' : ''; };
  function caption(d, tag) {
    var p = byId[d.id], n = F(p, 'name');
    return '<div class="cap"><' + tag + ' class="' + size(n) + '">' + esc(n) + '</' + tag + '><p>' + esc(F(p, 'tagline')) + '</p><span class="btn ' + (d.light ? 'dark' : 'light') + '">' + t('enter') + '</span></div>';
  }
  function wall() {
    $('#index').innerHTML = SCENES.map(function (d) { return '<li><a href="#at-' + d.id + '" data-at="' + d.i + '">' + esc(d.n[lang === 'ar' ? 0 : 1]) + '</a></li>'; }).join('');
    $('#wall').innerHTML = SCENES.map(function (d) {
      return '<a class="scene' + (d.light ? ' day' : '') + '" id="at-' + d.id + '" href="#' + d.id + '" data-open="' + d.id + '" data-scene>' + plate(d) + caption(d, 'h3') + '</a>';
    }).join('');
    settle();
  }

  /* four corners to four corners */
  function basis(q) {
    var a = q[0][0], b = q[0][1], c = q[1][0], d = q[1][1], e = q[2][0], f = q[2][1], g = q[3][0], h = q[3][1];
    var m = [a, c, e, b, d, f, 1, 1, 1], j = adj(m), v = mv(j, [g, h, 1]);
    return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
  }
  function adj(m) { return [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]]; }
  function mm(a, b) { var c = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) c[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return c; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function warp(from, to) {
    var m = mm(basis(to), adj(basis(from))), k = m[8];
    return 'matrix3d(' + [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, k, 0, m[2], m[5], 0, k].map(function (x) { return (x / k).toFixed(9); }).join(',') + ')';
  }
  var rect = function (x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; };

  /* English reads from the other side, so the picture is turned over; the screens themselves never are */
  function geo(d, box) {
    var W = box.clientWidth, H = box.clientHeight, cap = $('.cap', box), g = AT[d.id][upright.matches ? 'port' : 'land'], w = g[0], h = g[1], q = g[2], flip = lang === 'en' && !upright.matches;
    var k = Math.max(W / w, H / h), mv = 0, x, y = H - h * k, top = Math.min(q[0][1], q[1][1]), end = Math.max(q[1][0], q[2][0]);
    /* the words come first: where the window leaves too little room, the picture moves aside for them */
    if (upright.matches) { x = (W - w * k) / 2; y += Math.max(0, Math.min(cap.offsetTop + cap.offsetHeight + 26 - y - top * k, -y)); }
    else { mv = Math.max(0, Math.min(end * k + W * .03 - (W - cap.offsetWidth - (flip ? cap.offsetLeft : W - cap.offsetLeft - cap.offsetWidth)), w * k - W)); x = flip ? W - w * k + mv : -mv; }
    if (flip) q = [q[1], q[0], q[3], q[2]].map(function (p) { return [w - p[0], p[1]]; });
    return { w: w, h: h, q: q, k: k, x: x, y: y, flip: flip, at: q.map(function (p) { return [x + p[0] * k, y + p[1] * k]; }) };
  }
  function lay(box, d) {
    var g = geo(d, box), p = $('.plate', box), s = $('.glass', box), W = parseFloat(s.style.width), H = parseFloat(s.style.height);
    p.style.width = g.w + 'px'; p.style.height = g.h + 'px'; p.style.transform = 'translate(' + g.x + 'px,' + g.y + 'px) scale(' + g.k + ')';
    p.classList.toggle('flip', g.flip); s.style.transform = warp(rect(0, 0, W, H), g.q); return g;
  }
  var scenes = [], wallBox = $('#wall'), seen = -1;
  function settle() { scenes = $$('.scene', wallBox); scenes.forEach(function (e, i) { lay(e, SCENES[i]); }); seen = -1; glide(); }
  function roll(e, on) {
    $$('video', e).forEach(function (v) {
      if (on) { if (!v.src) v.src = v.dataset.src; v.muted = true; var p = v.paused && v.play(); if (p && p.catch) p.catch(function () {}); } else if (!v.paused) v.pause();
    });
    e.classList.toggle('live', on);
  }
  /* each place holds still while the next one comes over it */
  function glide() {
    if (!scenes.length) return;
    var r = wallBox.getBoundingClientRect(), vh = scenes[0].offsetHeight, p = -r.top / vh, i = Math.floor(p);
    var near = r.top < innerHeight && r.bottom > 0 && !sheet.open, key = near ? i + (p - i > .02 ? .5 : 0) : -9;
    if (!STILL) for (var n = Math.max(0, i); n <= i + 1 && n < scenes.length; n++) { var c = n === i && n < scenes.length - 1 ? clamp(p - i) : 0; $('.cap', scenes[n]).style.opacity = c ? (1 - c * 1.6).toFixed(3) : ''; scenes[n].style.setProperty('--c', c.toFixed(3)); }
    if (key === seen) return; seen = key;
    if (!STILL) scenes.forEach(function (e, n) { roll(e, near && (n === i || n === i + 1)); });
  }
  if (!STILL) setInterval(function () {
    $$('.live .glass, .fan .set').forEach(function (g) {
      var m = $$('img', g); if (m.length < 2) return;
      var k = m.findIndex(function (x) { return x.classList.contains('on'); }), nx = m[(k + 1) % m.length];
      if (nx.loading === 'lazy') nx.loading = 'eager'; if (!nx.complete || !nx.naturalWidth) return;
      m.forEach(function (x) { x.classList.toggle('was', x === m[k]); x.classList.toggle('on', x === nx); });
    });
  }, 3600);
  $('#index').addEventListener('click', function (e) {
    var a = e.target.closest('[data-at]'); if (!a) return; e.preventDefault();
    goTo(+a.dataset.at, 'auto'); scenes[+a.dataset.at].focus({ preventScroll: true });
  });
  function goTo(i, how) { root.style.scrollBehavior = 'auto'; scrollTo({ top: Math.round(wallBox.getBoundingClientRect().top + scrollY + i * scenes[0].offsetHeight), behavior: how }); root.style.scrollBehavior = ''; }

  /* ---- sectors ---- */
  function sectors() {
    $('#sectors').innerHTML = B.sectors.map(function (s) {
      return '<div><dt>' + esc(L(s)) + '</dt><dd>' + esc(F(s, 'd')).replace(/\{([\w-]+)\|([^}]+)\}/g, '<a href="#$1" data-open="$1">$2</a>') + '</dd></div>';
    }).join('');
  }

  /* ---- the balcony: scroll turns the paper into screens ---- */
  var stage = $('.stage'), pics = $$('#shots picture'), says = $$('.say'), picks = $$('#picks button'), shots = $('#shots'), hdr = $('#hdr');
  var N = pics.length, now = 0, warm = false;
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
    ledge(); glide();
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', function () { requestAnimationFrame(ledge); });
  var burger = $('#burger');
  function menu(on) { hdr.classList.toggle('open', on); burger.setAttribute('aria-expanded', String(on)); root.classList.toggle('locked', on); }
  burger.addEventListener('click', function () { menu(!hdr.classList.contains('open')); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  $('#lang').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar', true); });

  /* ---- a project: the camera goes in through its screen ---- */
  var sheet = $('#sheet'), body = $('#shBody'), page = $('#page'), fly = $('#fly'), cur = 0, pushed = false, from = '', busy = 0, want = false;
  function lines(p, a) { var f = p['features_' + lang] || p.features_ar || []; return a.map(function (x) { return '<p>' + esc(typeof x === 'number' ? f[x] : L({ ar: x[0], en: x[1] })) + '</p>'; }).join(''); }
  function dev(n, d, cls) {
    var film = n === '*', q = PIC[film ? d.on[0] : n] || [432, 960], up = q[0] < q[1], win = '';
    if (up && q[1] / q[0] > 3) { win = ' tallpic'; q = [390, 820]; }
    return '<figure class="dev ' + (up ? 'ph' : 'sc') + win + (cls || '') + '" style="aspect-ratio:' + q[0] + '/' + q[1] + '">' + (film ? (STILL ? '<img src="' + d.on[0] + '" alt="" decoding="async">' : '<video muted loop playsinline autoplay poster="' + d.on[0] + '" src="' + d.film + '" tabindex="-1"></video>') : img(n, 1)) + '</figure>';
  }
  function block(b, p, d) {
    var f = p['features_' + lang] || p.features_ar || [], h = b.h === undefined ? '' : '<h3>' + esc(typeof b.h === 'number' ? f[b.h] : b.h[lang === 'ar' ? 0 : 1]) + '</h3>';
    var say = '<div class="tx">' + h + lines(p, b.p || []) + '</div>', m = (b.m || []).map(function (n) { return dev(n, d); }).join('');
    if (b.t === 'fan') return '<div class="fan n' + b.m.length + '">' + m + '</div>';
    if (b.t === 'open') return '<div class="opener">' + m + '</div>';
    if (b.t === 'tall') return (b.open ? '<div class="opener">' : '<section class="bk tall ' + b.b + '">' + say) + '<figure class="dev sc tallpic" style="aspect-ratio:1440/860">' + img(b.m[0], 1) + '</figure>' + (b.open ? '</div>' : '</section>');
    if (b.t === 'film') return '<section class="bk side one ' + b.b + '">' + say + '<div class="ds"><figure class="dev ph" style="aspect-ratio:432/960"><video controls playsinline preload="none" poster="' + esc(p.video.poster) + '" src="' + esc(p.video.src) + '" aria-label="' + t('film') + '"></video></figure></div></section>';
    if (b.t === 'say') return '<section class="bk say-b ' + b.b + '"><div class="tx">' + lines(p, b.p) + '</div></section>';
    return '<section class="bk ' + b.t + (b.t === 'side' && b.m.length < 2 ? ' one' : '') + ' ' + b.b + '">' + say + '<div class="ds">' + m + '</div></section>';
  }
  function fill() {
    var p = P[cur], d = S[p.id], n = F(p, 'name'), links = p.links || [], nx = SCENES[(d.i + 1) % SCENES.length];
    [sheet, fly].forEach(function (e) { e.style.setProperty('--s', d.s); e.style.setProperty('--k', d.k); e.style.setProperty('--soft', d.soft); });
    var li = links.map(function (l, i) { return '<a class="' + (i ? 'lnk' : 'btn') + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(L(l)) + '</a>'; }).join('');
    var cat = B.categories.filter(function (c) { return c.key === p.category; })[0], blocks = d.page.map(function (b) { return block(b, p, d); });
    var facts = [[t('on'), plats(p)], [t('sector'), L(cat)], [t('client'), F(p, 'client')], [t('status'), L(B.statuses[p.status])]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('');
    body.innerHTML =
      '<div class="sh-bar"><button type="button" data-x autofocus>' + t('close') + '</button><span><button type="button" data-go="-1">' + t('prev') + '</button><button type="button" data-go="1">' + t('next') + '</button></span></div>' +
      '<div class="sh-top"><div class="sh-t"><h2 id="shName" class="' + size(n) + '">' + esc(n) + '</h2><div><p>' + esc(F(p, 'tagline')) + '</p>' + (li ? '<div class="sh-links">' + li + '</div>' : '') + '</div></div>' + blocks[0] + '</div>' +
      '<section class="bk sum paper"><p class="sh-sum">' + esc(F(p, 'summary')) + '</p><div><dl class="facts">' + facts + '</dl>' + (F(p, 'note') ? '<p>' + esc(F(p, 'note')) + '</p>' : '') + '</div></section>' +
      blocks.slice(1).join('') +
      '<div class="sh-foot"><p>' + t('same') + '</p><a class="btn dark" target="_blank" rel="noopener" href="' + esc(wa(t('msg', n))) + '">' + t('wa') + '</a></div>' +
      '<a class="scene nextup' + (nx.light ? ' day' : '') + '" href="#' + nx.id + '" data-next="' + nx.id + '">' + plate(nx) + caption(nx, 'h3') + '</a>';
    page.scrollTop = 0; fit(); lay($('.nextup', body), nx); $$('.fan video', body).forEach(function (v) { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () {}); }); unroll();
  }
  /* the name takes the whole line it is given */
  function fit() {
    var h = $('#shName'); if (!h || h.classList.contains('long')) return;
    h.style.setProperty('--fit', '100px'); var r = document.createRange(); r.selectNodeContents(h); var w = r.getBoundingClientRect().width; if (!w) return;
    h.style.setProperty('--fit', Math.min(Math.max(innerWidth * .118, 84), innerHeight * .3, 98 * h.clientWidth / w).toFixed(1) + 'px');
  }
  /* long pages run through their window as the reader moves */
  function unroll() {
    var vh = page.clientHeight;
    $$('.tallpic', body).forEach(function (f) {
      var r = f.getBoundingClientRect(); if (r.bottom < -80 || r.top > vh + 80) return;
      var i = f.firstElementChild, run = Math.max(0, i.offsetHeight - f.clientHeight), a = Math.min(vh * .55, page.scrollTop + r.top), p = clamp((a - r.top) / (a + r.height * .82));
      i.style.transform = 'translateY(' + (-run * p).toFixed(1) + 'px)';
    });
    var nx = $('.nextup', body); if (nx && !STILL) { var on = nx.getBoundingClientRect().top < vh; if (on !== nx.classList.contains('live')) roll(nx, on); }
  }
  var pt = false;
  page.addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(function () { pt = false; unroll(); }); } }, { passive: true });

  /* the flight. dir 1 goes in, -1 comes back out */
  function flight(box, d, dir, half, done) {
    var r = box.getBoundingClientRect(), g = geo(d, box), live = $('.glass', box), W = parseFloat(live.style.width), H = parseFloat(live.style.height);
    var Q0 = g.at.map(function (p) { return [p[0] + r.left, p[1] + r.top]; }), vw = innerWidth, vh = innerHeight, w1 = Math.max(vw, vh * W / H) * 1.1, h1 = w1 * H / W, Q1 = rect((vw - w1) / 2, h1 > vh * 1.6 ? -h1 * .06 : (vh - h1) / 2, w1, h1);
    fly.innerHTML = '<div class="plate' + (g.flip ? ' flip' : '') + '" style="width:' + g.w + 'px;height:' + g.h + 'px"><img class="bg" alt="" src="assets/works/' + d.id + (upright.matches ? '-port' : '-land') + '.webp" style="width:100%;height:100%"></div>';
    var glass = live.cloneNode(false), v = $('video', live), im = $('img.on', live) || $('img', live), c;
    if (v) { c = document.createElement('canvas'); c.width = v.videoWidth || 432; c.height = v.videoHeight || 960; if (v.readyState > 1) try { c.getContext('2d').drawImage(v, 0, 0); } catch (e) {} else c = Object.assign(new Image(), { src: d.on[0] }); }
    else c = im.cloneNode(false);
    var veil = document.createElement('div'), cp = $('.cap', box).cloneNode(true); cp.style.opacity = ''; veil.className = 'veil' + (d.light ? ' day' : '') + (dir > 0 ? '' : ' off'); veil.style.transform = 'translate(' + r.left + 'px,' + r.top + 'px)'; veil.appendChild(cp);
    c.className = 'on'; c.style.transform = im && d.roll ? getComputedStyle(im).transform : ''; glass.appendChild(c); fly.appendChild(glass); fly.appendChild(veil);
    var pl = fly.firstChild, own = rect(0, 0, W, H), Sx = w1 / Math.max(40, Q0[1][0] - Q0[0][0]), T0 = 0, span = dir > 0 ? 1050 : 850, called = false;
    function draw(e) {
      var u = (Math.pow(Sx, e) - 1) / (Sx - 1), q = Q0.map(function (p, i) { return [p[0] + (Q1[i][0] - p[0]) * u, p[1] + (Q1[i][1] - p[1]) * u]; });
      pl.style.transform = warp(g.q, q); glass.style.transform = warp(own, q);
    }
    draw(dir > 0 ? 0 : 1); fly.hidden = false;
    var ready = Promise.all($$('img', fly).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; }));
    Promise.race([ready, new Promise(function (r) { setTimeout(r, 500); })]).then(function () {
      if (dir > 0) fly.classList.add('on'); else half();
      requestAnimationFrame(function step(n) {
        if (!T0) { T0 = n; if (dir > 0) veil.classList.add('off'); } var x = clamp((n - T0) / span), e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
        draw(dir > 0 ? e : 1 - e);
        if (dir < 0 && x > .6) veil.classList.remove('off');
        if (dir > 0 && !called && x > .66) { called = true; half(); }
        if (x < 1) requestAnimationFrame(step); else done();
      });
    });
  }
  function land() { fly.hidden = true; fly.classList.remove('on'); fly.innerHTML = ''; busy = 0; if (want) { want = false; hide(); } }
  function show(id, push, box) {
    var i = P.indexOf(byId[id]); if (i < 0 || busy) return;
    if (push) { if (sheet.open) history.replaceState({ p: id }, '', '#' + id); else { history.scrollRestoration = 'manual'; history.pushState({ p: id }, '', '#' + id); pushed = true; } }
    var open = function () { cur = i; fill(); page.classList.add('on'); };
    var fresh = !sheet.open;
    if (fresh) { from = box ? 'scene' : ''; page.classList.remove('on'); body.innerHTML = ''; sheet.showModal(); }
    if (box && !STILL) { busy = 1; seen = -1; flight(box, S[id], 1, function () { page.classList.remove('on'); page.classList.add('cut'); void page.offsetWidth; page.classList.remove('cut'); open(); $('[data-x]', body).focus({ preventScroll: true }); }, function () { root.classList.add('locked'); setTimeout(land, 320); }); }
    else { open(); root.classList.add('locked'); if (fresh) $('[data-x]', body).focus({ preventScroll: true }); }
    glide();
  }
  function hide() {
    if (busy) { want = busy > 0; return; }   /* asked to leave on the way in: finish, then leave */
    if (!sheet.open) return;
    root.classList.remove('locked');
    if (from === 'scene' && STILL) goTo(S[P[cur].id].i, 'auto');
    if (from !== 'scene' || STILL) { page.classList.remove('on'); setTimeout(function () { sheet.close(); }, STILL ? 0 : 260); return; }
    var d = S[P[cur].id]; busy = -1; goTo(d.i, 'auto'); lay(scenes[d.i], d);
    flight(scenes[d.i], d, -1, function () { fly.classList.add('on'); page.classList.remove('on'); }, function () { sheet.close(); land(); });
  }
  sheet.addEventListener('cancel', function (e) { e.preventDefault(); hide(); });
  sheet.addEventListener('close', function () {
    root.classList.remove('locked'); page.classList.remove('on'); body.innerHTML = ''; seen = -1; glide();
    if (from !== 'scene' && !busy) land();
    if (byId[location.hash.slice(1)]) { if (pushed) history.back(); else history.replaceState(null, '', location.pathname + location.search); }
    pushed = false; setTimeout(function () { history.scrollRestoration = 'auto'; }, 400);
  });
  sheet.addEventListener('click', function (e) {
    if (e.target.closest('[data-x]')) { hide(); return; }
    var x = e.target.closest('[data-next]'); if (x) { e.preventDefault(); show(x.dataset.next, true, x.getBoundingClientRect().top < innerHeight * .5 ? x : null); return; }
    var g = e.target.closest('[data-go]'); if (g) { show(SCENES[(S[P[cur].id].i + +g.dataset.go + SCENES.length) % SCENES.length].id, true); $('[data-go="' + g.dataset.go + '"]', body).focus(); }
  });
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault(); var i = scenes.indexOf(o);
      /* a place that is only half in view is brought to rest first */
      if (i >= 0 && Math.abs(o.getBoundingClientRect().top) > 1) goTo(i, 'auto');
      show(o.dataset.open, true, i >= 0 ? o : null);
    }
  });
  addEventListener('popstate', function () { var id = location.hash.slice(1); if (byId[id]) { if (!sheet.open || P[cur].id !== id) show(id, false); } else if (sheet.open) { pushed = false; hide(); } });
  function relay() { scenes.forEach(function (e, i) { lay(e, SCENES[i]); }); var n = $('.nextup', body); if (n) lay(n, S[n.dataset.next]); if (sheet.open) { fit(); unroll(); } glide(); }
  addEventListener('resize', function () { requestAnimationFrame(relay); }); upright.addEventListener('change', relay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relay);

  $('#yr').textContent = new Date().getFullYear();
  setLang(lang, false); onScroll();
  if (byId[location.hash.slice(1)]) show(location.hash.slice(1), false);
})();
