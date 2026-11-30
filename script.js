/* CLOUDBERRY — interactions: nav, menu, reveals, bulletproof video, parallax */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Nav state ---------- */
  var nav = document.getElementById('site-nav');
  function onScroll() {
    nav.classList.toggle('nav--scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-menu');
  var brand = document.getElementById('nav-brand');

  function setMenu(open) {
    nav.classList.toggle('nav--open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('nav--open'));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  brand.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('nav--open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- Scroll reveals ---------- */
  var items = document.querySelectorAll('[data-reveal]');

  function revealAll() {
    items.forEach(function (el) { el.classList.add('revealed'); });
  }

  if (reduced.matches || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('revealed');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });

    if (reduced.addEventListener) {
      reduced.addEventListener('change', function (e) {
        if (e.matches) revealAll();
      });
    }
  }

  /* ============================================================
     HERO VIDEO — zero player UI, ever.
     - No controls attribute; pointer-events disabled in CSS.
     - Aspect ratio locked to the video's true dimensions:
       element hugs the artwork exactly (no letterbox, no stretch).
     - Autoplay blocked (Low Power Mode etc.)? Swap to the CSS
       wordmark INSTANTLY — never a frozen frame or play glyph —
       and retry silently on the visitor's first interaction.
     ============================================================ */
  var video = document.getElementById('logo-video');
  var fallback = document.getElementById('logo-fallback');
  var fallbackShown = false;

  function showFallback() {
    if (fallbackShown) return;
    fallbackShown = true;
    if (video) video.hidden = true;
    if (fallback) fallback.hidden = false;
  }

  function restoreVideo() {
    fallbackShown = false;
    if (fallback) fallback.hidden = true;
    if (video) video.hidden = false;
  }

  function armSilentRetry() {
    showFallback();
    var retry = function () {
      video.muted = true;
      var p = video.play();
      if (p && p.then) {
        p.then(restoreVideo).catch(function () { /* stay on fallback */ });
      } else if (!p) {
        restoreVideo(); /* legacy browsers: assume it played */
      }
    };
    window.addEventListener('pointerdown', retry, { once: true });
    window.addEventListener('keydown', retry, { once: true });
    window.addEventListener('touchstart', retry, { once: true, passive: true });
  }

  if (video) {
    if (!video.canPlayType('video/mp4')) showFallback();

    video.addEventListener('error', showFallback, true);

    video.addEventListener('loadedmetadata', function () {
      /* Exact bounding box: match the element to the video's real shape */
      if (video.videoWidth && video.videoHeight) {
        video.style.aspectRatio = video.videoWidth + ' / ' + video.videoHeight;
      }
    });

    function startVideo() {
      video.muted = true;
      var p = video.play();
      if (p && p.catch) p.catch(armSilentRetry);
    }

    if (document.readyState === 'complete') startVideo();
    else window.addEventListener('load', startVideo);
  }

  /* ---------- Subtle hero parallax (softened for the tight hero) ---------- */
  var heroMedia = document.getElementById('hero-media');

  if (!reduced.matches && heroMedia) {
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight) {
          heroMedia.style.transform = 'translate3d(0,' + (y * 0.05).toFixed(1) + 'px,0)';
        }
        ticking = false;
      });
    }, { passive: true });

    if (reduced.addEventListener) {
      reduced.addEventListener('change', function (e) {
        if (e.matches) heroMedia.style.transform = '';
      });
    }
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
