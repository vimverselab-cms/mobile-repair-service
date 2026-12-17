/* ============================================================
   CIRCUIT BENCH — booking wizard (/book)
   Device → Issue → Handover → Review, then a WhatsApp handoff.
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

  var DISTRICTS = ['Dhaka', 'Gazipur', 'Narayanganj', 'Munshiganj', 'Manikganj', 'Narsingdi', 'Tangail', 'Kishoreganj',
    'Faridpur', 'Gopalganj', 'Madaripur', 'Rajbari', 'Shariatpur', 'Chattogram', "Cox's Bazar", 'Cumilla', 'Feni',
    'Brahmanbaria', 'Chandpur', 'Lakshmipur', 'Noakhali', 'Khagrachhari', 'Rangamati', 'Bandarban', 'Rajshahi',
    'Bogura', 'Joypurhat', 'Naogaon', 'Natore', 'Chapainawabganj', 'Pabna', 'Sirajganj', 'Khulna', 'Bagerhat',
    'Chuadanga', 'Jashore', 'Jhenaidah', 'Kushtia', 'Magura', 'Meherpur', 'Narail', 'Satkhira', 'Barishal',
    'Barguna', 'Bhola', 'Jhalokati', 'Patuakhali', 'Pirojpur', 'Sylhet', 'Habiganj', 'Moulvibazar', 'Sunamganj',
    'Rangpur', 'Dinajpur', 'Gaibandha', 'Kurigram', 'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Thakurgaon',
    'Mymensingh', 'Jamalpur', 'Netrokona', 'Sherpur'];

  var DEVICES = ['phone', 'tablet', 'laptop'];
  var DEVICE_LABEL = { phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop' };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var OTHER_AREA = '__other';

  var state = {
    step: 1,
    device: 'phone',
    brandId: '',
    model: '',
    storage: '',
    colour: '',
    serviceId: '',
    issues: [],
    desc: '',
    handover: 'pickup',
    name: '',
    phone: '',
    district: 'Dhaka',
    area: '',
    address: '',
    date: '',
    slot: '',
    landmark: '',
    ddate: '',
    express: false,
    ack: false,
    save: true
  };

  /* ---------------- helpers ---------------- */
  function todayIso(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function niceDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) return '';
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }

  function normPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.indexOf('880') === 0) d = d.slice(2);
    return d;
  }

  function validPhone(v) { return /^01[3-9]\d{8}$/.test(normPhone(v)); }

  function brandsFor(device) {
    return window.BRANDS.filter(function (b) { return b.devices.indexOf(device) !== -1; });
  }

  function servicesFor(device) {
    return window.SERVICES.filter(function (s) { return s.device === device; });
  }

  function issuesFor(device) {
    return window.ISSUES.filter(function (i) { return i.applies.indexOf(device) !== -1; });
  }

  function pickupFee() {
    if (state.handover !== 'pickup') return 0;
    var inside = state.district === 'Dhaka' && state.area && state.area !== OTHER_AREA;
    if (inside && CFG.pickup.free) return 0;
    if (!state.area && state.district === 'Dhaka') return 0;
    return CFG.pickup.feeOutside;
  }

  function currentEstimate() {
    var svc = Q.serviceById(state.serviceId);
    if (!svc) return null;
    var issues = state.issues.slice();
    if (!issues.length) issues = [svc.issues[0]];
    var est = Q.estimate({ device: state.device, brandId: state.brandId, model: state.model, issues: issues });
    if (!est) {
      return { low: svc.priceFrom, high: svc.priceTo, minutes: svc.minutes, warrantyDays: svc.warrantyDays };
    }
    /* Keep the range anchored to the chosen service: never below its band. */
    var bf = est.factor || 1;
    var low = Math.max(est.low, Math.round(svc.priceFrom * bf / 100) * 100);
    var high = Math.max(est.high, Math.round(svc.priceTo * bf / 100) * 100);
    if (high <= low) high = Math.round(low * 1.2 / 100) * 100;
    return { low: low, high: high, minutes: est.minutes, warrantyDays: svc.warrantyDays };
  }

  /* ---------------- render pieces ---------------- */
  function paintDevice() {
    $$('#b-device [data-device]').forEach(function (b) {
      var on = b.getAttribute('data-device') === state.device;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }

  function paintBrands() {
    var list = brandsFor(state.device);
    if (state.brandId && !list.some(function (b) { return b.id === state.brandId; })) state.brandId = '';
    $('#b-brand').innerHTML = '<option value="">Choose a brand</option>' + list.map(function (b) {
      return '<option value="' + b.id + '"' + (b.id === state.brandId ? ' selected' : '') + '>' + esc(b.name) + '</option>';
    }).join('') + '<option value="other"' + (state.brandId === 'other' ? ' selected' : '') + '>Other brand</option>';
    paintModels();
  }

  function paintModels() {
    var b = Q.brandById(state.brandId);
    $('#b-models').innerHTML = (b ? b.models : []).map(function (m) {
      return '<option value="' + esc(m) + '"></option>';
    }).join('');
  }

  function paintServices() {
    var list = servicesFor(state.device);
    if (state.serviceId && !list.some(function (s) { return s.id === state.serviceId; })) state.serviceId = '';
    $('#b-service').innerHTML = '<option value="">Choose a service</option>' + list.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === state.serviceId ? ' selected' : '') + '>' +
        esc(s.title) + ' · ' + money(s.priceFrom) + '–' + money(s.priceTo) + '</option>';
    }).join('');
  }

  function paintIssues() {
    var list = issuesFor(state.device);
    state.issues = state.issues.filter(function (id) { return list.some(function (i) { return i.id === id; }); });
    $('#b-issues').innerHTML = list.map(function (i) {
      var on = state.issues.indexOf(i.id) !== -1;
      return '<button type="button" class="filter-chip" data-issue="' + i.id + '" aria-pressed="' + on + '">' +
        '<i data-lucide="' + i.icon + '" class="h-3.5 w-3.5"></i>' + esc(i.label) + '</button>';
    }).join('');
    if (window.lucide) lucide.createIcons();
  }

  function paintDistricts() {
    $('#b-district').innerHTML = DISTRICTS.map(function (d) {
      return '<option value="' + esc(d) + '"' + (d === state.district ? ' selected' : '') + '>' + esc(d) + '</option>';
    }).join('');
    paintAreas();
  }

  function paintAreas() {
    var sel = $('#b-area');
    if (state.district === 'Dhaka') {
      var areas = CFG.pickup.areas || [];
      if (state.area && state.area !== OTHER_AREA && areas.indexOf(state.area) === -1) state.area = '';
      sel.innerHTML = '<option value="">Choose an area</option>' + areas.map(function (a) {
        return '<option value="' + esc(a) + '"' + (a === state.area ? ' selected' : '') + '>' + esc(a) + ' · free pickup</option>';
      }).join('') + '<option value="' + OTHER_AREA + '"' + (state.area === OTHER_AREA ? ' selected' : '') + '>Other area in Dhaka (+' + money(CFG.pickup.feeOutside) + ')</option>';
    } else {
      state.area = OTHER_AREA;
      sel.innerHTML = '<option value="' + OTHER_AREA + '" selected>Courier by arrangement (+' + money(CFG.pickup.feeOutside) + ')</option>';
    }
    paintPickupNote();
  }

  function paintPickupNote() {
    var note = $('#pickup-fee-note');
    var fee = pickupFee();
    if (state.handover === 'pickup' && fee > 0) {
      note.textContent = state.district === 'Dhaka'
        ? 'Outside our free-pickup areas a delivery charge of ' + money(fee) + ' applies. It is shown in the summary before you send.'
        : 'Outside Dhaka we arrange a courier for ' + money(fee) + ' each way. The bench confirms the courier on WhatsApp.';
      note.classList.remove('hidden');
    } else {
      note.classList.add('hidden');
    }
  }

  function paintHandover() {
    var pickup = state.handover === 'pickup';
    $('#pickup-fields').classList.toggle('hidden', !pickup);
    $('#dropoff-fields').classList.toggle('hidden', pickup);
    $$('input[name="handover"]').forEach(function (r) { r.checked = r.value === state.handover; });
    paintPickupNote();
  }

  function paintSummary() {
    var svc = Q.serviceById(state.serviceId);
    var brand = Q.brandById(state.brandId);
    var est = currentEstimate();
    $('#sum-title').textContent = svc ? svc.title : 'Choose a service';
    $('#sum-device').textContent = [DEVICE_LABEL[state.device], brand ? brand.name : (state.brandId === 'other' ? 'Other brand' : ''), state.model].filter(Boolean).join(' · ');
    $('#sum-range').textContent = est ? Q.moneyRange(est.low, est.high) : '—';
    $('#sum-diag').textContent = money(CFG.charges.diagnosis);
    var fee = pickupFee();
    $('#sum-pickup').textContent = state.handover === 'dropoff' ? 'Drop-off' : (fee ? money(fee) : 'Free');
    $('#sum-express').textContent = state.express ? money(CFG.charges.expressSameDay) : '—';
    if (est) {
      var extra = fee + (state.express ? CFG.charges.expressSameDay : 0);
      $('#sum-total').textContent = Q.moneyRange(est.low + extra, est.high + extra);
    } else {
      $('#sum-total').textContent = '—';
    }
  }

  function paintReview() {
    var svc = Q.serviceById(state.serviceId);
    var brand = Q.brandById(state.brandId);
    var est = currentEstimate();
    var fee = pickupFee();
    var rows = [
      ['Device', [brand ? brand.name : 'Other', state.model].join(' ') + (state.storage || state.colour ? ' (' + [state.storage, state.colour].filter(Boolean).join(', ') + ')' : '')],
      ['Service', svc ? svc.title : '—'],
      ['Symptoms', state.issues.map(function (id) { var i = Q.issueById(id); return i ? i.label : id; }).join(', ') || '—'],
      ['Customer', state.name + ' · ' + normPhone(state.phone)],
      ['Handover', state.handover === 'pickup'
        ? 'Pickup · ' + niceDate(state.date) + ', ' + state.slot
        : 'Drop-off · ' + niceDate(state.ddate)],
      ['Estimate', est ? Q.moneyRange(est.low, est.high) : '—'],
      ['Diagnosis fee', money(CFG.charges.diagnosis) + ' (adjusted if approved)'],
      ['Pickup charge', state.handover === 'pickup' ? (fee ? money(fee) : 'Free') : '—'],
      ['Express', state.express ? money(CFG.charges.expressSameDay) : 'No']
    ];
    if (state.handover === 'pickup') rows.splice(4, 0, ['Address', [state.address, state.area === OTHER_AREA ? '' : state.area, state.district].filter(Boolean).join(', ')]);
    $('#review-list').innerHTML = rows.map(function (r) {
      return '<div class="price-row"><dt>' + esc(r[0]) + '</dt><dd class="max-w-[60%] text-right !font-sans !text-[13px]">' + esc(r[1]) + '</dd></div>';
    }).join('');
  }

  function paintStep() {
    $$('[data-step]').forEach(function (fs) {
      fs.classList.toggle('hidden', Number(fs.getAttribute('data-step')) !== state.step);
    });
    $$('[data-step-pill]').forEach(function (p) {
      var n = Number(p.getAttribute('data-step-pill'));
      p.classList.toggle('is-active', n === state.step);
      p.classList.toggle('is-done', n < state.step);
      if (n === state.step) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
    });
    $('#b-back').disabled = state.step === 1;
    $('#b-next').classList.toggle('hidden', state.step === 4);
    $('#b-send').classList.toggle('hidden', state.step !== 4);
    if (state.step === 4) paintReview();
  }

  /* ---------------- form <-> state ---------------- */
  function fillForm() {
    paintDevice();
    paintBrands();
    paintServices();
    paintIssues();
    paintDistricts();
    $('#b-model').value = state.model;
    $('#b-storage').value = state.storage;
    $('#b-colour').value = state.colour;
    $('#b-desc').value = state.desc;
    $('#b-desc-count').textContent = state.desc.length + '/400';
    $('#b-name').value = state.name;
    $('#b-phone').value = state.phone;
    $('#b-address').value = state.address;
    $('#b-date').value = state.date;
    $('#b-slot').value = state.slot;
    $('#b-landmark').value = state.landmark;
    $('#b-ddate').value = state.ddate;
    $('#b-express').checked = state.express;
    $('#b-ack').checked = state.ack;
    $('#b-save').checked = state.save;
    paintHandover();
    paintSummary();
  }

  function readForm() {
    state.model = $('#b-model').value.trim().slice(0, 40);
    state.storage = $('#b-storage').value.trim().slice(0, 20);
    state.colour = $('#b-colour').value.trim().slice(0, 20);
    state.desc = $('#b-desc').value.slice(0, 400);
    state.name = $('#b-name').value.trim().slice(0, 60);
    state.phone = $('#b-phone').value.trim().slice(0, 14);
    state.address = $('#b-address').value.trim().slice(0, 160);
    state.date = $('#b-date').value;
    state.slot = $('#b-slot').value;
    state.landmark = $('#b-landmark').value.trim().slice(0, 80);
    state.ddate = $('#b-ddate').value;
    state.express = $('#b-express').checked;
    state.ack = $('#b-ack').checked;
    state.save = $('#b-save').checked;
  }

  var draftTimer;
  function saveDraftSoon() {
    window.clearTimeout(draftTimer);
    draftTimer = window.setTimeout(function () {
      var copy = Object.assign({}, state);
      delete copy.ack;
      S.draft.save(copy);
    }, 300);
  }

  /* ---------------- validation ---------------- */
  function validate(step) {
    readForm();
    var errs = [];
    function bad(id, msg) { errs.push({ id: id, msg: msg }); }
    $$('[aria-invalid="true"]').forEach(function (el) { el.removeAttribute('aria-invalid'); });

    if (step === 1) {
      if (!state.brandId) bad('b-brand', 'Choose the brand of your device.');
      if (state.model.length < 2) bad('b-model', 'Enter the model, e.g. “iPhone 13” or “Redmi Note 12”.');
    }
    if (step === 2) {
      if (!state.serviceId) bad('b-service', 'Choose the service you need.');
      if (state.desc.trim().length < 10) bad('b-desc', 'Describe the problem in at least 10 characters.');
    }
    if (step === 3) {
      if (state.name.length < 2) bad('b-name', 'Enter your name.');
      if (!validPhone(state.phone)) bad('b-phone', 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX).');
      if (state.handover === 'pickup') {
        if (!state.district) bad('b-district', 'Choose your district.');
        if (!state.area) bad('b-area', 'Choose your area.');
        if (state.address.length < 8) bad('b-address', 'Enter your full pickup address.');
        if (!state.date) bad('b-date', 'Choose a pickup date.');
        else if (state.date < todayIso(0)) bad('b-date', 'The pickup date cannot be in the past.');
        if (!state.slot) bad('b-slot', 'Choose a pickup time slot.');
      } else {
        if (!state.ddate) bad('b-ddate', 'Choose the day you plan to visit.');
        else if (state.ddate < todayIso(0)) bad('b-ddate', 'The visit date cannot be in the past.');
      }
    }
    if (step === 4) {
      if (!state.ack) bad('b-ack', 'Please confirm you understand data may be lost.');
    }
    showErrors(errs);
    return errs.length === 0;
  }

  function showErrors(errs) {
    var box = $('#err-box');
    if (!errs.length) { box.classList.remove('is-on'); return; }
    $('#err-list').innerHTML = errs.map(function (e) { return '<li>' + esc(e.msg) + '</li>'; }).join('');
    errs.forEach(function (e) { var el = document.getElementById(e.id); if (el) el.setAttribute('aria-invalid', 'true'); });
    box.classList.add('is-on');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { box.focus({ preventScroll: true }); } catch (err) { box.focus(); }
  }

  function go(step) {
    state.step = Math.max(1, Math.min(4, step));
    paintStep();
    saveDraftSoon();
    var top = $('#book-flow');
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- WhatsApp message ---------------- */
  function buildMessage(ticketId, est) {
    var svc = Q.serviceById(state.serviceId);
    var brand = Q.brandById(state.brandId);
    var brandName = brand ? brand.name : 'Other brand';
    var extra = [state.storage, state.colour].filter(Boolean).join('/');
    var symptoms = state.issues.map(function (id) { var i = Q.issueById(id); return i ? i.label : ''; }).filter(Boolean);
    var issueText = state.desc.trim().replace(/\s+/g, ' ');
    if (symptoms.length) issueText = symptoms.join(', ') + ' — ' + issueText;
    if (issueText.length > 420) issueText = issueText.slice(0, 417) + '…';

    var lines = [];
    lines.push('🛠️ REPAIR BOOKING — Ref: ' + ticketId);
    lines.push('');
    lines.push('👤 Customer: ' + state.name + ' · 📞 ' + normPhone(state.phone));
    if (state.handover === 'pickup') {
      var area = state.area === OTHER_AREA ? (state.district === 'Dhaka' ? 'Other area, Dhaka' : state.district) : state.area + ', ' + state.district;
      lines.push('📍 Area: ' + area + ' · Address: ' + state.address + (state.landmark ? ' (near ' + state.landmark + ')' : ''));
    }
    lines.push('📱 Device: ' + brandName + ' ' + state.model + (extra ? ' (' + extra + ')' : ''));
    lines.push('🧩 Service: ' + (svc ? svc.title : ''));
    lines.push('📝 Issue: ' + issueText);
    if (state.handover === 'pickup') {
      var fee = pickupFee();
      lines.push('🚚 Handover: ' + (fee ? 'Pickup (+' + money(fee) + ')' : 'Free pickup') + ' · ' + niceDate(state.date) + ', ' + state.slot);
    } else {
      lines.push('🚚 Handover: Drop-off at shop · ' + niceDate(state.ddate));
    }
    lines.push('💰 Estimate shown: ' + Q.moneyRange(est.low, est.high) + ' · Diagnosis ' + money(CFG.charges.diagnosis) +
      (state.express ? ' · Express ' + money(CFG.charges.expressSameDay) : ''));
    lines.push('✅ Data-loss acknowledged · Urgent: ' + (state.express ? 'Yes' : 'No'));
    return lines.join('\n');
  }

  /* ---------------- submit ---------------- */
  function submit() {
    for (var s = 1; s <= 4; s++) {
      if (!validate(s)) { go(s); validate(s); return; }
    }
    var est = currentEstimate();
    var svc = Q.serviceById(state.serviceId);
    var brand = Q.brandById(state.brandId);
    var id = S.uid(CFG.refPrefix);
    var msg = buildMessage(id, est);
    var url = S.waUrl(msg);
    if (url.length > 2000) {
      state.desc = state.desc.slice(0, 160);
      msg = buildMessage(id, est);
      url = S.waUrl(msg);
    }
    var now = new Date().toISOString();

    S.addTicket({
      id: id,
      createdAt: now,
      device: state.device,
      brandName: brand ? brand.name : 'Other brand',
      model: state.model,
      storage: state.storage,
      colour: state.colour,
      serviceId: svc.id,
      serviceTitle: svc.title,
      warrantyDays: svc.warrantyDays,
      issues: state.issues.slice(),
      description: state.desc.trim(),
      handover: state.handover,
      date: state.handover === 'pickup' ? state.date : state.ddate,
      slot: state.handover === 'pickup' ? state.slot : '',
      area: state.handover === 'pickup' ? (state.area === OTHER_AREA ? 'Other' : state.area) : '',
      district: state.handover === 'pickup' ? state.district : '',
      customer: state.name,
      phoneLast4: normPhone(state.phone).slice(-4),
      low: est.low,
      high: est.high,
      express: state.express,
      pickupFee: pickupFee(),
      status: 'received',
      history: [{ id: 'received', at: now }],
      message: msg
    });

    if (state.save) {
      S.profile.save({
        name: state.name, phone: normPhone(state.phone), district: state.district,
        area: state.area, address: state.address, landmark: state.landmark
      });
    }
    S.draft.clear();
    window.open(url, '_blank', 'noopener');
    showSuccess(id, url);
  }

  function showSuccess(id, url) {
    $('#book-flow').classList.add('hidden');
    var box = $('#book-success');
    box.classList.remove('hidden');
    $('#s-ticket').textContent = id;
    $('#s-wa').href = url;
    $('#s-track').href = '/track?ticket=' + encodeURIComponent(id);
    $$('[data-step-pill]').forEach(function (p) { p.classList.remove('is-active'); p.classList.add('is-done'); });
    if (window.lucide) lucide.createIcons();
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { box.focus({ preventScroll: true }); } catch (err) { box.focus(); }
    S.toast('Ticket ' + id + ' saved in this browser');
  }

  /* ---------------- boot ---------------- */
  function applyQuery() {
    var p = new URLSearchParams(location.search);
    var svc = Q.serviceById(p.get('service') || '');
    var dev = p.get('device');
    if (DEVICES.indexOf(dev) !== -1) state.device = dev;
    if (svc) { state.serviceId = svc.id; state.device = svc.device; }
    if (p.get('brand') && Q.brandById(p.get('brand'))) state.brandId = p.get('brand');
    if (p.get('model')) state.model = p.get('model').slice(0, 40);
    if (p.get('issues')) {
      state.issues = p.get('issues').split(',').filter(function (id) { return !!Q.issueById(id); });
    }
    if (svc && p.get('sym')) {
      var picked = p.get('sym').split(',').map(Number).filter(function (n) { return svc.symptoms && svc.symptoms[n]; });
      if (picked.length) state.desc = 'Symptoms: ' + picked.map(function (n) { return svc.symptoms[n]; }).join('; ') + '. ';
    }
    if (svc && !state.issues.length) state.issues = [svc.issues[0]];
    return !!(svc || p.get('device'));
  }

  function applyProfile() {
    var pr = S.profile.load();
    if (!pr) return;
    if (typeof pr.name === 'string') state.name = pr.name.slice(0, 60);
    if (typeof pr.phone === 'string') state.phone = pr.phone.slice(0, 14);
    if (DISTRICTS.indexOf(pr.district) !== -1) state.district = pr.district;
    if (typeof pr.area === 'string') state.area = pr.area;
    if (typeof pr.address === 'string') state.address = pr.address.slice(0, 160);
    if (typeof pr.landmark === 'string') state.landmark = pr.landmark.slice(0, 80);
  }

  function restoreDraft(d) {
    var keys = Object.keys(state);
    keys.forEach(function (k) {
      if (k === 'ack' || !(k in d)) return;
      var v = d[k];
      if (typeof v !== typeof state[k] && !(Array.isArray(state[k]) && Array.isArray(v))) return;
      state[k] = v;
    });
    if (DEVICES.indexOf(state.device) === -1) state.device = 'phone';
    if (state.handover !== 'pickup' && state.handover !== 'dropoff') state.handover = 'pickup';
    if (DISTRICTS.indexOf(state.district) === -1) state.district = 'Dhaka';
    state.issues = (state.issues || []).filter(function (id) { return typeof id === 'string' && !!Q.issueById(id); });
    if (state.serviceId && !Q.serviceById(state.serviceId)) state.serviceId = '';
    if (state.brandId && state.brandId !== 'other' && !Q.brandById(state.brandId)) state.brandId = '';
    state.step = Math.max(1, Math.min(4, Number(state.step) || 1));
  }

  function bind() {
    var form = $('#book-form');

    $('#b-device').addEventListener('click', function (e) {
      var b = e.target.closest('[data-device]');
      if (!b) return;
      state.device = b.getAttribute('data-device');
      paintDevice(); paintBrands(); paintServices(); paintIssues(); paintSummary(); saveDraftSoon();
    });
    $('#b-device').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var i = DEVICES.indexOf(state.device) + (e.key === 'ArrowRight' ? 1 : -1);
      state.device = DEVICES[(i + DEVICES.length) % DEVICES.length];
      paintDevice(); paintBrands(); paintServices(); paintIssues(); paintSummary(); saveDraftSoon();
      $('#b-device [aria-checked="true"]').focus();
    });

    $('#b-brand').addEventListener('change', function (e) { state.brandId = e.target.value; paintModels(); paintSummary(); saveDraftSoon(); });
    $('#b-service').addEventListener('change', function (e) {
      state.serviceId = e.target.value;
      var svc = Q.serviceById(state.serviceId);
      if (svc && !state.issues.length) { state.issues = [svc.issues[0]]; paintIssues(); }
      paintSummary(); saveDraftSoon();
    });
    $('#b-issues').addEventListener('click', function (e) {
      var b = e.target.closest('[data-issue]');
      if (!b) return;
      var id = b.getAttribute('data-issue');
      var idx = state.issues.indexOf(id);
      if (idx === -1) state.issues.push(id); else state.issues.splice(idx, 1);
      b.setAttribute('aria-pressed', idx === -1 ? 'true' : 'false');
      paintSummary(); saveDraftSoon();
    });
    $('#b-district').addEventListener('change', function (e) {
      state.district = e.target.value;
      if (state.district === 'Dhaka') state.area = '';
      paintAreas(); paintSummary(); saveDraftSoon();
    });
    $('#b-area').addEventListener('change', function (e) { state.area = e.target.value; paintPickupNote(); paintSummary(); saveDraftSoon(); });
    $$('input[name="handover"]').forEach(function (r) {
      r.addEventListener('change', function () { state.handover = r.value; paintHandover(); paintSummary(); saveDraftSoon(); });
    });
    $('#b-desc').addEventListener('input', function (e) { $('#b-desc-count').textContent = e.target.value.length + '/400'; });
    $('#b-phone').addEventListener('blur', function (e) {
      var n = normPhone(e.target.value);
      if (validPhone(n)) e.target.value = n;
    });

    form.addEventListener('input', function () { readForm(); paintSummary(); saveDraftSoon(); });
    form.addEventListener('change', function () { readForm(); paintSummary(); saveDraftSoon(); });

    $('#b-next').addEventListener('click', function () { if (validate(state.step)) go(state.step + 1); });
    $('#b-back').addEventListener('click', function () { showErrors([]); go(state.step - 1); });
    form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && state.step < 4) {
        e.preventDefault();
        if (validate(state.step)) go(state.step + 1);
      }
    });

    $('#s-copy').addEventListener('click', function () {
      var id = $('#s-ticket').textContent;
      function done() { S.toast('Ticket ID copied'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(id).then(done, function () { S.toast('Copy failed — select the ID manually', 'error'); });
      } else {
        var r = document.createRange(); r.selectNodeContents($('#s-ticket'));
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        try { document.execCommand('copy'); done(); } catch (err) { S.toast('Select the ID to copy it', 'info'); }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('#b-date').min = todayIso(0);
    $('#b-ddate').min = todayIso(0);
    $('[data-shop-address]').textContent = CFG.shop.address;
    $('[data-shop-hours]').textContent = CFG.shop.hours;
    $('[data-shop-map]').href = CFG.shop.mapUrl;
    $('[data-express-fee]').textContent = '+' + money(CFG.charges.expressSameDay);
    $('[data-today]').textContent = S.formatDate(new Date()).toUpperCase();
    $('#pickup-blurb').textContent = 'Free inside ' + (CFG.pickup.areas || []).slice(0, 3).join(', ') + ' and more.';

    applyProfile();
    var fromQuery = applyQuery();
    if (!state.date) state.date = todayIso(1);

    var draft = S.draft.load();
    if (draft && !fromQuery) {
      $('#resume-wrap').classList.remove('hidden');
      $('#resume-when').textContent = S.formatDateTime(draft.savedAt);
      $('#resume-yes').addEventListener('click', function () {
        restoreDraft(draft.data);
        fillForm(); paintStep();
        $('#resume-wrap').classList.add('hidden');
        S.toast('Draft restored');
      });
      $('#resume-no').addEventListener('click', function () {
        S.draft.clear();
        $('#resume-wrap').classList.add('hidden');
      });
    }

    fillForm();
    paintStep();
    bind();
    if (window.lucide) lucide.createIcons();
  });
})();
