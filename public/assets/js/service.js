/* ============================================================
   CIRCUIT BENCH — service detail page (/service?id=...)
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG;
  var Q = window.Quote;
  var S = window.Store;
  var esc = S.esc;
  var money = Q.money;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var DEVICE_LABEL = { phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop' };

  function iconFor(s) {
    if (s.issues.indexOf('screen') !== -1) return 'monitor-smartphone';
    if (s.issues.indexOf('battery') !== -1) return 'battery-charging';
    if (s.issues.indexOf('charging') !== -1) return 'plug-zap';
    if (s.issues.indexOf('camera') !== -1) return 'camera';
    if (s.issues.indexOf('water') !== -1) return 'droplets';
    if (s.issues.indexOf('no-power') !== -1) return 'cpu';
    if (s.issues.indexOf('software') !== -1) return 'terminal';
    if (s.issues.indexOf('data') !== -1) return 'hard-drive-download';
    if (s.issues.indexOf('keyboard') !== -1) return 'keyboard';
    if (s.issues.indexOf('speaker') !== -1) return 'volume-2';
    return 'wrench';
  }

  function imgTag(src, alt, w, h, extra) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '"' +
      ' loading="lazy" class="media-fade ' + (extra || '') + '"' +
      ' onload="this.classList.add(\'is-loaded\')"' +
      ' onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\';this.classList.add(\'is-loaded\')">';
  }

  /* ---------------- not found ---------------- */
  function renderNotFound(id) {
    document.title = 'Repair not found — ' + CFG.brandName;
    $('#svc-root').innerHTML = '' +
      '<section class="section relative overflow-hidden">' +
        '<div class="absolute inset-0 blueprint grid-fade" aria-hidden="true"></div>' +
        '<div class="relative mx-auto max-w-[720px] px-5 text-center sm:px-8">' +
          '<span class="icon-square mx-auto h-14 w-14"><i data-lucide="search-x" class="h-6 w-6"></i></span>' +
          '<p class="mono-note mt-6">ERROR · SERVICE NOT ON THE BENCH MENU</p>' +
          '<h1 class="h-section mt-3">We could not find that repair.</h1>' +
          '<p class="lede mx-auto mt-4">' +
            (id ? 'There is no service with the ID <span class="font-mono text-ink">' + esc(id) + '</span>. ' : 'No service was selected. ') +
            'Pick one from the full menu, or send a photo of the fault on WhatsApp and we will tell you what it needs.</p>' +
          '<div class="mt-8 flex flex-wrap justify-center gap-3">' +
            '<a href="/#services" class="btn btn-primary"><i data-lucide="layout-grid" class="h-4 w-4"></i> Browse all services</a>' +
            '<a href="' + esc(S.waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-ghost"><i data-lucide="message-circle" class="h-4 w-4"></i> Ask on WhatsApp</a>' +
          '</div>' +
        '</div>' +
      '</section>';
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- main render ---------------- */
  function render(s) {
    var device = DEVICE_LABEL[s.device] || 'Device';
    var range = money(s.priceFrom) + '–' + money(s.priceTo);
    var bookHref = '/book?service=' + encodeURIComponent(s.id) + '&device=' + encodeURIComponent(s.device);
    var waMsg = 'Assalamu alaikum, I would like an estimate for: ' + s.title + ' (' + device.toLowerCase() + ').\n' +
      'Site range: ' + range + '\nModel: ';

    document.title = s.title + ' in Dhaka — ' + range + ' · ' + CFG.brandName;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', s.title + ': indicative ' + range + ', about ' + Q.duration(s.minutes) + ' at the bench, ' + s.warrantyDays + '-day warranty. ' + s.summary);
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', s.title + ' — ' + CFG.brandName);
    var ogi = document.querySelector('meta[property="og:image"]');
    if (ogi) ogi.setAttribute('content', s.image.replace('w=900', 'w=1200'));

    var ld = document.getElementById('ld-service');
    if (ld) {
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: s.title,
        serviceType: s.title,
        description: s.summary,
        image: s.image,
        areaServed: 'Dhaka',
        provider: {
          '@type': 'LocalBusiness',
          name: CFG.brandName,
          telephone: '+88' + CFG.shop.phone,
          address: { '@type': 'PostalAddress', streetAddress: CFG.shop.address, addressLocality: 'Dhaka', addressCountry: 'BD' }
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'BDT',
          priceSpecification: { '@type': 'PriceSpecification', minPrice: s.priceFrom, maxPrice: s.priceTo, priceCurrency: 'BDT' }
        }
      });
    }

    $('#svc-root').innerHTML = '' +
      /* ---- head ---- */
      '<section class="relative overflow-hidden border-b border-line">' +
        '<div class="absolute inset-0 blueprint grid-fade" aria-hidden="true"></div>' +
        '<div class="relative mx-auto max-w-[1280px] px-5 pb-12 pt-8 sm:px-8 lg:pb-16 lg:pt-12">' +
          '<nav aria-label="Breadcrumb" class="mono-note flex flex-wrap items-center gap-1.5">' +
            '<a href="/" class="hover:text-ink">HOME</a><i data-lucide="chevron-right" class="h-3 w-3"></i>' +
            '<a href="/#services" class="hover:text-ink">SERVICES</a><i data-lucide="chevron-right" class="h-3 w-3"></i>' +
            '<span class="text-ink" aria-current="page">' + esc(s.title.toUpperCase()) + '</span>' +
          '</nav>' +

          '<div class="mt-8 grid items-end gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<span class="chip chip-mono">§ ' + device.toUpperCase() + ' — ' + esc(s.id.toUpperCase().replace(/-/g, ' ')) + '</span>' +
                '<span class="chip">' + esc(s.titleBn || '') + '</span>' +
              '</div>' +
              '<h1 class="h-display mt-5">' + esc(s.title) + '</h1>' +
              '<p class="lede mt-5">' + esc(s.summary) + '</p>' +
              '<dl class="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">' +
                spec('DEVICE', device) +
                spec('BENCH TIME', Q.duration(s.minutes)) +
                spec('WARRANTY', s.warrantyDays + ' days') +
                spec('RANGE', range) +
              '</dl>' +
              '<p class="mt-3 text-[11.5px] text-muted"><i data-lucide="info" class="mr-1 inline h-3.5 w-3.5 align-[-2px]"></i>' +
                'Indicative only. The confirmed price comes after diagnosis and needs your approval on WhatsApp.</p>' +
            '</div>' +
            '<div class="relative">' +
              '<div class="hero-panel overflow-hidden p-3">' +
                '<div class="relative overflow-hidden rounded-[16px]">' +
                  imgTag(s.image.replace('w=900', 'w=1100'), s.title + ' being carried out at the repair bench', 1100, 760, 'aspect-[11/8] h-full w-full object-cover') +
                  '<span class="scan-line" aria-hidden="true"></span>' +
                '</div>' +
                '<div class="flex items-center justify-between px-2 pb-1 pt-3">' +
                  '<span class="mono text-[9.5px] tracking-[0.18em] text-muted">BENCH 02 · ' + device.toUpperCase() + '</span>' +
                  '<span class="mono text-[9.5px] tracking-[0.18em] text-muted">PARTS ' + CFG.warranty.partsDays + 'D · LABOUR ' + CFG.warranty.labourDays + 'D</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* ---- body ---- */
      '<section class="section !pt-14">' +
        '<div class="mx-auto grid max-w-[1280px] gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_360px] lg:gap-14">' +
          '<div class="min-w-0 space-y-12">' +

            /* includes / excludes */
            '<div>' +
              '<span class="eyebrow">§ 01 — SCOPE OF WORK</span>' +
              '<div class="mt-6 grid gap-4 md:grid-cols-2">' +
                '<div class="card p-5">' +
                  '<p class="mono-note">WHAT IS INCLUDED</p>' +
                  '<ul class="mt-4 space-y-3">' + s.includes.map(function (x) {
                    return '<li class="flex gap-2.5 text-[13.5px] leading-relaxed"><span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent text-[color:var(--accent-fg)]"><i data-lucide="check" class="h-3 w-3"></i></span>' + esc(x) + '</li>';
                  }).join('') + '</ul>' +
                '</div>' +
                '<div class="card p-5">' +
                  '<p class="mono-note">NOT INCLUDED</p>' +
                  '<ul class="mt-4 space-y-3">' + s.excludes.map(function (x) {
                    return '<li class="flex gap-2.5 text-[13.5px] leading-relaxed text-soft"><span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-line text-muted"><i data-lucide="minus" class="h-3 w-3"></i></span>' + esc(x) + '</li>';
                  }).join('') + '</ul>' +
                '</div>' +
              '</div>' +
              '<div class="mt-4 flex gap-3 rounded-2xl border border-line bg-[color:var(--amber-soft)] p-4">' +
                '<i data-lucide="triangle-alert" class="mt-0.5 h-4 w-4 shrink-0 text-amber"></i>' +
                '<p class="text-[12.5px] leading-relaxed text-soft"><b class="text-ink">Hidden damage note.</b> A device often hides a second fault — a bent frame, a torn flex, corrosion under a shield. If we find one, we stop, photograph it and send you a new price on WhatsApp. Nothing extra is done without your yes.</p>' +
              '</div>' +
            '</div>' +

            /* symptoms */
            '<div>' +
              '<span class="eyebrow">§ 02 — SYMPTOMS CHECKLIST</span>' +
              '<h2 class="mt-4 font-display text-[clamp(1.35rem,2.6vw,1.75rem)] font-semibold tracking-tight">Tick what you are seeing.</h2>' +
              '<p class="mt-2 max-w-[60ch] text-[13.5px] leading-relaxed text-muted">Your ticks are carried into the booking form so the technician reads them before opening the device.</p>' +
              '<div class="mt-5 grid gap-2.5 sm:grid-cols-2" id="symptoms">' +
                (s.symptoms || []).map(function (sym, i) {
                  return '<label class="check card cursor-pointer p-3.5 text-[13.5px]"><input type="checkbox" value="' + i + '" data-symptom> <span>' + esc(sym) + '</span></label>';
                }).join('') +
              '</div>' +
              '<div class="mt-4 flex flex-wrap items-center gap-3">' +
                '<a href="' + bookHref + '" class="btn btn-primary" id="symptoms-book"><i data-lucide="wrench" class="h-4 w-4"></i> Book with these symptoms</a>' +
                '<span class="mono-note" id="symptoms-count">0 SELECTED</span>' +
              '</div>' +
            '</div>' +

            /* compatible models */
            '<div>' +
              '<span class="eyebrow">§ 03 — COMPATIBLE MODELS</span>' +
              '<div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">' +
                '<p class="max-w-[52ch] text-[13.5px] leading-relaxed text-muted">Common models we stock parts for. Not listed? We can usually source it in 3–5 working days.</p>' +
                '<div class="relative w-full sm:w-64">' +
                  '<i data-lucide="search" class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"></i>' +
                  '<input class="input pl-10" id="model-search" type="search" placeholder="Find your model" aria-label="Search compatible models" autocomplete="off">' +
                '</div>' +
              '</div>' +
              '<div class="mt-4 flex flex-wrap gap-2" id="model-chips"></div>' +
              '<p class="mt-3 hidden text-[12.5px] text-muted" id="model-empty">Not in the stocked list — <a class="font-semibold text-ink underline underline-offset-2" target="_blank" rel="noopener" href="' + esc(S.waUrl(waMsg)) + '">ask on WhatsApp</a> and we will check the part for your exact model.</p>' +
            '</div>' +

            /* faq */
            '<div>' +
              '<span class="eyebrow">§ 04 — QUESTIONS ABOUT THIS REPAIR</span>' +
              '<div class="mt-6" id="svc-faq">' +
                s.faq.map(function (f, i) {
                  var open = i === 0;
                  return '<div class="acc' + (open ? ' is-open' : '') + '">' +
                    '<button type="button" class="acc-btn" aria-expanded="' + open + '" id="sf-btn-' + i + '" aria-controls="sf-panel-' + i + '">' + esc(f.q) + '<i data-lucide="plus" class="h-4 w-4"></i></button>' +
                    '<div class="acc-panel" id="sf-panel-' + i + '" role="region" aria-labelledby="sf-btn-' + i + '"><div><p>' + esc(f.a) + '</p></div></div>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +

          /* sticky booking card */
          '<aside class="lg:sticky lg:top-24 lg:self-start">' +
            '<div class="quote-card">' +
              '<div class="flex items-start justify-between gap-3">' +
                '<div><p class="mono-note">BOOKING CARD</p><h2 class="mt-1.5 font-display text-[18px] font-semibold tracking-tight">' + esc(s.title) + '</h2></div>' +
                '<span class="icon-square shrink-0"><i data-lucide="' + iconFor(s) + '" class="h-[18px] w-[18px]"></i></span>' +
              '</div>' +
              '<div class="mt-5 rounded-2xl border border-line bg-surface-2 p-4">' +
                '<p class="mono-note">INDICATIVE RANGE</p>' +
                '<p class="mt-1 font-display text-[1.85rem] font-semibold leading-none tracking-tight">' + range + '</p>' +
                '<p class="mt-2 text-[11.5px] text-muted">Final price after diagnosis.</p>' +
              '</div>' +
              '<dl class="mt-4">' +
                '<div class="price-row"><dt>Bench time</dt><dd>' + Q.duration(s.minutes) + '</dd></div>' +
                '<div class="price-row"><dt>Warranty</dt><dd>' + s.warrantyDays + ' days</dd></div>' +
                '<div class="price-row"><dt>Diagnosis fee</dt><dd>' + money(CFG.charges.diagnosis) + '</dd></div>' +
                '<div class="price-row"><dt>Pickup in our areas</dt><dd>' + (CFG.pickup.free ? 'Free' : money(CFG.pickup.feeOutside)) + '</dd></div>' +
              '</dl>' +
              '<div class="mt-5 flex flex-col gap-2">' +
                '<a href="' + bookHref + '" class="btn btn-primary btn-block" data-book-link><i data-lucide="wrench" class="h-4 w-4"></i> Book this repair</a>' +
                '<a href="' + esc(S.waUrl(waMsg)) + '" target="_blank" rel="noopener" class="btn btn-ghost btn-block"><i data-lucide="message-circle" class="h-4 w-4"></i> Ask on WhatsApp</a>' +
              '</div>' +
              '<p class="mt-3 text-center text-[11px] leading-relaxed text-muted">Diagnosis fee is adjusted against the repair if you approve. Nothing is charged here.</p>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</section>' +

      /* related */
      '<section class="section border-t border-line bg-tint !py-16 lg:!py-20">' +
        '<div class="mx-auto max-w-[1280px] px-5 sm:px-8">' +
          '<div class="flex items-end justify-between gap-4">' +
            '<div><span class="eyebrow">§ 05 — RELATED REPAIRS</span><h2 class="mt-4 font-display text-[clamp(1.35rem,2.6vw,1.9rem)] font-semibold tracking-tight">Often booked together.</h2></div>' +
            '<a href="/#services" class="hidden text-[12.5px] font-semibold underline underline-offset-4 hover:text-muted sm:inline">All services</a>' +
          '</div>' +
          '<div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" id="related"></div>' +
          '<div class="mt-12 hidden" id="recent-wrap">' +
            '<p class="mono-note">RECENTLY VIEWED</p>' +
            '<div class="no-scrollbar mt-3 flex gap-2 overflow-x-auto" id="recent"></div>' +
          '</div>' +
        '</div>' +
      '</section>';

    renderModels(s, '');
    renderRelated(s);
    renderRecent(s);
    bind(s, bookHref);
    if (window.lucide) lucide.createIcons();
  }

  function spec(label, value) {
    return '<div class="bg-surface px-4 py-3"><dt class="mono-note">' + label + '</dt><dd class="mt-1 font-mono text-[13px] font-semibold">' + esc(value) + '</dd></div>';
  }

  function renderModels(s, q) {
    var host = $('#model-chips');
    var needle = q.trim().toLowerCase();
    var list = s.compatible.filter(function (m) { return !needle || m.toLowerCase().indexOf(needle) !== -1; });
    host.innerHTML = list.map(function (m) {
      return '<span class="chip chip-mono !text-[11px]"><i data-lucide="smartphone" class="h-3 w-3"></i>' + esc(m) + '</span>';
    }).join('');
    $('#model-empty').classList.toggle('hidden', list.length > 0);
    if (window.lucide) lucide.createIcons();
  }

  function relatedCard(r) {
    return '' +
      '<a href="/service?id=' + encodeURIComponent(r.id) + '" class="service-card group">' +
        '<div class="service-card-media">' + imgTag(r.image, r.title + ' at the repair bench', 900, 560) + '</div>' +
        '<div class="flex flex-1 items-end justify-between gap-3 p-4">' +
          '<div class="min-w-0"><h3 class="font-display text-[15px] font-semibold tracking-tight">' + esc(r.title) + '</h3>' +
          '<p class="price-mono mt-1">' + money(r.priceFrom) + '–' + money(r.priceTo) + '</p></div>' +
          '<span class="icon-square shrink-0"><i data-lucide="' + iconFor(r) + '" class="h-[18px] w-[18px]"></i></span>' +
        '</div>' +
      '</a>';
  }

  function renderRelated(s) {
    var list = window.SERVICES.filter(function (r) { return r.id !== s.id && r.device === s.device; });
    if (list.length < 3) {
      list = list.concat(window.SERVICES.filter(function (r) { return r.id !== s.id && r.device !== s.device; }));
    }
    $('#related').innerHTML = list.slice(0, 3).map(relatedCard).join('');
  }

  function renderRecent(s) {
    var ids = S.recent().filter(function (id) { return id !== s.id; });
    var list = ids.map(function (id) { return Q.serviceById(id); }).filter(Boolean);
    if (!list.length) return;
    $('#recent-wrap').classList.remove('hidden');
    $('#recent').innerHTML = list.map(function (r) {
      return '<a href="/service?id=' + encodeURIComponent(r.id) + '" class="chip shrink-0 !py-2 hover:border-[color:var(--border-strong)]">' +
        '<i data-lucide="' + iconFor(r) + '" class="h-3.5 w-3.5"></i>' + esc(r.title) + '</a>';
    }).join('');
  }

  function bind(s, bookHref) {
    $('#model-search').addEventListener('input', function (e) { renderModels(s, e.target.value); });

    var symBook = $('#symptoms-book');
    var cardBook = $('[data-book-link]');
    $('#symptoms').addEventListener('change', function () {
      var picked = $$('[data-symptom]:checked').map(function (c) { return c.value; });
      $('#symptoms-count').textContent = picked.length + ' SELECTED';
      var href = bookHref + (picked.length ? '&sym=' + picked.join(',') : '');
      symBook.href = href;
      cardBook.href = href;
    });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.acc-btn');
      if (!btn) return;
      var acc = btn.closest('.acc');
      var isOpen = acc.classList.contains('is-open');
      acc.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var id = new URLSearchParams(location.search).get('id') || '';
    var s = id ? Q.serviceById(id) : null;
    if (!s) { renderNotFound(id); return; }
    render(s);
    S.addRecent(s.id);
  });
})();
