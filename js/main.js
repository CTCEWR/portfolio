/* ==========================================================================
   Oscar Cheung Tsun Chit — Portfolio scripts
   ========================================================================== */
/* ---------- Loading screen (css/loader.css) ----------
   Covers the page until all its photos have loaded, so they appear all at once.
   Stays at least MIN_MS (so the logo animation can play) and at most MAX_MS
   (so a very large photo on a slow connection never keeps the page hidden). */
(function () {
  var loader = document.getElementById('loading-screen');
  var body = document.body;
  if (!loader) { body.classList.add('is-loaded'); return; }

  var isHome = body.classList.contains('page-home');
  var MIN_MS = isHome ? 3000 : 1500;
  var MAX_MS = 10000;

  /* sub pages: draw the logo already on the page inside the loader */
  var wrapper = loader.querySelector('.loader-wrapper');
  if (wrapper && !wrapper.querySelector('svg')) {
    var logo = document.querySelector('.site-logo svg, .hero__logo svg');
    if (logo) {
      var copy = logo.cloneNode(true);
      copy.removeAttribute('id');
      wrapper.appendChild(copy);
    }
  }

  body.classList.add('loading-active');

  var done = false;
  var hide = function () {
    if (done) return;
    done = true;
    loader.classList.add('loader-hidden');
    body.classList.add('is-loaded');   // starts the hero intro animation on the home page (css/home-anim.css)
    body.classList.remove('loading-active');
  };
  /* performance.now() counts from when the page was opened */
  var after = function (ms) { setTimeout(hide, Math.max(0, ms - performance.now())); };

  if (document.readyState === 'complete') after(MIN_MS);
  else window.addEventListener('load', function () { after(MIN_MS); });
  after(MAX_MS);
})();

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
      // ---- Even spacing: push neighbours out by exactly what the centre work grows ----
      var lastCenter = -1;   // position (in the track) of the current centre slide

      var pushNeighbours = function (animate) {
        var $all = $slider.find('.slick-slide');
        var $centers = $all.filter('.slick-center');
        if (!$centers.length) return;

        // When looping round, slick marks both the real slide and its copy as centre:
        // use the one next to the previous centre (the one actually sliding in).
        var center = $all.index($centers[0]);
        $centers.each(function () {
          var i = $all.index(this);
          if (lastCenter >= 0 && Math.abs(i - lastCenter) < Math.abs(center - lastCenter)) center = i;
        });
        if (!animate) {
          // after slick's invisible jump from a copy back to the real slide
          center = $all.index($centers.filter(':not(.slick-cloned)')[0] || $centers[0]);
        }
        lastCenter = center;

        var zoom = parseFloat(getComputedStyle($slider[0]).getPropertyValue('--works-zoom')) || 1;
        var card = $all.eq(center).find('.work-card')[0];
        var push = card ? (zoom - 1) / 2 * card.offsetWidth : 0;

        $all.each(function (i) {
          if (!animate) this.style.transition = 'none';
          this.style.transform = i < center ? 'translateX(' + -push + 'px)'
                               : i > center ? 'translateX(' + push + 'px)' : '';
        });
        if (!animate) {
          void $slider[0].offsetWidth;   // apply instantly, then restore the animation
          $all.each(function () { this.style.transition = ''; });
        }
      };

      $slider.on('init', function () { pushNeighbours(false); });
      $slider.on('beforeChange', function () { setTimeout(function () { pushNeighbours(true); }, 0); });
      $slider.on('afterChange', function () { pushNeighbours(false); });
      $slider.on('setPosition', function () { pushNeighbours(false); });

      $slider.slick({
        centerMode: true,
        variableWidth: true,    // each work keeps its own width → equal gaps (see css --works-gap)
        slidesToShow: 3,
        infinite: true,
        dots: true,
        arrows: false,
        speed: 700,
        cssEase: 'cubic-bezier(.65, 0, .35, 1)',
        swipeToSlide: true,
        responsive: [
          { breakpoint: 768, settings: { slidesToShow: 1 } }
        ]
      });

      // images change the width of each work once they load → re-measure
      $slider.find('img').on('load', function () { $slider.slick('setPosition'); });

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
