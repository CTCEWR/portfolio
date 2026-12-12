/* ==========================================================================
   Works page — filter by category and year, horizontal scrolling
   - Click "Graphic Design" / "Analog" → only that category (click again to clear)
   - Click "2025" / "2026"             → only that year (click again to clear)
   - Category + year can be combined (e.g. Analog + 2026)
   - A work with data-category="graphic analog" shows under either category
   - Reset → show everything
   ========================================================================== */
(function () {
  'use strict';

  var strip = document.getElementById('works-strip');
  if (!strip) return;

  var buttons = document.querySelectorAll('[data-filter]');
  var resetBtn = document.querySelector('[data-reset]');
  var groups = strip.querySelectorAll('.year-group');
  var empty = strip.querySelector('.works-empty');

  var state = { category: null, year: null };

  function apply() {
    var total = 0;

    groups.forEach(function (group) {
      var yearOk = !state.year || group.dataset.worksYear === state.year;
      var shownInGroup = 0;

      group.querySelectorAll('.work').forEach(function (work) {
        var cats = work.dataset.category.split(' ');
        var catOk = !state.category || cats.indexOf(state.category) !== -1;
        var show = yearOk && catOk;

        work.classList.toggle('is-hidden', !show);
        if (show) {
          // restart the fade-in so the new selection animates in
          work.style.animation = 'none';
          void work.offsetWidth;
          work.style.animation = '';
          shownInGroup++;
        }
      });

      group.classList.toggle('is-hidden', shownInGroup === 0);
      total += shownInGroup;
    });

    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(state[btn.dataset.filter] === btn.dataset.value));
    });
    if (resetBtn) resetBtn.disabled = !state.category && !state.year;
    if (empty) empty.hidden = total > 0;

    strip.scrollTo({ left: 0, behavior: 'smooth' });
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.dataset.filter;
      state[key] = state[key] === btn.dataset.value ? null : btn.dataset.value;
      apply();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state.category = null;
      state.year = null;
      apply();
    });
  }

  /* Mouse wheel scrolls the strip sideways (desktop) */
  strip.addEventListener('wheel', function (e) {
    if (window.matchMedia('(max-width: 767px)').matches) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      strip.scrollLeft += e.deltaY;
    }
  }, { passive: false });

  if (resetBtn) resetBtn.disabled = true;
})();
