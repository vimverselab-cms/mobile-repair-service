/* ============================================================
   CIRCUIT BENCH — shared estimate calculator
   Never returns a "final price": always an indicative range.
   ============================================================ */
(function () {
  'use strict';

  var BRAND_FACTOR = {
    apple: 1.34, samsung: 1.14, google: 1.2, oneplus: 1.08, huawei: 1.04,
    asus: 1.1, dell: 1.0, hp: 0.96, lenovo: 0.95, xiaomi: 0.96,
    realme: 0.94, oppo: 0.95, vivo: 0.95, infinix: 0.86, tecno: 0.84,
    nokia: 0.9, walton: 0.84, symphony: 0.8
  };

  function cfg() { return window.CONFIG || {}; }

  function services() { return Array.isArray(window.SERVICES) ? window.SERVICES : []; }
  function brands() { return Array.isArray(window.BRANDS) ? window.BRANDS : []; }
  function issues() { return Array.isArray(window.ISSUES) ? window.ISSUES : []; }

  function serviceById(id) {
    var list = services();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function brandById(id) {
    var list = brands();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function issueById(id) {
    var list = issues();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* Services that can serve a device, ranked by how many of the chosen
     issues they cover. */
  function servicesFor(device, issueIds) {
    var list = services().filter(function (s) {
      if (device && s.device !== device) return false;
      if (!issueIds.length) return true;
      for (var i = 0; i < issueIds.length; i++) {
        if (s.issues.indexOf(issueIds[i]) !== -1) return true;
      }
      return false;
    });

    return list.sort(function (a, b) {
      var ca = covered(a, issueIds);
      var cb = covered(b, issueIds);
      if (cb !== ca) return cb - ca;
      return b.priceTo - a.priceTo;
    });
  }

  function covered(service, issueIds) {
    var n = 0;
    issueIds.forEach(function (id) {
      if (service.issues.indexOf(id) !== -1) n++;
    });
    return n;
  }

  function brandFactor(brandId) {
    if (!brandId) return 1;
    return BRAND_FACTOR[brandId] || 1;
  }

  /* Model name nudges the range but never drives it: unknown models
     fall back to the plain brand factor. */
  function modelFactor(model) {
    var m = String(model || '').toLowerCase().slice(0, 80);
    if (!m.trim()) return 1;
    if (/\b(pro|max|ultra|fold|flip|book)\b/.test(m)) return 1.28;
    if (/\b(plus|note)\b/.test(m)) return 1.12;
    if (/\b(mini|mini\b|se|lite|go|e\d|a\d)\b/.test(m)) return 0.9;
    return 1;
  }

  function round100(n) {
    return Math.max(100, Math.round(n / 100) * 100);
  }

  /**
   * @param {{device:string, brandId:string, model:string, issues:string[]}} input
   * @returns {null|{low:number, high:number, minutes:number, warrantyDays:number,
   *                  primary:object|null, list:object[], extraCount:number,
   *                  factor:number, note:string}}
   */
  function estimate(input) {
    input = input || {};
    var device = input.device === 'tablet' || input.device === 'laptop' ? input.device : (input.device === 'phone' ? 'phone' : '');

    var issueIds = Array.isArray(input.issues) ? input.issues.filter(function (id) {
      var it = issueById(id);
      return it && (!device || it.applies.indexOf(device) !== -1);
    }) : [];
    issueIds = issueIds.filter(function (id, i) { return issueIds.indexOf(id) === i; });

    if (!device || !issueIds.length) return null;

    var list = servicesFor(device, issueIds);
    if (!list.length) return null;

    var primary = list[0];
    var matched = list.filter(function (s) { return covered(s, issueIds) > 0; });
    var extraCount = Math.max(0, issueIds.length - covered(primary, issueIds));

    var bf = brandFactor(input.brandId);
    var mf = modelFactor(input.model);
    var factor = bf * mf;

    /* Primary range from the matched service, extra issues add 32% each
       because several fixes usually share one teardown. */
    var extra = 1 + Math.min(extraCount, 3) * 0.32;

    var low = primary.priceFrom * factor * extra;
    var high = primary.priceTo * factor * extra;

    /* Multi-issue jobs that span different services (e.g. screen + port)
       start slightly higher than the biggest single service. */
    if (matched.length > 1) {
      var otherTop = matched.slice(1).reduce(function (max, s) {
        return Math.max(max, s.priceFrom * 0.35);
      }, 0);
      low += otherTop * factor;
    }

    low = round100(low);
    high = round100(high);
    if (high < low * 1.18) high = round100(low * 1.18);

    var minutes = primary.minutes;
    if (extraCount) minutes += Math.min(extraCount, 3) * 45;

    var warrantyDays = primary.warrantyDays;

    var note = 'Indicative range for a ' + device + ' with ' +
      issueIds.map(function (id) { return issueById(id).label.toLowerCase(); }).join(', ') +
      '. Final price after diagnosis.';

    return {
      low: low,
      high: high,
      minutes: minutes,
      warrantyDays: warrantyDays,
      primary: primary,
      list: list,
      extraCount: extraCount,
      factor: Math.round(factor * 100) / 100,
      note: note
    };
  }

  /* Pick the service a booking should start from. */
  function route(device, issueIds) {
    var est = estimate({ device: device, issues: issueIds, brandId: '', model: '' });
    return est && est.primary ? est.primary.id : '';
  }

  /* Bangladeshi grouping: 12,500 · 1,25,000 · 12,50,000 */
  function group(number) {
    var n = Math.round(Number(number));
    if (!isFinite(n)) return '0';
    var neg = n < 0;
    var s = String(Math.abs(n));
    var out;
    if (s.length <= 3) {
      out = s;
    } else {
      var last3 = s.slice(-3);
      var rest = s.slice(0, -3);
      rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      out = rest + ',' + last3;
    }
    return (neg ? '-' : '') + out;
  }

  function money(n) {
    if (n === null || n === undefined || n === '' || isNaN(n)) return '';
    return (cfg().currency || '৳') + group(n);
  }

  function moneyRange(low, high) {
    return money(low) + '–' + money(high);
  }

  function duration(minutes) {
    minutes = Math.max(0, Number(minutes) || 0);
    if (minutes < 60) return minutes + ' min';
    if (minutes < 480) {
      var h = Math.round((minutes / 60) * 10) / 10;
      return (h % 1 === 0 ? h.toFixed(0) : h) + ' hr';
    }
    var d = Math.round(minutes / 1440);
    return d + (d === 1 ? ' day' : ' days');
  }

  window.Quote = {
    estimate: estimate,
    route: route,
    servicesFor: servicesFor,
    serviceById: serviceById,
    brandById: brandById,
    issueById: issueById,
    money: money,
    moneyRange: moneyRange,
    duration: duration,
    group: group
  };
})();
