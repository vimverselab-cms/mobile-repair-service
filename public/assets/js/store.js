/* ============================================================
   CIRCUIT BENCH — shared store, theme, chrome and overlays
   Exposes window.Store. Safe against private-mode storage errors.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var KEYS = CFG.storageKeys || {};

  /* ---------------- tiny helpers ---------------- */
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function remove(key) {
    try { localStorage.removeItem(key); } catch (err) { /* ignore */ }
  }

  function uid(prefix) {
    var s = '';
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    var d = new Date();
    var stamp = String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
    return (prefix || CFG.refPrefix || 'MR') + '-' + stamp + '-' + s;
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatDate(iso) {
    if (!iso) return '';
    var d = iso instanceof Date ? iso : new Date(iso);
    if (isNaN(d.getTime())) return '';
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    var d = iso instanceof Date ? iso : new Date(iso);
    if (isNaN(d.getTime())) return '';
    return formatDate(d) + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function addDays(iso, days) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    d.setDate(d.getDate() + Number(days || 0));
    return d.toISOString();
  }

  function waUrl(message) {
    var number = String(CFG.whatsappNumber || '').replace(/\D/g, '');
    var text = message ? '?text=' + encodeURIComponent(message) : '';
    return 'https://wa.me/' + number + text;
  }

  /* ---------------- theme ---------------- */
  var THEME_KEY = KEYS.theme || 'mr.theme.v1';

  function currentTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }

  function setMetaTheme() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', currentTheme() === 'dark' ? '#0B0F11' : '#F4F5F2');
  }

  function syncThemeButtons() {
    var dark = currentTheme() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
      var sun = btn.querySelector('[data-theme-sun]');
      var moon = btn.querySelector('[data-theme-moon]');
      if (sun && moon) {
        sun.classList.toggle('hidden', !dark);
        moon.classList.toggle('hidden', dark);
      }
    });
  }

  function applyTheme(mode, persist) {
    var dark = mode === 'dark';
    var root = document.documentElement;
    root.classList.add('theme-fading');
    root.classList.toggle('dark', dark);
    if (persist) write(THEME_KEY, dark ? 'dark' : 'light');
    setMetaTheme();
    syncThemeButtons();
    window.clearTimeout(applyTheme._t);
    applyTheme._t = window.setTimeout(function () {
      root.classList.remove('theme-fading');
    }, 300);
  }

  function toggleTheme() {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
    var mode = saved;
    if (mode !== 'dark' && mode !== 'light') {
      mode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.classList.toggle('dark', mode === 'dark');
    setMetaTheme();
  }

  /* ---------------- toast ---------------- */
  var toastTimer;
  function toast(message, kind) {
    var el = document.getElementById('toast');
    if (!el) return;
    var icon = kind === 'error' ? 'alert-triangle' : (kind === 'info' ? 'info' : 'check-circle-2');
    el.innerHTML = '<i data-lucide="' + icon + '" class="h-4 w-4 shrink-0"></i><span>' + esc(message) + '</span>';
    el.classList.toggle('is-error', kind === 'error');
    el.classList.add('is-on');
    if (window.lucide) lucide.createIcons();
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }

  /* ---------------- overlay control ---------------- */
  var openStack = [];
  var scrollLocked = false;

  function lockScroll(on) {
    if (on === scrollLocked) return;
    scrollLocked = on;
    document.body.classList.toggle('is-locked', on);
  }

  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return el.offsetParent !== null; });
  }

  function openOverlay(id, trigger) {
    var panel = document.getElementById(id);
    if (!panel) return;
    var entry = { id: id, trigger: trigger || document.activeElement, panel: panel };
    openStack.push(entry);
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    lockScroll(true);
    window.requestAnimationFrame(function () {
      panel.classList.add('is-open');
      var target = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    });
  }

  function closeOverlay(id) {
    var index = openStack.length - 1;
    if (id) {
      for (var i = openStack.length - 1; i >= 0; i--) {
        if (openStack[i].id === id) { index = i; break; }
      }
      if (index < 0 || !openStack[index]) return;
    }
    var entry = openStack.splice(index, 1)[0];
    if (!entry) return;
    var panel = entry.panel;
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    window.setTimeout(function () {
      if (!panel.classList.contains('is-open')) panel.hidden = true;
    }, 220);
    lockScroll(openStack.length > 0);
    if (entry.trigger && typeof entry.trigger.focus === 'function') {
      try { entry.trigger.focus({ preventScroll: true }); } catch (err) { entry.trigger.focus(); }
    }
  }

  function closeAll() {
    while (openStack.length) closeOverlay();
  }

  document.addEventListener('keydown', function (e) {
    if (!openStack.length) return;
    var entry = openStack[openStack.length - 1];
    if (e.key === 'Escape') {
      e.preventDefault();
      closeOverlay();
      return;
    }
    if (e.key !== 'Tab') return;
    var list = focusables(entry.panel);
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) {
      e.preventDefault();
      openOverlay(opener.getAttribute('data-open'), opener);
      return;
    }
    var closer = e.target.closest('[data-close]');
    if (closer) {
      e.preventDefault();
      closeOverlay(closer.getAttribute('data-close') || undefined);
      return;
    }
    var scrim = e.target.closest('[data-scrim]');
    if (scrim) {
      e.preventDefault();
      closeOverlay(scrim.getAttribute('data-scrim') || undefined);
      return;
    }
    var toggler = e.target.closest('[data-theme-toggle]');
    if (toggler) {
      e.preventDefault();
      toggleTheme();
      return;
    }
    if (openStack.length && openStack[openStack.length - 1].panel.classList.contains('scrim-click')) {
      /* handled by data-scrim */
    }
  });

  /* ---------------- drafts, profile, tickets ---------------- */
  var DRAFT_KEY = KEYS.draft || 'mr.draft.v1';
  var PROFILE_KEY = KEYS.profile || 'mr.profile.v1';
  var TICKETS_KEY = KEYS.tickets || 'mr.tickets.v1';
  var RECENT_KEY = KEYS.recent || 'mr.recent.v1';

  function saveDraft(draft) {
    if (!draft || typeof draft !== 'object') return false;
    return write(DRAFT_KEY, { savedAt: new Date().toISOString(), data: draft });
  }

  function loadDraft() {
    var raw = read(DRAFT_KEY, null);
    if (!raw || typeof raw !== 'object' || !raw.data || typeof raw.data !== 'object') return null;
    return { savedAt: raw.savedAt, data: raw.data };
  }

  function clearDraft() { remove(DRAFT_KEY); }

  function saveProfile(profile) {
    if (!profile || typeof profile !== 'object') return false;
    return write(PROFILE_KEY, profile);
  }

  function loadProfile() {
    var p = read(PROFILE_KEY, null);
    return p && typeof p === 'object' ? p : null;
  }

  function tickets() {
    var list = read(TICKETS_KEY, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (t) {
      return t && typeof t === 'object' && typeof t.id === 'string' && t.id;
    }).slice(0, 40);
  }

  function addTicket(ticket) {
    if (!ticket || typeof ticket !== 'object' || !ticket.id) return null;
    var list = tickets().filter(function (t) { return t.id !== ticket.id; });
    list.unshift(ticket);
    write(TICKETS_KEY, list.slice(0, 40));
    return ticket;
  }

  function getTicket(id) {
    if (!id) return null;
    var list = tickets();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function updateTicket(id, patch) {
    var list = tickets();
    var found = null;
    list = list.map(function (t) {
      if (t.id !== id) return t;
      found = Object.assign({}, t, patch, { updatedAt: new Date().toISOString() });
      return found;
    });
    if (!found) return null;
    write(TICKETS_KEY, list);
    return found;
  }

  function removeTicket(id) {
    write(TICKETS_KEY, tickets().filter(function (t) { return t.id !== id; }));
  }

  function lastTicket() {
    var list = tickets();
    return list.length ? list[0] : null;
  }

  function addRecent(serviceId) {
    if (!serviceId) return;
    var list = read(RECENT_KEY, []);
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (id) { return id !== serviceId && typeof id === 'string'; });
    list.unshift(serviceId);
    write(RECENT_KEY, list.slice(0, 6));
  }

  function recent() {
    var list = read(RECENT_KEY, []);
    return Array.isArray(list) ? list.filter(function (id) { return typeof id === 'string'; }).slice(0, 6) : [];
  }

  /* ---------------- chrome (header, drawer, footer, bubbles) ---------------- */
  function navLink(href, label, page, key) {
    var active = page === key;
    return '<a href="' + href + '" class="nav-link' + (active ? ' is-active' : '') + '"' +
      (active ? ' aria-current="page"' : '') + '>' + label + '</a>';
  }

  var NAV = [
    { key: 'services', label: 'Services', href: '/#services' },
    { key: 'brands', label: 'Brands', href: '/#brands' },
    { key: 'process', label: 'Process', href: '/#process' },
    { key: 'pricing', label: 'Pricing', href: '/#pricing' },
    { key: 'track', label: 'Track', href: '/track' },
    { key: 'about', label: 'About', href: '/#workshop' }
  ];

  function brandMark(size) {
    var cls = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
    return '' +
      '<span class="logo-mark ' + cls + '" aria-hidden="true">' +
        '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect x="1" y="1" width="30" height="30" rx="9" class="logo-bg"/>' +
          '<path d="M10 21V11h6.2a4 4 0 0 1 0 8H12.6" class="logo-stroke" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="21.6" cy="19.4" r="2.1" class="logo-dot"/>' +
        '</svg>' +
      '</span>';
  }

  function themeButton(extraClass) {
    return '' +
      '<button type="button" data-theme-toggle class="icon-btn ' + (extraClass || '') + '" aria-pressed="false" aria-label="Switch theme">' +
        '<i data-lucide="moon" data-theme-moon class="h-[18px] w-[18px]"></i>' +
        '<i data-lucide="sun" data-theme-sun class="h-[18px] w-[18px] hidden"></i>' +
      '</button>';
  }

  function renderHeader(page) {
    var host = document.getElementById('site-header');
    if (!host) return;
    host.innerHTML = '' +
      '<a href="#main" class="skip-link">Skip to content</a>' +
      '<header class="site-header">' +
        '<div class="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">' +
          '<a href="/" class="flex items-center gap-2.5" aria-label="' + esc(CFG.brandName) + ' home">' +
            brandMark('') +
            '<span class="flex flex-col leading-none">' +
              '<span class="wordmark">' + esc(CFG.brandName) + '</span>' +
              '<span class="wordmark-sub">REPAIR STUDIO · DHAKA</span>' +
            '</span>' +
          '</a>' +
          '<nav class="hidden items-center gap-1 lg:flex" aria-label="Main">' +
            NAV.map(function (item) { return navLink(item.href, item.label, page, item.key); }).join('') +
          '</nav>' +
          '<div class="flex items-center gap-2">' +
            themeButton('hidden sm:grid') +
            '<a href="/track" class="btn btn-ghost hidden md:inline-flex" data-track-link>' +
              '<i data-lucide="search" class="h-4 w-4"></i> Track ticket</a>' +
            '<a href="/book" class="btn btn-primary hidden sm:inline-flex">Book a repair' +
              '<i data-lucide="arrow-up-right" class="h-4 w-4"></i></a>' +
            '<button type="button" class="icon-btn lg:hidden" data-open="mobile-menu" aria-label="Open menu" aria-expanded="false">' +
              '<i data-lucide="menu" class="h-5 w-5"></i>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      renderDrawer(page) +
      renderStickyBar();
  }

  function renderDrawer(page) {
    return '' +
      '<div class="overlay" id="mobile-menu" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="Site menu">' +
        '<div class="overlay-scrim" data-scrim="mobile-menu"></div>' +
        '<div class="drawer" role="document">' +
          '<div class="flex items-center justify-between px-6 pt-6">' +
            '<span class="mono-eyebrow">MENU</span>' +
            '<button type="button" class="icon-btn" data-close="mobile-menu" data-autofocus aria-label="Close menu">' +
              '<i data-lucide="x" class="h-5 w-5"></i>' +
            '</button>' +
          '</div>' +
          '<nav class="mt-8 flex flex-col px-6" aria-label="Mobile">' +
            NAV.map(function (item, i) {
              return '<a href="' + item.href + '" class="drawer-link" style="--i:' + i + '">' +
                '<span>' + item.label + '</span><i data-lucide="arrow-up-right" class="h-4 w-4"></i></a>';
            }).join('') +
            '<a href="/track" class="drawer-link" style="--i:6"><span>Track ticket</span><i data-lucide="search" class="h-4 w-4"></i></a>' +
            '<a href="/policy" class="drawer-link" style="--i:7"><span>Policies</span><i data-lucide="shield-check" class="h-4 w-4"></i></a>' +
          '</nav>' +
          '<div class="mt-auto space-y-3 px-6 pb-8 pt-10">' +
            '<div class="flex items-center justify-between rounded-2xl border border-line bg-surface-2 px-4 py-3">' +
              '<div><p class="text-[13px] font-semibold">Appearance</p><p class="text-[11.5px] text-muted">Light or dark</p></div>' +
              themeButton('') +
            '</div>' +
            '<a href="/book" class="btn btn-primary w-full justify-center">Book a repair</a>' +
            '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-ghost w-full justify-center">' +
              '<i data-lucide="message-circle" class="h-4 w-4"></i> WhatsApp the bench</a>' +
            '<p class="mono-note pt-1">' + esc(CFG.shop.hours) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderStickyBar() {
    var path = (location.pathname.split('/').pop() || '/').toLowerCase();
    if (path === '/' || path === '') return '';
    return '' +
      '<div class="sticky-bar">' +
        '<a href="/#quote" class="sticky-bar-btn sticky-bar-ghost">' +
          '<i data-lucide="calculator" class="h-4 w-4"></i> Get a quote</a>' +
        '<a href="/book" class="sticky-bar-btn sticky-bar-primary">' +
          '<i data-lucide="wrench" class="h-4 w-4"></i> Book now</a>' +
      '</div>';
  }

  var FOOTER_SERVICES = [
    ['screen-replacement', 'Screen replacement'],
    ['battery-replacement', 'Battery service'],
    ['charging-port', 'Charging port'],
    ['water-damage', 'Water damage'],
    ['motherboard', 'Motherboard'],
    ['data-recovery', 'Data recovery']
  ];

  var FOOTER_BRANDS = ['Apple', 'Samsung', 'Xiaomi', 'Realme', 'Oppo', 'Vivo', 'OnePlus', 'Lenovo', 'HP', 'Dell'];

  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var year = new Date().getFullYear();
    host.innerHTML = '' +
      '<footer class="site-footer">' +
        '<div class="mx-auto max-w-[1280px] px-5 pt-16 sm:px-8">' +
          '<div class="footer-cta">' +
            '<div>' +
              '<p class="mono-eyebrow text-lime">FASTER QUOTE</p>' +
              '<h2 class="mt-3 font-display text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-tight text-white">Send a photo of the problem.<br class="hidden sm:block"> Get a real range in minutes.</h2>' +
            '</div>' +
            '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-lime shrink-0">' +
              '<i data-lucide="message-circle" class="h-4 w-4"></i> Open WhatsApp</a>' +
          '</div>' +

          '<div class="footer-grid">' +
            '<div class="footer-col">' +
              '<a href="/" class="flex items-center gap-2.5" aria-label="' + esc(CFG.brandName) + ' home">' +
                brandMark('sm') +
                '<span class="flex flex-col leading-none">' +
                  '<span class="wordmark text-white">' + esc(CFG.brandName) + '</span>' +
                  '<span class="wordmark-sub">REPAIR STUDIO · DHAKA</span>' +
                '</span>' +
              '</a>' +
              '<p class="mt-4 max-w-[34ch] text-[13px] leading-relaxed text-white/60">Phone, tablet and laptop repair with an honest range up front, a written diagnosis and a 90-day parts warranty.</p>' +
              '<div class="mt-5 flex gap-2">' +
                social('facebook', CFG.social.facebook, 'Facebook') +
                social('instagram', CFG.social.instagram, 'Instagram') +
                social('youtube', CFG.social.youtube, 'YouTube') +
                twitterIcon() +
              '</div>' +
              '<p class="mono-note mt-5">NO FIX · NO REPAIR FEE</p>' +
            '</div>' +

            '<div class="footer-col">' +
              '<h3 class="footer-head">Services</h3>' +
              '<ul class="footer-list">' +
                FOOTER_SERVICES.map(function (s) {
                  return '<li><a href="/service?id=' + s[0] + '">' + s[1] + '</a></li>';
                }).join('') +
                '<li><a href="/#services">All services</a></li>' +
              '</ul>' +
            '</div>' +

            '<div class="footer-col">' +
              '<h3 class="footer-head">Brands</h3>' +
              '<ul class="footer-list footer-list-2">' +
                FOOTER_BRANDS.map(function (b) {
                  return '<li><a href="/#brands">' + b + '</a></li>';
                }).join('') +
              '</ul>' +
              '<h3 class="footer-head mt-6">Pickup areas</h3>' +
              '<p class="text-[12.5px] leading-relaxed text-white/55">' + esc((CFG.pickup.areas || []).join(' · ')) + '</p>' +
            '</div>' +

            '<div class="footer-col">' +
              '<h3 class="footer-head">Help</h3>' +
              '<ul class="footer-list">' +
                '<li><a href="/track">Track a ticket</a></li>' +
                '<li><a href="/#process">How a repair works</a></li>' +
                '<li><a href="/policy#warranty">Warranty policy</a></li>' +
                '<li><a href="/policy#data">Data &amp; backup</a></li>' +
                '<li><a href="/policy#pickup">Pickup &amp; delivery</a></li>' +
                '<li><a href="/#faq">FAQ</a></li>' +
              '</ul>' +
              '<h3 class="footer-head mt-6">Company</h3>' +
              '<ul class="footer-list">' +
                '<li><a href="/#workshop">The workshop</a></li>' +
                '<li><a href="/policy#terms">Terms of service</a></li>' +
                '<li><a href="/policy#privacy">Privacy</a></li>' +
              '</ul>' +
            '</div>' +

            '<div class="footer-col">' +
              '<h3 class="footer-head">Contact</h3>' +
              '<ul class="footer-contact">' +
                '<li><i data-lucide="message-circle" class="h-4 w-4"></i><a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener">WhatsApp ' + esc(CFG.shop.phone) + '</a></li>' +
                '<li><i data-lucide="phone" class="h-4 w-4"></i><a href="tel:+88' + esc(String(CFG.shop.phone).replace(/^0/, '')) + '">' + esc(CFG.shop.phone) + '</a></li>' +
                '<li><i data-lucide="mail" class="h-4 w-4"></i><a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + '</a></li>' +
                '<li><i data-lucide="map-pin" class="h-4 w-4"></i><span>' + esc(CFG.shop.address) + '</span></li>' +
                '<li><i data-lucide="clock" class="h-4 w-4"></i><span>' + esc(CFG.shop.hours) + '</span></li>' +
              '</ul>' +
              '<a href="' + esc(CFG.shop.mapUrl) + '" target="_blank" rel="noopener" class="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-lime hover:underline">Get directions <i data-lucide="arrow-up-right" class="h-3.5 w-3.5"></i></a>' +
            '</div>' +
          '</div>' +

          '<div class="footer-steps">' +
            ['Book or quote', 'Free pickup / walk in', 'Diagnosis &amp; approval', 'Repair · test · warranty'].map(function (step, i) {
              return '<span class="footer-step"><b>' + pad(i + 1) + '</b>' + step + '</span>';
            }).join('') +
          '</div>' +

          '<div class="footer-bottom">' +
            '<p>© <span data-year>' + year + '</span> ' + esc(CFG.brandName) + '. A demo theme — not a real repair business.</p>' +
            '<div class="flex flex-wrap items-center gap-x-4 gap-y-2">' +
              '<a href="/policy#privacy">Privacy</a>' +
              '<a href="/policy#terms">Terms</a>' +
              '<a href="/policy#warranty">Warranty</a>' +
              '<a href="/policy#refunds">Refunds</a>' +
              '<button type="button" class="footer-top" data-back-top aria-label="Back to top"><i data-lucide="arrow-up" class="h-4 w-4"></i></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  function social(name, href, label) {
    return '<a href="' + esc(href || '#') + '" target="_blank" rel="noopener" class="social-btn" aria-label="' + esc(label) + '">' +
      '<i data-lucide="' + name + '" class="h-4 w-4"></i></a>';
  }

  /* TikTok has no Lucide icon: a music note stands in. WhatsApp uses the chat icon. */
  function twitterIcon() {
    return social('music-2', CFG.social.tiktok, 'TikTok') +
      '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="social-btn" aria-label="WhatsApp"><i data-lucide="message-circle" class="h-4 w-4"></i></a>';
  }

  function renderBubbles() {
    var host = document.getElementById('site-bubbles');
    if (!host) return;
    host.innerHTML = '' +
      '<div id="toast" role="status" aria-live="polite" class="toast"></div>' +
      '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="wa-bubble" data-whatsapp-bubble aria-label="Chat on WhatsApp">' +
        '<span class="wa-ring" aria-hidden="true"></span>' +
        '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.19-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.03 1-1.03 2.45s1.06 2.85 1.2 3.05c.15.2 2.08 3.18 5.04 4.46.7.3 1.25.48 1.68.62.71.22 1.35.19 1.86.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/><path d="M12.04 2C6.6 2 2.17 6.43 2.17 11.87c0 1.74.46 3.44 1.32 4.94L2 22l5.35-1.4a9.83 9.83 0 0 0 4.69 1.2h.01c5.43 0 9.86-4.43 9.86-9.87A9.8 9.8 0 0 0 12.04 2zm0 18.03h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.16 8.16 0 0 1-1.25-4.3c0-4.52 3.68-8.2 8.21-8.2 2.2 0 4.25.85 5.8 2.4a8.15 8.15 0 0 1 2.4 5.81c0 4.52-3.68 8.2-8.2 8.2z"/></svg>' +
        '<span class="wa-tip">Not sure what’s wrong? Send a photo</span>' +
      '</a>';
  }

  function initChrome(page) {
    renderHeader(page);
    renderFooter();
    renderBubbles();
    syncThemeButtons();
    if (window.lucide) lucide.createIcons();

    var menuBtn = document.querySelector('[data-open="mobile-menu"]');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      menuBtn.setAttribute('aria-expanded', 'true');
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-close="mobile-menu"]') || e.target.closest('[data-scrim="mobile-menu"]')) {
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      }
      var backTop = e.target.closest('[data-back-top]');
      if (backTop) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    var bubble = document.querySelector('[data-whatsapp-bubble]');
    if (bubble) {
      var seen = false;
      try { seen = localStorage.getItem('mr.wa.tip.v1') === '1'; } catch (err) { /* ignore */ }
      if (!seen) {
        window.setTimeout(function () {
          bubble.classList.add('show-tip');
          window.setTimeout(function () { bubble.classList.remove('show-tip'); }, 5200);
          try { localStorage.setItem('mr.wa.tip.v1', '1'); } catch (err) { /* ignore */ }
        }, 4000);
      }
    }

    var trackLink = document.querySelector('[data-track-link]');
    if (trackLink) {
      var last = lastTicket();
      if (last) trackLink.setAttribute('href', '/track?ticket=' + encodeURIComponent(last.id));
    }
  }

  /* ---------------- boot ---------------- */
  initTheme();

  window.Store = {
    esc: esc,
    read: read,
    write: write,
    remove: remove,
    uid: uid,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    addDays: addDays,
    waUrl: waUrl,
    toast: toast,
    openOverlay: openOverlay,
    closeOverlay: closeOverlay,
    closeAll: closeAll,
    theme: { get: currentTheme, set: applyTheme, toggle: toggleTheme, init: initTheme },
    draft: { save: saveDraft, load: loadDraft, clear: clearDraft },
    profile: { save: saveProfile, load: loadProfile },
    tickets: tickets,
    addTicket: addTicket,
    getTicket: getTicket,
    updateTicket: updateTicket,
    removeTicket: removeTicket,
    lastTicket: lastTicket,
    addRecent: addRecent,
    recent: recent,
    initChrome: initChrome
  };

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body ? (document.body.getAttribute('data-page') || '') : '';
    initChrome(page);
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  });
})();
