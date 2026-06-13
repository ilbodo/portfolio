/**
 * main.js — Animazioni, interazioni, effetti scroll
 * ==================================================
 * • Header scroll / nav attiva
 * • Hamburger mobile
 * • Typewriter hero
 * • Scroll reveal (IntersectionObserver)
 * • Counter animati
 * • Canvas particelle hero (con repulsione mouse)
 * • Form di contatto
 * • Anno dinamico nel footer
 */

(function () {
  'use strict';

  /* ══════════════════════════════════
     UTILITY
  ══════════════════════════════════ */

  var prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ══════════════════════════════════
     ANNO NEL FOOTER
  ══════════════════════════════════ */

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ══════════════════════════════════
     HEADER — scroll behaviour + nav attiva
  ══════════════════════════════════ */

  var header    = document.getElementById('header');
  var sections  = document.querySelectorAll('section[id]');
  var navLinks  = document.querySelectorAll('.nav__link');

  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 72);
    highlightNav();
  }

  function highlightNav() {
    var scrollY = window.scrollY + 140;
    sections.forEach(function (sec) {
      var top    = sec.offsetTop;
      var bottom = top + sec.offsetHeight;
      var id     = sec.getAttribute('id');
      var link   = document.querySelector('.nav__link[href="#' + id + '"]');
      if (link) link.classList.toggle('active', scrollY >= top && scrollY < bottom);
    });
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ══════════════════════════════════
     HAMBURGER MENU MOBILE
  ══════════════════════════════════ */

  var hamburger    = document.getElementById('hamburger');
  var navLinksList = document.getElementById('nav-links');

  function openMenu() {
    navLinksList.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Chiudi menu');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navLinksList.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Apri menu');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    navLinksList.classList.contains('open') ? closeMenu() : openMenu();
  });

  navLinksList.querySelectorAll('.nav__link').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Chiudi con Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinksList.classList.contains('open')) closeMenu();
  });

  /* ══════════════════════════════════
     TYPEWRITER HERO
  ══════════════════════════════════ */

  var typedEl = document.getElementById('typed-text');
  var phrases = [
    'moderno',
    'appassionato di UI/UX',
    'full-stack',
    'amante del codice pulito',
    'disponibile per progetti'
  ];

  if (typedEl && !prefersReducedMotion) {
    var tState = {
      phraseIdx:  0,
      charIdx:    0,
      isDeleting: false,
      delay:      80
    };

    function type() {
      var current = phrases[tState.phraseIdx];
      if (tState.isDeleting) {
        typedEl.textContent = current.slice(0, tState.charIdx - 1);
        tState.charIdx--;
        tState.delay = 38;
      } else {
        typedEl.textContent = current.slice(0, tState.charIdx + 1);
        tState.charIdx++;
        tState.delay = 82;
      }

      if (!tState.isDeleting && tState.charIdx === current.length) {
        tState.isDeleting = true;
        tState.delay = 1900;
      } else if (tState.isDeleting && tState.charIdx === 0) {
        tState.isDeleting = false;
        tState.phraseIdx  = (tState.phraseIdx + 1) % phrases.length;
        tState.delay = 380;
      }

      setTimeout(type, tState.delay);
    }

    setTimeout(type, 1400);
  } else if (typedEl) {
    typedEl.textContent = phrases[0];
  }

  /* ══════════════════════════════════
     SCROLL REVEAL
  ══════════════════════════════════ */

  var revealEls = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        // Stagger per elementi fratelli nella stessa griglia
        var siblings = Array.from(
          entry.target.parentElement.querySelectorAll('.reveal:not(.revealed)')
        );
        var idx   = siblings.indexOf(entry.target);
        var delay = Math.max(0, idx) * 70;

        setTimeout(function () {
          entry.target.classList.add('revealed');
        }, delay);

        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    // Reduced motion: mostra tutto subito
    revealEls.forEach(function (el) { el.classList.add('revealed'); });
  }

  /* ══════════════════════════════════
     COUNTER ANIMATI (sezione About)
  ══════════════════════════════════ */

  var counterEls = document.querySelectorAll('.about__stat-n');

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var counterObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        counterObs.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counterEls.forEach(function (el) { counterObs.observe(el); });
  } else {
    counterEls.forEach(function (el) {
      el.textContent = el.dataset.target;
    });
  }

  function animateCounter(el) {
    var target   = parseInt(el.dataset.target, 10);
    var duration = 1400;
    var start    = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      // Ease out cubic
      var eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  /* ══════════════════════════════════
     CANVAS PARTICELLE — HERO
  ══════════════════════════════════ */

  var canvas = document.getElementById('hero-canvas');

  if (canvas && !prefersReducedMotion) {
    var ctx       = canvas.getContext('2d');
    var particles = [];
    var raf       = null;
    var mouse     = { x: null, y: null };
    var PARTICLE_COUNT = 90;
    var MAX_DIST       = 115;
    var MOUSE_RADIUS   = 110;

    function resizeCanvas() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    resizeCanvas();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 150);
    }, { passive: true });

    canvas.parentElement.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x  = e.clientX - rect.left;
      mouse.y  = e.clientY - rect.top;
    }, { passive: true });

    canvas.parentElement.addEventListener('mouseleave', function () {
      mouse.x = null;
      mouse.y = null;
    });

    /* Particle class */
    function Particle() { this.reset(true); }

    Particle.prototype.reset = function (initial) {
      this.x      = initial
        ? Math.random() * canvas.width
        : (Math.random() < .5 ? -2 : canvas.width + 2);
      this.y      = Math.random() * canvas.height;
      this.vx     = (Math.random() - .5) * .45;
      this.vy     = (Math.random() - .5) * .45;
      this.size   = Math.random() * 1.4 + .4;
      this.alpha  = Math.random() * .45 + .1;
    };

    Particle.prototype.update = function () {
      // Mouse repulsion
      if (mouse.x !== null) {
        var dx   = this.x - mouse.x;
        var dy   = this.y - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS && dist > 0) {
          var force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS * 2.2;
          this.x   += (dx / dist) * force;
          this.y   += (dy / dist) * force;
        }
      }

      this.x += this.vx;
      this.y += this.vy;

      // Rimbalzo sui bordi
      if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height)  this.vy *= -1;
      this.x = Math.max(0, Math.min(canvas.width,  this.x));
      this.y = Math.max(0, Math.min(canvas.height, this.y));
    };

    Particle.prototype.draw = function () {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(123,97,255,' + this.alpha + ')';
      ctx.fill();
    };

    for (var i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }

    function drawLines() {
      for (var a = 0; a < particles.length; a++) {
        for (var b = a + 1; b < particles.length; b++) {
          var dx   = particles[a].x - particles[b].x;
          var dy   = particles[a].y - particles[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            var alpha = (1 - dist / MAX_DIST) * .12;
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(123,97,255,' + alpha + ')';
            ctx.lineWidth   = .6;
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var j = 0; j < particles.length; j++) {
        particles[j].update();
        particles[j].draw();
      }
      drawLines();
      raf = requestAnimationFrame(animate);
    }

    // Avvia solo quando l'hero è visibile (performance)
    var heroEl = document.getElementById('hero');
    var heroVisible = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        if (!raf) animate();
      } else {
        cancelAnimationFrame(raf);
        raf = null;
      }
    }, { threshold: 0 });

    heroVisible.observe(heroEl);
    animate();
  }

  /* ══════════════════════════════════
     HOVER 3-D TILT — Project Cards
  ══════════════════════════════════ */

  if (!prefersReducedMotion) {
    document.querySelectorAll('.project-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect  = card.getBoundingClientRect();
        var cx    = rect.left + rect.width  / 2;
        var cy    = rect.top  + rect.height / 2;
        var dx    = (e.clientX - cx) / (rect.width  / 2);
        var dy    = (e.clientY - cy) / (rect.height / 2);
        card.style.transform =
          'translateY(-6px) rotateY(' + (dx * 4) + 'deg) rotateX(' + (-dy * 4) + 'deg)';
        card.style.transition = 'transform .1s linear, border-color .3s, box-shadow .35s';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform  = '';
        card.style.transition = '';
      });
    });
  }

  /* ══════════════════════════════════
     FORM DI CONTATTO
  ══════════════════════════════════ */

  var form       = document.getElementById('contact-form');
  var submitBtn  = document.getElementById('form-submit');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Validazione base
      var valid = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        field.style.borderColor = '';
        if (!field.value.trim()) {
          field.style.borderColor = '#ff5f5f';
          valid = false;
        }
      });
      if (!valid) return;

      // Simula invio (sostituire con fetch() al backend reale)
      submitBtn.disabled     = true;
      submitBtn.textContent  = 'Invio in corso…';

      setTimeout(function () {
        submitBtn.innerHTML =
          'Messaggio inviato! ✓' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" ' +
          'stroke="currentColor" stroke-width="2.5" aria-hidden="true">' +
          '<polyline points="20 6 9 17 4 12"/></svg>';
        submitBtn.style.background = 'var(--mint)';
        submitBtn.style.color      = '#000';
        form.reset();

        setTimeout(function () {
          submitBtn.innerHTML    =
            'Invia messaggio' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" ' +
            'stroke="currentColor" stroke-width="2" aria-hidden="true">' +
            '<line x1="22" y1="2" x2="11" y2="13"/>' +
            '<polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
          submitBtn.style.background = '';
          submitBtn.style.color      = '';
          submitBtn.disabled         = false;
        }, 3500);
      }, 1200);
    });
  }

  /* ══════════════════════════════════
     SMOOTH SCROLL — anchor links
  ══════════════════════════════════ */

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id     = anchor.getAttribute('href');
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = header ? header.offsetHeight + 8 : 80;
      var top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ══════════════════════════════════
     SKILL TAG — micro interazione
  ══════════════════════════════════ */

  if (!prefersReducedMotion) {
    document.querySelectorAll('.tag').forEach(function (tag) {
      tag.addEventListener('click', function () {
        tag.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.18)' },
            { transform: 'scale(1)' }
          ],
          { duration: 280, easing: 'cubic-bezier(.34,1.56,.64,1)' }
        );
      });
    });
  }

})();
