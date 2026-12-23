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

  /* cup line-up: every 2 seconds each cup cross-fades into a different flavour */
  var shuffle = strip.querySelector('[data-cup-shuffle]');
  if (shuffle) {
    var cups = Array.prototype.slice.call(shuffle.querySelectorAll('img'));
    var flavours = cups.map(function (img) { return { src: img.src, alt: img.alt, style: img.getAttribute('style') || '' }; });
    var order = flavours.map(function (_, i) { return i; });

    /* wrap each cup in a slot holding two layers, so one can fade over the other */
    var slots = cups.map(function (img) {
      var slot = document.createElement('div');
      slot.className = 'cup-shuffle__slot';
      img.parentNode.insertBefore(slot, img);
      var back = document.createElement('img');
      back.alt = '';
      back.setAttribute('aria-hidden', 'true');
      img.classList.add('is-shown');
      slot.appendChild(img);
      slot.appendChild(back);
      return { front: img, back: back };
    });

    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still && cups.length > 1) {
      setInterval(function () {
        if (document.hidden) return;
        /* new random order where no cup keeps the same flavour */
        var next;
        do {
          next = order.slice();
          for (var i = next.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = next[i]; next[i] = next[j]; next[j] = t;
          }
        } while (next.some(function (f, i) { return f === order[i]; }));
        order = next;

        slots.forEach(function (slot, i) {
          var f = flavours[order[i]];
          slot.back.src = f.src;
          slot.back.alt = f.alt;
          slot.back.setAttribute('style', f.style);
          slot.back.removeAttribute('aria-hidden');
          slot.front.alt = '';
          slot.front.setAttribute('aria-hidden', 'true');
          slot.back.classList.add('is-shown');
          slot.front.classList.remove('is-shown');
          var t = slot.front; slot.front = slot.back; slot.back = t;
        });
      }, 2000);
    }
  }

  /* fade panels in as they enter the screen */
  var items = strip.querySelectorAll('.project-panel, .project-strip > .project-text, .project-spec');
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
