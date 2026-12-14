/* Work detail page — ← / → keys go to the previous / next work */
(function () {
  'use strict';
  var prev = document.querySelector('[data-work-prev]');
  var next = document.querySelector('[data-work-next]');
  document.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('menu-open')) return;
    if (e.key === 'ArrowLeft' && prev) window.location.href = prev.href;
    if (e.key === 'ArrowRight' && next) window.location.href = next.href;
  });
})();
