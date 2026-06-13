/**
 * cookies.js — Gestione consenso cookie (GDPR / ePrivacy)
 * =========================================================
 * - Legge/scrive il consenso in un cookie HTTP (SameSite=Lax)
 * - Carica Google Fonts solo dopo il consenso (o al reload se già dato)
 * - Espone openPrivacy() / closePrivacy() / showCookieSettings() globali
 */

(function () {
  'use strict';

  /* ── Costanti ── */
  const CONSENT_COOKIE = 'portfolio_consent';
  const COOKIE_TTL_DAYS = 365;
  const FONTS_HREF =
    'https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800' +
    '&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,400' +
    '&family=JetBrains+Mono:wght@400;500&display=swap';

  /* ── Helpers cookie ── */
  function setCookie(name, value, days) {
    const d = new Date(Date.now() + days * 86_400_000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${d}; path=/; SameSite=Lax`;
  }

  function getCookie(name) {
    const prefix = `${name}=`;
    return document.cookie.split('; ').reduce(function (acc, pair) {
      return pair.startsWith(prefix)
        ? decodeURIComponent(pair.slice(prefix.length))
        : acc;
    }, null);
  }

  /* ── Carica Google Fonts in modo lazy ── */
  function loadFonts() {
    if (document.getElementById('gfonts-link')) return;
    const link = document.createElement('link');
    link.id   = 'gfonts-link';
    link.rel  = 'stylesheet';
    link.href = FONTS_HREF;
    document.head.appendChild(link);
  }

  /* ── Riferimenti DOM ── */
  const banner     = document.getElementById('cookie-banner');
  const privacyFab = document.getElementById('privacy-fab');
  const modal      = document.getElementById('privacy-modal');

  /* ── Banner: mostra / nascondi ── */
  function showBanner() {
    // Delay estetico: lascia caricare la pagina prima
    setTimeout(function () {
      banner.classList.add('visible');
      banner.removeAttribute('aria-hidden');
    }, 1200);
  }

  function hideBanner(callback) {
    banner.classList.remove('visible');
    banner.setAttribute('aria-hidden', 'true');
    // Mostra il FAB Privacy dopo che il banner sparisce
    setTimeout(function () {
      privacyFab.classList.add('visible');
      if (typeof callback === 'function') callback();
    }, 600);
  }

  /* ── Azioni consenso ── */
  function acceptAll() {
    setCookie(CONSENT_COOKIE, 'all', COOKIE_TTL_DAYS);
    loadFonts();
    hideBanner();
    // Qui puoi inizializzare Google Analytics o altri script analytics
  }

  function acceptEssential() {
    setCookie(CONSENT_COOKIE, 'essential', COOKIE_TTL_DAYS);
    // Carichiamo i font comunque per usabilità; il dato rilevante è
    // che NON attiviamo cookie analytics/tracking di terze parti.
    loadFonts();
    hideBanner();
  }

  /* ── Gestione preferenze esistenti ── */
  var existingConsent = getCookie(CONSENT_COOKIE);

  if (!existingConsent) {
    // Prima visita: mostra banner
    showBanner();
  } else {
    // Consenso già espresso: carica font e mostra FAB direttamente
    loadFonts();
    privacyFab.classList.add('visible');
  }

  /* ── Event listener pulsanti banner ── */
  document.getElementById('cookie-accept').addEventListener('click', acceptAll);
  document.getElementById('cookie-reject').addEventListener('click', acceptEssential);

  /* ══════════════════════════════════
     MODAL PRIVACY — API globale
  ══════════════════════════════════ */

  window.openPrivacy = function () {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    // Focus al pulsante chiudi per accessibilità tastiera
    var closeBtn = modal.querySelector('.modal__close');
    if (closeBtn) { setTimeout(function () { closeBtn.focus(); }, 50); }
  };

  window.closePrivacy = function () {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  // Tasto Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) {
      window.closePrivacy();
    }
  });

  /* ── Permette di riaprire il banner dal footer "Gestisci Cookie" ── */
  window.showCookieSettings = function () {
    // Riapre il banner in cima alla pagina (non in bottom)
    banner.classList.add('visible');
    banner.removeAttribute('aria-hidden');
    banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  /* ── Trap focus nel modal (a11y) ── */
  modal.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var focusable = modal.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    var first = focusable[0];
    var last  = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

})();
