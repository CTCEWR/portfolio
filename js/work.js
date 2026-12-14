/* ==========================================================================
   Work pages
   - Single work page:  ← / → keys go to the previous / next work
   - Project strip page: mouse wheel and ← / → scroll sideways,
                         panels fade in as they come into view
   ========================================================================== */
(function () {
  'use strict';

  var prev = document.querySelector('[data-work-prev]');
  var next = document.querySelector('[data-work-next]');
  var strip = document.getElementById('project-strip');

  document.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('menu-open')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    if (strip) {
      e.preventDefault();
      var dir = e.key === 'ArrowRight' ? 1 : -1;
      strip.scrollBy({ left: dir * window.innerWidth * 0.5, behavior: 'smooth' });
    } else {
      if (e.key === 'ArrowLeft' && prev) window.location.href = prev.href;
      if (e.key === 'ArrowRight' && next) window.location.href = next.href;
    }
  });

  if (!strip) return;

  /* vertical mouse wheel → horizontal scroll */
  strip.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      strip.scrollLeft += e.deltaY;
    }
  }, { passive: false });

  /* fade panels in as they enter the screen */
  var items = strip.querySelectorAll('.project-panel, .project-strip > .project-text');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { root: strip, rootMargin: '0px -8% 0px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }
})();
