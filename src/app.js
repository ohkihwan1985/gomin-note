/* 고민노트 — 화면 동작 (테마 · 카테고리 필터 · 셀프 체크 · 읽기 진행률 · 목차 강조) */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------ 테마 ------------------------------ */
  var themeBtn = document.getElementById('themeToggle');
  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = doc.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? '낮 모드로 바꾸기' : '밤 모드로 바꾸기');
  }
  if (themeBtn) {
    syncThemeButton();
    themeBtn.addEventListener('click', function () {
      var next = doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      doc.setAttribute('data-theme', next);
      try {
        localStorage.setItem('gomin-theme', next);
      } catch (e) {}
      syncThemeButton();
    });
  }

  /* ------------------------------ 헤더 스크롤 상태 ------------------------------ */
  var header = document.querySelector('[data-header]');
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ------------------------------ 카테고리 필터 + 검색 ------------------------------ */
  var grid = document.getElementById('cardGrid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.article-card'));
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var searchInput = document.getElementById('searchInput');
    var countEl = document.getElementById('filterCount');
    var emptyEl = document.getElementById('filterEmpty');
    var resetBtn = document.querySelector('[data-reset-filter]');
    var active = 'all';

    function chipLabel(key) {
      for (var i = 0; i < chips.length; i++) {
        if (chips[i].getAttribute('data-filter') === key) return chips[i].textContent.trim();
      }
      return key;
    }

    function syncUrl() {
      try {
        var url = new URL(window.location.href);
        if (active === 'all') url.searchParams.delete('cat');
        else url.searchParams.set('cat', active);
        window.history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
      } catch (e) {}
    }

    function applyFilter() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var shown = 0;
      cards.forEach(function (card) {
        var okCat = active === 'all' || card.getAttribute('data-category') === active;
        var hay = card.getAttribute('data-search') || '';
        var okQ = !q || hay.indexOf(q) !== -1;
        var show = okCat && okQ;
        card.hidden = !show;
        if (show) shown++;
      });
      chips.forEach(function (chip) {
        var on = chip.getAttribute('data-filter') === active;
        chip.classList.toggle('is-active', on);
        chip.setAttribute('aria-pressed', String(on));
      });
      if (countEl) {
        countEl.textContent = q
          ? '“' + searchInput.value.trim() + '” 검색 결과 ' + shown + '개'
          : (active === 'all' ? '전체' : chipLabel(active)) + ' ' + shown + '개의 고민 노트';
      }
      if (emptyEl) emptyEl.hidden = shown !== 0;
      grid.hidden = shown === 0;
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        active = chip.getAttribute('data-filter') || 'all';
        syncUrl();
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        active = 'all';
        if (searchInput) searchInput.value = '';
        syncUrl();
        applyFilter();
        if (searchInput) searchInput.focus();
      });
    }

    var params = new URLSearchParams(window.location.search);
    var initial = params.get('cat');
    if (initial && chips.some(function (c) { return c.getAttribute('data-filter') === initial; })) {
      active = initial;
    }
    applyFilter();
  }

  /* ------------------------------ 셀프 체크박스 ------------------------------ */
  var checkCards = document.querySelectorAll('[data-check-card]');
  Array.prototype.forEach.call(checkCards, function (card) {
    var inputs = Array.prototype.slice.call(card.querySelectorAll('[data-check-item]'));
    var countEl = card.querySelector('[data-check-count]');
    var msgEl = card.querySelector('[data-check-msg]');
    var meter = card.querySelector('[data-check-meter]');

    function updateCheck() {
      var n = 0;
      inputs.forEach(function (input) {
        if (input.checked) n++;
      });
      if (countEl) countEl.textContent = n + ' / ' + inputs.length;
      if (meter) meter.style.width = inputs.length ? Math.round((n / inputs.length) * 100) + '%' : '0%';
      var msg = card.getAttribute('data-msg-' + n);
      if (msgEl && msg && msgEl.textContent !== msg) msgEl.textContent = msg;
      card.setAttribute('data-checked', String(n));
    }

    inputs.forEach(function (input) {
      input.addEventListener('change', updateCheck);
    });
    updateCheck();
  });

  /* ------------------------------ 읽기 진행률 ------------------------------ */
  var progressBar = document.querySelector('[data-read-progress]');
  if (progressBar) {
    var ticking = false;
    var updateProgress = function () {
      ticking = false;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var docHeight = doc.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressBar.style.width = (ratio * 100).toFixed(1) + '%';
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateProgress);
        }
      },
      { passive: true },
    );
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  /* ------------------------------ 목차 현재 위치 ------------------------------ */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc-desktop a[href^="#"]'));
  if (tocLinks.length) {
    var targets = tocLinks
      .map(function (link) {
        var id = link.getAttribute('href').slice(1);
        var el = document.getElementById(id);
        return el ? { link: link, el: el } : null;
      })
      .filter(Boolean);

    var updateToc = function () {
      var current = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].el.getBoundingClientRect().top <= 130) current = targets[i];
      }
      tocLinks.forEach(function (l) {
        l.classList.toggle('is-current', current && l === current.link);
      });
    };
    window.addEventListener('scroll', updateToc, { passive: true });
    updateToc();
  }

  /* ------------------------------ 모바일 목차 링크 클릭 시 닫기 ------------------------------ */
  var tocMobile = document.querySelector('.toc-mobile');
  if (tocMobile) {
    tocMobile.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a') && !reduceMotion) {
        tocMobile.removeAttribute('open');
      }
    });
  }
})();
