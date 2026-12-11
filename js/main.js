/* ==========================================================================
   Oscar Cheung Tsun Chit — Portfolio scripts
   ========================================================================== */
document.body.classList.add('loading-active');

window.addEventListener('load', function () {
  const loader = document.getElementById('loading-screen');

  if (!loader) return;

  setTimeout(() => {
    loader.classList.add('loader-hidden');
    document.body.classList.remove('loading-active');
  }, 3000);
});

(function () {
  'use strict';

  var body = document.body;

  /* ---------- 1. Grey placeholder for photos not added yet ---------- */
  document.querySelectorAll('img').forEach(function (img) {
    var markMissing = function () { img.classList.add('is-missing'); };
    if (img.complete && img.naturalWidth === 0) markMissing();
    img.addEventListener('error', markMissing);
    img.addEventListener('load', function () { img.classList.remove('is-missing'); });
  });

  /* ---------- 2. Hamburger: appears after scrolling past the hero nav ---------- */
  var burger = document.querySelector('.hamburger');
  var menu = document.getElementById('menu-overlay');
  var trigger = document.querySelector('[data-burger-trigger]');

  if (burger && menu) {
    if (trigger && 'IntersectionObserver' in window) {
      // Home page: show only once the big nav in the hero has left the screen
      new IntersectionObserver(function (entries) {
        burger.classList.toggle('is-visible', !entries[0].isIntersecting);
      }).observe(trigger);
    } else {
      // Sub pages (no hero nav): always visible
      burger.classList.add('is-visible');
    }

    var setMenu = function (open) {
      body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', String(!open));
    };

    burger.addEventListener('click', function () {
      setMenu(!body.classList.contains('menu-open'));
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---------- 3. Back to top ---------- */
  document.querySelectorAll('[data-back-to-top]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ---------- 4. Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 5. Scroll reveal: [data-reveal] fades up when it enters ---------- */
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px' });
      reveals.forEach(function (el) { revealObserver.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* ---------- 6. Profile timeline: arrow grows down as you scroll ---------- */
  var arrowSection = document.querySelector('[data-arrow-progress]');
  if (arrowSection && !reduceMotion) {
    var ticking = false;
    var updateArrow = function () {
      var rect = arrowSection.getBoundingClientRect();
      var start = window.innerHeight * 0.85;          // starts drawing when the section is 85% down the screen
      var progress = (start - rect.top) / (rect.height * 0.9);
      progress = Math.min(1, Math.max(0, progress));
      arrowSection.style.setProperty('--p', progress.toFixed(4));
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(updateArrow); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', updateArrow);
    updateArrow();
  }

  /* ---------- 7. Works carousel (slick.js) — "museum" behaviour ---------- */
  if (window.jQuery && jQuery.fn.slick) {
    var $slider = jQuery('.works-slider');

    if ($slider.length) {
      $slider.slick({
        centerMode: true,
        centerPadding: '9vw',   // how much of the outer works peeks in at the edges
        slidesToShow: 3,
        infinite: true,
        dots: true,
        arrows: false,
        speed: 700,
        cssEase: 'cubic-bezier(.65, 0, .35, 1)',
        swipeToSlide: true,
        responsive: [
          { breakpoint: 768, settings: { slidesToShow: 1, centerPadding: '20vw' } }
        ]
      });

      // Side work clicked → glide it to the centre (like stepping up to it).
      // Centre work clicked → the link opens its description page.
      $slider.on('click', '.work-card', function (e) {
        var $slide = jQuery(this).closest('.slick-slide');
        if (!$slide.hasClass('slick-center')) {
          e.preventDefault();
          $slider.slick('slickGoTo', $slide.data('slick-index'));
        }
      });
    }
  }
})();
