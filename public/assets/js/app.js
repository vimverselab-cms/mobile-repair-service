/* ============================================================
   CIRCUIT BENCH — landing page logic
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG;
  var Q = window.Quote;
  var esc = window.Store.esc;
  var money = Q.money;

  /* ---------------- state ---------------- */
  var state = {
    device: 'phone',
    brandId: '',
    model: '',
    issues: [],
    svcDevice: 'all',
    svcQuery: '',
    reviewsShown: 3
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------------- config text ---------------- */
  function paintConfig() {
    $$('[data-cfg]').forEach(function (el) {
      var key = el.getAttribute('data-cfg');
      if (key === 'diagnosis') el.textContent = money(CFG.charges.diagnosis);
      if (key === 'express') el.textContent = money(CFG.charges.expressSameDay);
    });
    $$('[data-wa-generic]').forEach(function (a) {
      a.href = window.Store.waUrl(CFG.whatsappHello);
    });
  }

  /* ---------------- marquee ---------------- */
  function buildMarquee() {
    var host = $('#marquee-track');
    if (!host) return;
    var items = [
      ['truck', 'Free pickup & drop-off'],
      ['shield-check', '90-day parts warranty'],
      ['badge-check', 'Grade-A parts on request'],
      ['hand-coins', 'No fix · no repair fee'],
      ['zap', 'Same-day screen service'],
      ['microscope', 'Board work under magnification'],
      ['message-circle', 'Approval on WhatsApp'],
      ['recycle', 'Old parts returned to you']
    ];
    host.innerHTML = items.concat(items).map(function (it) {
      return '<span class="flex shrink-0 items-center gap-2.5 px-7 text-[12.5px] font-medium text-soft">' +
        '<i data-lucide="' + it[0] + '" class="h-4 w-4 text-muted"></i>' + it[1] +
        '<span class="ml-4 h-1 w-1 rounded-full bg-line"></span></span>';
    }).join('');
  }

  /* ---------------- quote widget ---------------- */
  function brandsForDevice(device) {
    return window.BRANDS.filter(function (b) { return b.devices.indexOf(device) !== -1; });
  }

  function issueListForDevice(device) {
    return window.ISSUES.filter(function (i) { return i.applies.indexOf(device) !== -1; });
  }

  function renderBrandOptions() {
    var sel = $('#q-brand');
    if (!sel) return;
    var list = brandsForDevice(state.device);
    sel.innerHTML = '<option value="">Any brand</option>' + list.map(function (b) {
      return '<option value="' + b.id + '">' + esc(b.name) + '</option>';
    }).join('');
    sel.value = state.brandId;
    if (sel.value !== state.brandId) { state.brandId = ''; sel.value = ''; }
  }

  function renderModelOptions() {
    var dl = $('#q-models');
    if (!dl) return;
    var brand = Q.brandById(state.brandId);
    var models = brand ? brand.models : [];
    dl.innerHTML = models.map(function (m) { return '<option value="' + esc(m) + '"></option>'; }).join('');
  }

  function renderIssueChips() {
    var host = $('#q-issues');
    if (!host) return;
    var list = issueListForDevice(state.device);
    state.issues = state.issues.filter(function (id) {
      return list.some(function (i) { return i.id === id; });
    });
    host.innerHTML = list.map(function (i) {
      var on = state.issues.indexOf(i.id) !== -1;
      return '<button type="button" class="filter-chip" data-issue="' + i.id + '" aria-pressed="' + on + '">' +
        '<i data-lucide="' + i.icon + '" class="h-3.5 w-3.5"></i>' + esc(i.label) + '</button>';
    }).join('');
  }

  function currentInput() {
    return { device: state.device, brandId: state.brandId, model: state.model, issues: state.issues };
  }

  function paintEstimate() {
    var est = Q.estimate(currentInput());
    var rangeEl = $('#q-range');
    var timeEl = $('#q-time');
    var warrantyEl = $('#q-warranty');
    var noteEl = $('#q-note');
    var bookBtn = $('#q-book');
    var waBtn = $('#q-wa');

    if (!est) {
      rangeEl.textContent = '—';
      rangeEl.classList.remove('text-ink');
      timeEl.textContent = '—';
      warrantyEl.textContent = 'Warranty ' + CFG.warranty.partsDays + ' days';
      noteEl.textContent = 'Select a device and at least one symptom to see a range.';
      bookBtn.disabled = true;
      waBtn.href = window.Store.waUrl(CFG.whatsappHello);
      return;
    }

    rangeEl.textContent = Q.moneyRange(est.low, est.high);
    timeEl.textContent = Q.duration(est.minutes);
    warrantyEl.textContent = 'Warranty ' + est.warrantyDays + ' days' +
      (est.extraCount ? ' · ' + est.extraCount + ' extra item' + (est.extraCount > 1 ? 's' : '') : '');

    var brand = Q.brandById(state.brandId);
    noteEl.textContent = (brand ? brand.name + ' · ' : 'Any brand · ') +
      est.primary.title + ' band. Final price after diagnosis — the range moves with part grade and model variant.';

    bookBtn.disabled = false;
    var params = new URLSearchParams();
    params.set('service', est.primary.id);
    params.set('device', state.device);
    if (state.brandId) params.set('brand', state.brandId);
    if (state.model) params.set('model', state.model.trim());
    if (state.issues.length) params.set('issues', state.issues.join(','));
    bookBtn.dataset.href = '/book?' + params.toString();
    bookBtn.onclick = null;

    var msg = 'Assalamu alaikum, I need an estimate.\n\n' +
      'Device: ' + (brand ? brand.name : '') + (state.model ? ' ' + state.model.trim() : '') + ' (' + state.device + ')\n' +
      'Issue: ' + state.issues.map(function (id) { var i = Q.issueById(id); return i ? i.label : id; }).join(', ') + '\n' +
      'Site range: ' + Q.moneyRange(est.low, est.high) + '\n\n' +
      'Can you confirm the price after diagnosis?';
    waBtn.href = window.Store.waUrl(msg);
  }

  function estimateSync() {
    paintEstimate();
    window.Store.write('mr.quote.v1', { device: state.device, brandId: state.brandId, model: state.model, issues: state.issues });
  }

  function loadQuoteState() {
    var saved = window.Store.read('mr.quote.v1', null);
    if (saved && typeof saved === 'object') {
      if (['phone', 'tablet', 'laptop'].indexOf(saved.device) !== -1) state.device = saved.device;
      if (typeof saved.brandId === 'string' && Q.brandById(saved.brandId)) state.brandId = saved.brandId;
      if (typeof saved.model === 'string') state.model = saved.model.slice(0, 40);
      if (Array.isArray(saved.issues)) state.issues = saved.issues.filter(function (id) { return !!Q.issueById(id); });
    }
    var params = new URLSearchParams(location.search);
    if (params.get('device') && ['phone', 'tablet', 'laptop'].indexOf(params.get('device')) !== -1) {
      state.device = params.get('device');
    }
    if (params.get('brand') && Q.brandById(params.get('brand'))) state.brandId = params.get('brand');
    if (params.get('issues')) {
      state.issues = params.get('issues').split(',').filter(function (id) { return !!Q.issueById(id); });
    }
  }

  function initQuote() {
    var form = $('#quote-form');
    if (!form) return;

    loadQuoteState();
    $$('.device-tab').forEach(function (tab) {
      tab.setAttribute('aria-selected', tab.getAttribute('data-device') === state.device ? 'true' : 'false');
    });
    renderBrandOptions();
    renderModelOptions();
    renderIssueChips();
    var input = $('#q-model');
    if (input) input.value = state.model;
    paintEstimate();

    $$('.device-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var device = tab.getAttribute('data-device');
        if (device === state.device) return;
        state.device = device;
        state.issues = [];
        $$('.device-tab').forEach(function (t) {
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        renderBrandOptions();
        renderModelOptions();
        renderIssueChips();
        if (window.lucide) lucide.createIcons();
        estimateSync();
      });
    });

    $('#q-brand').addEventListener('change', function (e) {
      state.brandId = e.target.value;
      renderModelOptions();
      estimateSync();
    });

    var modelInput = $('#q-model');
    modelInput.addEventListener('input', function (e) {
      state.model = String(e.target.value || '').slice(0, 40);
      estimateSync();
    });

    $('#q-issues').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-issue]');
      if (!btn) return;
      var id = btn.getAttribute('data-issue');
      var idx = state.issues.indexOf(id);
      if (idx === -1) state.issues.push(id); else state.issues.splice(idx, 1);
      btn.setAttribute('aria-pressed', idx === -1 ? 'true' : 'false');
      estimateSync();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $('#q-book');
      if (btn.disabled || !btn.dataset.href) {
        window.Store.toast('Pick a device and at least one symptom first.', 'error');
        return;
      }
      window.location.href = btn.dataset.href;
    });
  }

  /* ---------------- services grid ---------------- */
  function serviceCard(s) {
    var deviceLabel = s.device === 'laptop' ? 'Laptop' : (s.device === 'tablet' ? 'Tablet' : 'Phone');
    return '' +
      '<article class="service-card group">' +
        '<a href="/service?id=' + encodeURIComponent(s.id) + '" class="absolute inset-0 z-10" aria-label="' + esc(s.title) + ' details"></a>' +
        '<div class="service-card-media">' +
          '<img src="' + esc(s.image) + '" alt="' + esc(s.title) + ' at the repair bench"' +
          ' width="900" height="560" loading="lazy" class="media-fade"' +
          ' onload="this.classList.add(\'is-loaded\')"' +
          ' onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\';this.classList.add(\'is-loaded\')">' +
          '<span class="absolute left-3 top-3 z-[2] rounded-md bg-black/55 px-2 py-1 font-mono text-[9px] tracking-[0.14em] text-white backdrop-blur-sm">' + deviceLabel.toUpperCase() + '</span>' +
        '</div>' +
        '<div class="flex flex-1 flex-col p-4">' +
          '<div class="flex items-start justify-between gap-3">' +
            '<div class="min-w-0">' +
              '<h3 class="font-display text-[15.5px] font-semibold leading-snug tracking-tight">' + esc(s.title) + '</h3>' +
              '<p class="mt-0.5 text-[11.5px] text-muted">' + esc(s.titleBn || '') + '</p>' +
            '</div>' +
            '<span class="icon-square shrink-0"><i data-lucide="' + iconFor(s) + '" class="h-[18px] w-[18px]"></i></span>' +
          '</div>' +
          '<div class="mt-3 flex flex-wrap gap-1.5">' +
            '<span class="chip chip-mono"><i data-lucide="timer" class="h-3 w-3"></i>' + Q.duration(s.minutes) + '</span>' +
            '<span class="chip chip-mono"><i data-lucide="shield-check" class="h-3 w-3"></i>' + s.warrantyDays + 'd</span>' +
          '</div>' +
          '<div class="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3 mt-4">' +
            '<div>' +
              '<p class="mono-note">FROM</p>' +
              '<p class="price-mono mt-0.5">' + money(s.priceFrom) + '–' + money(s.priceTo) + '</p>' +
            '</div>' +
            '<span class="inline-flex items-center gap-1 text-[11.5px] font-semibold text-soft transition group-hover:gap-2">' +
              'Details <i data-lucide="arrow-right" class="h-3.5 w-3.5"></i></span>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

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

  function filteredServices() {
    var q = state.svcQuery.trim().toLowerCase();
    return window.SERVICES.filter(function (s) {
      if (state.svcDevice !== 'all' && s.device !== state.svcDevice) return false;
      if (!q) return true;
      var blob = [s.title, s.titleBn, s.summary, s.id].concat(s.issues).join(' ').toLowerCase();
      return blob.indexOf(q) !== -1;
    });
  }

  function renderServices() {
    var grid = $('#services-grid');
    if (!grid) return;
    var list = filteredServices();
    grid.innerHTML = list.map(serviceCard).join('');
    var empty = $('#services-empty');
    if (empty) empty.classList.toggle('hidden', list.length > 0);
    var count = $('#svc-count');
    if (count) count.textContent = list.length + (list.length === 1 ? ' service' : ' services') +
      (state.svcDevice !== 'all' ? ' · ' + state.svcDevice : '');

    var active = $('#svc-active-filters');
    if (active) {
      var chips = '';
      if (state.svcQuery.trim()) {
        chips += '<button type="button" class="chip chip-lime" data-clear-query>“' + esc(state.svcQuery.trim()) + '” <i data-lucide="x" class="h-3 w-3"></i></button>';
      }
      if (state.svcDevice !== 'all') {
        chips += '<button type="button" class="chip" data-clear-device>' + esc(state.svcDevice) + ' <i data-lucide="x" class="h-3 w-3"></i></button>';
      }
      active.innerHTML = chips;
    }
    if (window.lucide) lucide.createIcons();
  }

  function initServices() {
    if (!$('#services-grid')) return;

    $('#svc-device-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-svc-device]');
      if (!btn) return;
      state.svcDevice = btn.getAttribute('data-svc-device');
      $$('#svc-device-tabs [data-svc-device]').forEach(function (b) {
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      renderServices();
    });

    var search = $('#svc-search');
    search.addEventListener('input', function (e) {
      state.svcQuery = e.target.value || '';
      renderServices();
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-reset-services]')) {
        state.svcDevice = 'all';
        state.svcQuery = '';
        search.value = '';
        $$('#svc-device-tabs [data-svc-device]').forEach(function (b) {
          b.setAttribute('aria-selected', b.getAttribute('data-svc-device') === 'all' ? 'true' : 'false');
        });
        renderServices();
      }
      if (e.target.closest('[data-clear-query]')) {
        state.svcQuery = '';
        search.value = '';
        renderServices();
      }
      if (e.target.closest('[data-clear-device]')) {
        state.svcDevice = 'all';
        $$('#svc-device-tabs [data-svc-device]').forEach(function (b) {
          b.setAttribute('aria-selected', b.getAttribute('data-svc-device') === 'all' ? 'true' : 'false');
        });
        renderServices();
      }
    });

    renderServices();
  }

  /* ---------------- brands ---------------- */
  function initBrands() {
    var host = $('#brand-chips');
    if (!host) return;
    host.innerHTML = window.BRANDS.map(function (b) {
      return '<button type="button" class="filter-chip" data-brand-chip="' + b.id + '">' +
        esc(b.name) + '<span class="font-mono text-[9px] opacity-50">' + b.models.length + '</span></button>';
    }).join('');

    host.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-brand-chip]');
      if (!btn) return;
      var brand = Q.brandById(btn.getAttribute('data-brand-chip'));
      if (!brand) return;
      if (brand.devices.indexOf(state.device) === -1) {
        state.device = brand.devices[0];
        state.issues = [];
        $$('.device-tab').forEach(function (t) {
          t.setAttribute('aria-selected', t.getAttribute('data-device') === state.device ? 'true' : 'false');
        });
        renderIssueChips();
      }
      state.brandId = brand.id;
      renderBrandOptions();
      renderModelOptions();
      estimateSync();
      var quoteEl = document.getElementById('quote');
      if (quoteEl) quoteEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.Store.toast(brand.name + ' loaded into the quote builder');
    });
  }

  /* ---------------- process ---------------- */
  function initProcess() {
    var host = $('#process-list');
    if (!host) return;
    var steps = [
      { icon: 'calculator', title: 'Book or get a quote', body: 'Build a range here, or jump straight to booking. No account, no card, no deposit.' },
      { icon: 'truck', title: 'Free pickup / walk in', body: 'A rider collects the device inside our Dhaka areas, or drop it at the bench. You get a ticket ID either way.' },
      { icon: 'stethoscope', title: 'Diagnosis + approval', body: 'The bench checks the real fault and sends the confirmed price on WhatsApp. Work starts when you reply yes.' },
      { icon: 'badge-check', title: 'Repair, test, return', body: 'Repaired, tested across 20 points, returned with a warranty card and your old parts.' }
    ];
    host.innerHTML = steps.map(function (s, i) {
      return '' +
        '<li class="card flex flex-col p-5">' +
          '<div class="flex items-center justify-between">' +
            '<span class="mono text-[10px] tracking-[0.18em] text-muted">STEP 0' + (i + 1) + '</span>' +
            '<span class="icon-square"><i data-lucide="' + s.icon + '" class="h-[18px] w-[18px]"></i></span>' +
          '</div>' +
          '<h3 class="mt-5 font-display text-[15.5px] font-semibold tracking-tight">' + s.title + '</h3>' +
          '<p class="mt-2 text-[12.5px] leading-relaxed text-muted">' + s.body + '</p>' +
          '<div class="mt-auto pt-4"><span class="mono text-[9px] tracking-[0.2em] text-muted">' + String(i + 1).padStart(2, '0') + ' / 04</span></div>' +
        '</li>';
    }).join('');
  }

  /* ---------------- pricing table ---------------- */
  function initPricing() {
    var host = $('#pricing-rows');
    if (!host) return;
    var picks = ['screen-replacement', 'battery-replacement', 'charging-port', 'water-damage', 'tablet-screen', 'laptop-screen', 'laptop-battery', 'motherboard'];
    host.innerHTML = picks.map(function (id) {
      var s = Q.serviceById(id);
      if (!s) return '';
      var device = s.device.charAt(0).toUpperCase() + s.device.slice(1);
      return '<tr>' +
        '<td><a href="/service?id=' + id + '" class="font-medium hover:underline underline-offset-2">' + esc(s.title) + '</a>' +
        '<span class="mt-0.5 block text-[11px] text-muted sm:hidden">' + device + '</span></td>' +
        '<td class="hidden sm:table-cell text-muted">' + device + '</td>' +
        '<td class="font-mono text-[11.5px] text-muted">' + Q.duration(s.minutes) + '</td>' +
        '<td class="font-mono text-[11.5px] font-semibold">' + money(s.priceFrom) + '–' + money(s.priceTo) + '</td>' +
      '</tr>';
    }).join('');
  }

  /* ---------------- track teaser ---------------- */
  function initTeaser() {
    var form = $('#track-teaser-form');
    if (!form) return;
    var input = $('#teaser-ticket');
    var hint = $('#teaser-saved');
    var last = window.Store.lastTicket();
    if (last && hint) {
      hint.innerHTML = 'Last saved ticket: <b class="text-accent">' + esc(last.id) + '</b> · ' + esc(last.serviceTitle || 'repair');
      input.value = last.id;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = String(input.value || '').trim().toUpperCase();
      if (!id) {
        if (hint) hint.textContent = 'Enter a ticket ID such as MR-261205-K7Q2.';
        input.focus();
        return;
      }
      window.location.href = '/track?ticket=' + encodeURIComponent(id);
    });
  }

  /* ---------------- reviews ---------------- */
  function initReviews() {
    var host = $('#reviews-grid');
    if (!host) return;
    var more = $('#reviews-more');

    function paint() {
      host.innerHTML = window.REVIEWS.slice(0, state.reviewsShown).map(function (r) {
        var stars = '';
        for (var i = 1; i <= 5; i++) {
          stars += '<i data-lucide="star" class="h-3.5 w-3.5 ' + (i <= r.rating ? 'fill-current text-amber' : 'text-line') + '"></i>';
        }
        return '' +
          '<figure class="card flex flex-col p-5">' +
            '<div class="flex items-center justify-between gap-3">' +
              '<div class="flex items-center gap-1">' + stars + '</div>' +
              '<span class="mono text-[9px] tracking-[0.14em] text-muted">' + new Date(r.date).getFullYear() + '</span>' +
            '</div>' +
            '<blockquote class="mt-4 text-[13px] leading-relaxed text-soft">“' + esc(r.text) + '”</blockquote>' +
            '<figcaption class="mt-auto flex items-center gap-3 border-t border-line pt-4 mt-5">' +
              '<span class="grid h-9 w-9 place-items-center rounded-full bg-surface-2 font-display text-[12px] font-semibold">' + esc(initials(r.name)) + '</span>' +
              '<div class="min-w-0">' +
                '<p class="truncate text-[12.5px] font-semibold">' + esc(r.name) + '</p>' +
                '<p class="truncate text-[11px] text-muted">' + esc(r.device) + ' · ' + esc(r.service) + '</p>' +
              '</div>' +
            '</figcaption>' +
          '</figure>';
      }).join('');
      if (more) more.classList.toggle('hidden', state.reviewsShown >= window.REVIEWS.length);
      if (window.lucide) lucide.createIcons();
    }

    if (more) {
      more.addEventListener('click', function () {
        state.reviewsShown = window.REVIEWS.length;
        paint();
      });
    }
    paint();
  }

  function initials(name) {
    return String(name || '?').split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('');
  }

  /* ---------------- FAQ ---------------- */
  function initFaq() {
    var host = $('#faq-list');
    if (!host) return;
    host.innerHTML = window.FAQS.map(function (f, i) {
      var open = i === 0;
      return '' +
        '<div class="acc' + (open ? ' is-open' : '') + '">' +
          '<button type="button" class="acc-btn" aria-expanded="' + open + '" id="faq-btn-' + i + '" aria-controls="faq-panel-' + i + '">' +
            esc(f.q) + '<i data-lucide="plus" class="h-4 w-4"></i>' +
          '</button>' +
          '<div class="acc-panel" id="faq-panel-' + i + '" role="region" aria-labelledby="faq-btn-' + i + '"><div><p>' + esc(f.a) + '</p></div></div>' +
        '</div>';
    }).join('');

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.acc-btn');
      if (!btn) return;
      var acc = btn.closest('.acc');
      var isOpen = acc.classList.contains('is-open');
      var group = acc.parentElement;
      if (group && group.id === 'faq-list') {
        Array.prototype.forEach.call(group.children, function (child) {
          child.classList.remove('is-open');
          var b = child.querySelector('.acc-btn');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      }
      acc.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  /* ---------------- hero parallax ---------------- */
  function initParallax() {
    var root = document.querySelector('[data-parallax-root]');
    if (!root) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var layers = Array.prototype.slice.call(root.querySelectorAll('[data-parallax-depth]'));
    var target = { x: 0, y: 0 };
    var current = { x: 0, y: 0 };
    var ticking = false;

    root.addEventListener('mousemove', function (e) {
      var rect = root.getBoundingClientRect();
      target.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
    });
    root.addEventListener('mouseleave', function () {
      target.x = 0; target.y = 0;
      if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
    });

    function frame() {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      layers.forEach(function (el) {
        var depth = Number(el.getAttribute('data-parallax-depth')) || 10;
        el.style.transform = 'translate3d(' + (current.x * depth).toFixed(2) + 'px,' +
          (current.y * depth).toFixed(2) + 'px,0)';
      });
      if (Math.abs(target.x - current.x) > 0.002 || Math.abs(target.y - current.y) > 0.002) {
        window.requestAnimationFrame(frame);
      } else {
        ticking = false;
      }
    }
  }

  /* ---------------- counters ---------------- */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animate(el) {
      var end = Number(el.getAttribute('data-count')) || 0;
      if (reduced) { el.textContent = end.toLocaleString('en-US'); return; }
      var start = performance.now();
      var dur = 1400;
      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased).toLocaleString('en-US');
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) { els.forEach(animate); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- reveal + smooth anchors ---------------- */
  function initReveal() {
    var els = $$('[data-reveal]');
    if (!els.length || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function initAnchors() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('[data-scroll-to]');
      if (!link) return;
      var id = link.getAttribute('data-scroll-to');
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var focusable = target.querySelector('select, input, button');
      if (focusable) window.setTimeout(function () { focusable.focus({ preventScroll: true }); }, 500);
    });
  }

  /* ---------------- boot ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    paintConfig();
    buildMarquee();
    initQuote();
    initServices();
    initBrands();
    initProcess();
    initPricing();
    initTeaser();
    initReviews();
    initFaq();
    initParallax();
    initCounters();
    initReveal();
    initAnchors();
    if (window.lucide) lucide.createIcons();
  });
})();
