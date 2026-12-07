// 다크 모드 전환과 맨 위로 이동 버튼
(function () {
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function current() {
    var t = root.getAttribute('data-theme');
    if (t === 'dark' || t === 'light') return t;
    return media && media.matches ? 'dark' : 'light';
  }

  var sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var up = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';

  var fab = document.createElement('div');
  fab.className = 'fab';
  fab.innerHTML =
    '<button type="button" class="theme-toggle"></button>' +
    '<button type="button" class="to-top is-hidden" aria-label="맨 위로 이동" title="맨 위로 이동" tabindex="-1">' + up + '</button>';
  document.body.appendChild(fab);

  var themeBtn = fab.querySelector('.theme-toggle');
  var topBtn = fab.querySelector('.to-top');

  function paint() {
    var dark = current() === 'dark';
    themeBtn.innerHTML = dark ? sun : moon;
    var label = dark ? '라이트 모드로 전환' : '다크 모드로 전환';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.setAttribute('title', label);
  }

  themeBtn.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    paint();
  });
  if (media && media.addEventListener) media.addEventListener('change', paint);
  paint();

  function onScroll() {
    var show = window.scrollY > 600;
    topBtn.classList.toggle('is-hidden', !show);
    topBtn.tabIndex = show ? 0 : -1;
  }
  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 지금 보고 있는 섹션의 메뉴 버튼 강조
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a[href^="#"]'));
  if (links.length) {
    var ids = links.map(function (a) { return a.getAttribute('href').slice(1); });

    function setActive(a) {
      links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
      if (!a) return;
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'true');
      var menu = a.parentNode;
      if (menu.scrollWidth > menu.clientWidth) menu.scrollLeft = a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2;
    }

    // 화면 높이의 40% 지점을 지난 마지막 섹션을 현재 섹션으로 본다. 페이지 끝에 닿으면 마지막 섹션이다.
    function update() {
      var doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) { setActive(links[links.length - 1]); return; }
      var line = window.innerHeight * 0.4, hit = null;
      ids.forEach(function (id, i) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) hit = links[i];
      });
      setActive(hit);
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    links.forEach(function (a) {
      a.addEventListener('click', function () { setActive(a); });
    });
    update();
  }
})();
