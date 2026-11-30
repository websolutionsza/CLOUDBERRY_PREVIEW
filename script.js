/* ============================================================
   CLOUDBERRY CLOTHING — interactions
   Nav state, mobile menu, scroll reveals, video reliability,
   hero parallax. All behavior is progressive enhancement.
   ============================================================ */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Nav: transparent at top, dark glass after scrolling ---------- */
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

  /* ---------- Hero video: reliable playback + graceful text fallback ---------- */
  var video = document.getElementById('logo-video');
  var fallback = document.getElementById('logo-fallback');

  function useFallback() {
    if (fallback) fallback.hidden = false;
    if (video) video.hidden = true;
  }

  if (video) {
    if (!video.canPlayType('video/mp4')) useFallback();

    video.addEventListener('error', useFallback, true);

    video.addEventListener('loadedmetadata', function () {
      /* match the box to the real video shape so the logo displays at true size */
      if (video.videoWidth && video.videoHeight) {
        video.style.aspectRatio = video.videoWidth + ' / ' + video.videoHeight;
      }
    });

    window.addEventListener('load', function () {
      video.muted = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    });
  }

  /* ---------- Subtle hero parallax (skipped for reduced motion) ---------- */
  var heroMedia = document.getElementById('hero-media');

  if (!reduced.matches && heroMedia) {
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight) {
          heroMedia.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)';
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
