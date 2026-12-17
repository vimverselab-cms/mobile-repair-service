/* ============================================================
   CIRCUIT BENCH — ticket tracker (/track)
   FRONT-END DEMO: tickets and stages live in localStorage only.
   Real status updates come from the shop on WhatsApp.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG;
  var Q = window.Quote;
  var S = window.Store;
  var esc = S.esc;

  function $(sel, root) { return (root || document).querySelector(sel); }

  var STAGES = window.STATUSES || [];
  var DEVICE_LABEL = { phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop' };

  function stageIndex(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i;
    return 0;
  }

  function stageAt(ticket, id) {
    var h = Array.isArray(ticket.history) ? ticket.history : [];
    for (var i = h.length - 1; i >= 0; i--) if (h[i] && h[i].id === id) return h[i].at;
    return null;
  }

  function normId(v) { return String(v || '').trim().toUpperCase().replace(/\s+/g, ''); }

  /* ---------------- states ---------------- */
  function renderEmpty() {
    $('#track-root').innerHTML = '' +
      '<div class="panel relative overflow-hidden px-6 py-14 text-center">' +
        '<div class="absolute inset-0 blueprint-fine opacity-50" aria-hidden="true"></div>' +
        '<div class="relative">' +
          '<span class="icon-square mx-auto h-14 w-14"><i data-lucide="inbox" class="h-6 w-6"></i></span>' +
          '<h2 class="mt-5 font-display text-[22px] font-semibold tracking-tight">No ticket yet — book a repair.</h2>' +
          '<p class="mx-auto mt-2 max-w-[44ch] text-[13.5px] leading-relaxed text-muted">When you book, your ticket ID is saved in this browser and shows up here automatically.</p>' +
          '<div class="mt-6 flex flex-wrap justify-center gap-2">' +
            '<a href="/book" class="btn btn-primary"><i data-lucide="wrench" class="h-4 w-4"></i> Book a repair</a>' +
            '<a href="/#quote" class="btn btn-ghost"><i data-lucide="calculator" class="h-4 w-4"></i> Get a quote first</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    if (window.lucide) lucide.createIcons();
  }

  function renderNotFound(id) {
    var msg = 'Assalamu alaikum, I am looking for the status of ticket ' + id + '.';
    $('#track-root').innerHTML = '' +
      '<div class="panel px-6 py-14 text-center">' +
        '<span class="icon-square mx-auto h-14 w-14"><i data-lucide="search-x" class="h-6 w-6"></i></span>' +
        '<h2 class="mt-5 font-display text-[22px] font-semibold tracking-tight">We could not find that ticket here.</h2>' +
        '<p class="mx-auto mt-2 max-w-[48ch] text-[13.5px] leading-relaxed text-muted">' +
          'No ticket <span class="font-mono text-ink">' + esc(id) + '</span> with that phone number is saved in this browser. ' +
          'If you booked from another phone or browser, ask the bench directly — they have every ticket.</p>' +
        '<div class="mt-6 flex flex-wrap justify-center gap-2">' +
          '<a href="' + esc(S.waUrl(msg)) + '" target="_blank" rel="noopener" class="btn btn-primary"><i data-lucide="message-circle" class="h-4 w-4"></i> Ask on WhatsApp</a>' +
          '<a href="/track" class="btn btn-ghost">Clear search</a>' +
        '</div>' +
      '</div>';
    if (window.lucide) lucide.createIcons();
  }

  /* ---------------- ticket ---------------- */
  function renderTicket(t) {
    var cur = stageIndex(t.status);
    var stage = STAGES[cur] || STAGES[0];
    var deliveredAt = stageAt(t, 'delivered');
    var warrantyDays = Number(t.warrantyDays) || CFG.warranty.partsDays;
    var warrantyEnd = deliveredAt ? S.addDays(deliveredAt, warrantyDays) : null;
    var warrantyLive = warrantyEnd && new Date(warrantyEnd) > new Date();

    var approvalNote = cur < 2
      ? 'The confirmed price arrives on WhatsApp after diagnosis. Nothing is repaired before you approve.'
      : (cur === 2 ? 'Waiting for your reply on WhatsApp. Silence is never treated as a yes.' : 'Approved on WhatsApp. Any further change in price needs a new approval.');
    var returnNote = t.handover === 'pickup'
      ? 'Returned by rider to ' + (t.area && t.area !== 'Other' ? t.area : (t.district || 'your address')) + ' — you will get a call before the rider leaves.'
      : 'Collect it from the counter: ' + CFG.shop.address + '. Bring the ticket ID.';

    var tl = STAGES.map(function (s, i) {
      var cls = i < cur ? 'is-done' : (i === cur ? 'is-active' : 'is-pending');
      if (i === cur && s.id === 'delivered') cls = 'is-done';
      var at = stageAt(t, s.id);
      return '' +
        '<li class="tl-item ' + cls + '">' +
          '<span class="tl-dot"><i data-lucide="' + (i < cur || cls === 'is-done' ? 'check' : s.icon) + '" class="h-4 w-4"></i></span>' +
          '<div class="tl-body">' +
            '<div class="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">' +
              '<p class="text-[14px] font-semibold">' + esc(s.label) + '</p>' +
              '<span class="font-mono text-[10.5px] text-muted">' + (at ? esc(S.formatDateTime(at)) : (i > cur ? 'PENDING' : '')) + '</span>' +
            '</div>' +
            '<p class="mt-0.5 text-[12.5px] leading-relaxed text-muted">' + esc(s.note) + '</p>' +
          '</div>' +
        '</li>';
    }).join('');

    $('#track-root').innerHTML = '' +
      '<div class="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-10">' +
        '<article class="jobcard overflow-hidden" aria-labelledby="tk-id">' +
          '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2 px-5 py-4 sm:px-7">' +
            '<div>' +
              '<p class="mono-note">JOB CARD · ' + esc(CFG.brandName.toUpperCase()) + '</p>' +
              '<h2 class="mt-1 font-mono text-[clamp(1.1rem,3vw,1.45rem)] font-semibold tracking-wider" id="tk-id">' + esc(t.id) + '</h2>' +
            '</div>' +
            '<span class="chip ' + (stage.id === 'delivered' ? 'chip-lime' : (stage.id === 'awaiting' ? 'chip-amber' : 'chip-mono')) + '">' +
              '<i data-lucide="' + esc(stage.icon) + '" class="h-3 w-3"></i>' + esc(stage.label) + ' · ' + (cur + 1) + '/' + STAGES.length + '</span>' +
          '</div>' +
          '<dl class="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">' +
            cell('DEVICE', (DEVICE_LABEL[t.device] || 'Device') + ' · ' + [t.brandName, t.model].filter(Boolean).join(' ')) +
            cell('SERVICE', t.serviceTitle || '—') +
            cell('CREATED', S.formatDate(t.createdAt)) +
            cell('ESTIMATE', (t.low && t.high) ? Q.moneyRange(t.low, t.high) : '—') +
          '</dl>' +
          '<div class="px-5 py-7 sm:px-7">' +
            '<div class="timeline" id="timeline"><span class="timeline-fill" id="timeline-fill" aria-hidden="true"></span><ol aria-label="Repair stages">' + tl + '</ol></div>' +
          '</div>' +
          '<div class="dashed-cut mx-5 sm:mx-7"></div>' +
          '<div class="grid gap-4 px-5 py-6 sm:grid-cols-2 sm:px-7">' +
            note('message-circle-question', 'Approval', approvalNote) +
            note('package-check', 'Ready & return', returnNote) +
          '</div>' +
          '<div class="print-only px-7 pb-6 text-[11px] text-muted">Printed ' + esc(S.formatDateTime(new Date())) + ' · ' + esc(CFG.shop.address) + ' · ' + esc(CFG.shop.phone) + '</div>' +
        '</article>' +

        '<aside class="space-y-4">' +
          '<div class="card p-5">' +
            '<p class="mono-note">WARRANTY</p>' +
            (warrantyEnd
              ? '<p class="mt-2 font-display text-[20px] font-semibold tracking-tight">' + (warrantyLive ? 'Active until' : 'Ended on') + ' ' + esc(S.formatDate(warrantyEnd)) + '</p>' +
                '<p class="mt-1 text-[12px] text-muted">' + warrantyDays + ' days from delivery on ' + esc(S.formatDate(deliveredAt)) + '. Labour is covered for ' + CFG.warranty.labourDays + ' days.</p>'
              : '<p class="mt-2 font-display text-[18px] font-semibold tracking-tight">Starts on delivery</p>' +
                '<p class="mt-1 text-[12px] text-muted">' + warrantyDays + ' days on parts, ' + CFG.warranty.labourDays + ' days on labour, counted from the handover date.</p>') +
            '<a href="/policy#warranty" class="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold underline underline-offset-4 no-print">Warranty policy <i data-lucide="arrow-up-right" class="h-3.5 w-3.5"></i></a>' +
          '</div>' +

          '<div class="card space-y-2 p-5 no-print">' +
            '<button type="button" class="btn btn-primary btn-block" id="tk-print"><i data-lucide="printer" class="h-4 w-4"></i> Print job card</button>' +
            '<a href="' + esc(S.waUrl('Assalamu alaikum, any update on ticket ' + t.id + '?')) + '" target="_blank" rel="noopener" class="btn btn-ghost btn-block"><i data-lucide="message-circle" class="h-4 w-4"></i> Ask the bench for an update</a>' +
            (t.message ? '<a href="' + esc(S.waUrl(t.message)) + '" target="_blank" rel="noopener" class="btn btn-quiet btn-block"><i data-lucide="repeat" class="h-4 w-4"></i> Resend booking message</a>' : '') +
          '</div>' +

          '<details class="card p-5 no-print" id="demo">' +
            '<summary class="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-semibold">' +
              '<span class="inline-flex items-center gap-2"><i data-lucide="flask-conical" class="h-4 w-4 text-muted"></i> Demo: update status</span>' +
              '<i data-lucide="chevron-down" class="h-4 w-4 text-muted"></i>' +
            '</summary>' +
            '<p class="mt-3 text-[12px] leading-relaxed text-muted">For previewing the theme only. In a real shop these stages are set by staff, and customers hear about them on WhatsApp.</p>' +
            '<div class="mt-4 space-y-2">' +
              '<button type="button" class="btn btn-dark btn-block btn-sm" data-demo="next"' + (cur >= STAGES.length - 1 ? ' disabled' : '') + '><i data-lucide="skip-forward" class="h-4 w-4"></i> Advance to next stage</button>' +
              '<div class="select-wrap"><select class="select" id="demo-stage" aria-label="Jump to stage">' +
                STAGES.map(function (s, i) { return '<option value="' + s.id + '"' + (i === cur ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(s.label) + '</option>'; }).join('') +
              '</select><i data-lucide="chevron-down" class="select-chevron h-4 w-4"></i></div>' +
              '<div class="grid grid-cols-2 gap-2">' +
                '<button type="button" class="btn btn-ghost btn-sm" data-demo="reset"><i data-lucide="rotate-ccw" class="h-4 w-4"></i> Reset</button>' +
                '<button type="button" class="btn btn-ghost btn-sm" data-demo="delete"><i data-lucide="trash-2" class="h-4 w-4"></i> Delete</button>' +
              '</div>' +
            '</div>' +
          '</details>' +
        '</aside>' +
      '</div>';

    if (window.lucide) lucide.createIcons();
    window.requestAnimationFrame(function () { paintFill(cur); });
    bindTicket(t);
  }

  function cell(label, value) {
    return '<div class="bg-surface px-5 py-3.5"><dt class="mono-note">' + label + '</dt><dd class="mt-1 text-[13px] font-semibold leading-snug">' + esc(value) + '</dd></div>';
  }

  function note(icon, title, text) {
    return '<div class="flex gap-3"><span class="icon-square shrink-0"><i data-lucide="' + icon + '" class="h-[18px] w-[18px]"></i></span>' +
      '<div><p class="text-[13px] font-semibold">' + esc(title) + '</p><p class="mt-0.5 text-[12.5px] leading-relaxed text-muted">' + esc(text) + '</p></div></div>';
  }

  function paintFill(cur) {
    var list = $('#timeline');
    var fill = $('#timeline-fill');
    if (!list || !fill) return;
    var items = list.querySelectorAll('.tl-item');
    var target = items[cur];
    if (!target) return;
    var dot = target.querySelector('.tl-dot');
    var top = list.getBoundingClientRect().top;
    var mid = dot.getBoundingClientRect().top + dot.offsetHeight / 2 - top;
    fill.style.height = Math.max(0, mid - 16) + 'px';
  }

  function bindTicket(t) {
    $('#tk-print').addEventListener('click', function () { window.print(); });

    var demo = $('#demo');
    demo.addEventListener('click', function (e) {
      var b = e.target.closest('[data-demo]');
      if (!b) return;
      var act = b.getAttribute('data-demo');
      if (act === 'next') setStage(t.id, STAGES[Math.min(stageIndex(t.status) + 1, STAGES.length - 1)].id);
      if (act === 'reset') setStage(t.id, 'received', true);
      if (act === 'delete') {
        if (!window.confirm('Delete ticket ' + t.id + ' from this browser?')) return;
        S.removeTicket(t.id);
        S.toast('Ticket removed from this browser', 'info');
        history.replaceState(null, '', '/track');
        boot();
      }
    });
    $('#demo-stage').addEventListener('change', function (e) { setStage(t.id, e.target.value); });
  }

  function setStage(id, stageId, reset) {
    var t = S.getTicket(id);
    if (!t) return;
    var now = new Date().toISOString();
    var idx = stageIndex(stageId);
    var hist = reset ? [] : (Array.isArray(t.history) ? t.history.slice() : []);
    /* Fill any skipped stages so every passed stage has a timestamp. */
    for (var i = 0; i <= idx; i++) {
      var sid = STAGES[i].id;
      var exists = hist.some(function (h) { return h && h.id === sid; });
      if (!exists) hist.push({ id: sid, at: now });
    }
    hist = hist.filter(function (h) { return h && stageIndex(h.id) <= idx; });
    var updated = S.updateTicket(id, { status: stageId, history: hist });
    if (updated) {
      renderTicket(updated);
      var d = $('#demo'); if (d) d.open = true;
      renderHistory(updated.id);
      S.toast('Demo stage set to ' + STAGES[idx].label);
    }
  }

  /* ---------------- history list ---------------- */
  function renderHistory(activeId) {
    var list = S.tickets();
    var wrap = $('#history-wrap');
    if (!list.length) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    $('#history').innerHTML = list.map(function (t) {
      var s = STAGES[stageIndex(t.status)] || STAGES[0];
      var on = t.id === activeId;
      return '<a href="/track?ticket=' + encodeURIComponent(t.id) + '" class="card card-hover flex items-center justify-between gap-3 p-4' + (on ? ' !border-[color:var(--accent)]' : '') + '"' + (on ? ' aria-current="true"' : '') + '>' +
        '<div class="min-w-0"><p class="font-mono text-[12.5px] font-semibold">' + esc(t.id) + '</p>' +
        '<p class="truncate text-[12px] text-muted">' + esc([t.brandName, t.model].filter(Boolean).join(' ')) + ' · ' + esc(t.serviceTitle || '') + '</p></div>' +
        '<span class="chip chip-mono shrink-0 !text-[9.5px]">' + esc(s.label) + '</span></a>';
    }).join('');
  }

  /* ---------------- boot ---------------- */
  function boot() {
    var param = normId(new URLSearchParams(location.search).get('ticket'));
    var input = $('#t-id');
    if (param) {
      input.value = param;
      var t = S.getTicket(param);
      if (t) { renderTicket(t); renderHistory(t.id); return; }
      renderNotFound(param);
      renderHistory('');
      return;
    }
    var last = S.lastTicket();
    if (last) { input.value = last.id; renderTicket(last); renderHistory(last.id); return; }
    renderEmpty();
    renderHistory('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('#lookup').addEventListener('submit', function (e) {
      e.preventDefault();
      var id = normId($('#t-id').value);
      var last4 = String($('#t-last4').value || '').replace(/\D/g, '');
      var err = $('#t-err');
      err.classList.add('hidden');
      if (!/^[A-Z0-9]{1,6}-\d{6}-[A-Z0-9]{4}$/.test(id)) {
        err.textContent = 'Enter a ticket ID like MR-261205-K7Q2.';
        err.classList.remove('hidden'); $('#t-id').focus(); return;
      }
      if (last4.length !== 4) {
        err.textContent = 'Enter the last 4 digits of the phone number used for booking.';
        err.classList.remove('hidden'); $('#t-last4').focus(); return;
      }
      var t = S.getTicket(id);
      history.replaceState(null, '', '/track?ticket=' + encodeURIComponent(id));
      if (t && t.phoneLast4 === last4) { renderTicket(t); renderHistory(t.id); }
      else { renderNotFound(id); renderHistory(''); }
      $('#track-root').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    window.addEventListener('resize', function () {
      var t = S.getTicket(normId($('#t-id').value));
      if (t) paintFill(stageIndex(t.status));
    });
    boot();
  });
})();
