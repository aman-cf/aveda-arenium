/* DKG Landcorp: shared behaviour for every page:
   navigation and menu, the enquiry drawer, lead forms (with source tracking), contact buttons,
   smooth scrolling and light reveal animations. Page-specific motion lives in each page. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var C = window.DKG_CONFIG || {}, body = document.body;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ownScroll = body.hasAttribute('data-own-scroll');           // the Aveda page runs its own scroll engine
  function store(k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(k, s) { try { return JSON.parse((s ? sessionStorage : localStorage).getItem(k) || 'null'); } catch (e) { return null; } }

  /* ---------- where the visitor came from (first and latest touch) ---------- */
  (function () {
    var q = new URLSearchParams(location.search), t = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (k) { if (q.get(k)) t[k] = q.get(k); });
    var ref = document.referrer && document.referrer.indexOf(location.host) < 0 ? document.referrer : '';
    if (Object.keys(t).length || ref) { t.referrer = ref; t.landing = location.pathname; t.at = new Date().toISOString(); store('dkg_last', t, true); if (!load('dkg_first')) store('dkg_first', t); }
    if (!load('dkg_first')) store('dkg_first', { referrer: '', landing: location.pathname, at: new Date().toISOString(), direct: true });
  })();

  /* ---------- contact details from config ---------- */
  var waMsg = body.getAttribute('data-wa-msg') || 'Hello DKG Landcorp, I would like to know more.';
  function waLink(msg) { return C.whatsapp ? 'https://wa.me/' + C.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg || waMsg) : ''; }
  $$('[data-phone]').forEach(function (el) { if (!C.phone) { el.hidden = true; return; } if (el.tagName === 'A') el.href = 'tel:' + C.phone.replace(/[^\d+]/g, ''); if (!el.hasAttribute('data-keep')) el.textContent = C.phone; });
  $$('[data-email]').forEach(function (el) { if (!C.email) { el.hidden = true; return; } if (el.tagName === 'A') el.href = 'mailto:' + C.email; if (!el.hasAttribute('data-keep')) el.textContent = C.email; });
  $$('[data-whatsapp]').forEach(function (el) { if (!C.whatsapp) { el.hidden = true; return; } el.href = waLink(el.getAttribute('data-wa-msg')); el.target = '_blank'; el.rel = 'noopener'; });
  $$('[data-hours]').forEach(function (el) { if (!C.hours) el.hidden = true; else el.textContent = C.hours; });
  $$('[data-social]').forEach(function (el) { var u = (C.social || {})[el.getAttribute('data-social')]; if (!u) el.hidden = true; else { el.href = u; el.target = '_blank'; el.rel = 'noopener'; } });
  $$('[data-rera]').forEach(function (el) { var v = (C.rera || {})[el.getAttribute('data-rera')]; if (!v) el.hidden = true; else { var t = el.querySelector('[data-rera-no]'); (t || el).textContent = t ? v : 'RERA ' + v; } });
  $$('[data-hide-empty]').forEach(function (el) { var k = $$('[data-phone],[data-email],[data-whatsapp],[data-hours],[data-social],[data-rera]', el); if (k.length && !k.some(function (x) { return !x.hidden; })) el.hidden = true; });

  /* ---------- menu ---------- */
  var menu = $('#gmenu'), menuBtn = $$('[data-menu]');
  function setMenu(open) {
    if (!menu) return; menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', String(!open));
    menuBtn.forEach(function (b) { b.setAttribute('aria-expanded', String(open)); });
    body.classList.toggle('locked', open); if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    if (open) { var a = menu.querySelector('nav a'); a && a.focus(); }
  }
  menuBtn.forEach(function (b) { b.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); }); });
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  if (menu) $$('nav a', menu).forEach(function (a, i) { a.style.transitionDelay = (.15 + i * .05) + 's'; });

  /* ---------- enquiry drawer ---------- */
  var drawer = $('#drawer'), dbg = $('#drawer-bg'), lastFocus = null;
  var OFFERS = {
    general: ['Get in touch', 'Talk to <em>DKG</em>.', 'Leave your number and our team will call you back, usually the same working day.', 'general'],
    brochure: ['Brochure', 'Get the Aveda Arenium <em>brochure</em>.', 'We will send the brochure to your WhatsApp or email, and a relationship manager will be in touch.', 'brochure'],
    pricelist: ['Price list', 'Request the <em>price list</em>.', 'Current prices and payment plans for each residence type, shared directly with you.', 'price-list'],
    floorplans: ['Floor plans', 'Get the <em>floor plans</em>.', 'Detailed plans for every typology, from 3,080 to 7,000 sq ft.', 'floor-plans'],
    visit: ['Site visit', 'Book a <em>site visit</em>.', 'Choose a day that suits you. We will confirm the time on a call.', 'site-visit'],
    callback: ['Call back', 'Request a <em>call back</em>.', 'Tell us when to call. A relationship manager will ring at that time.', 'callback'],
    future: ['Register interest', 'Be first to hear about our <em>next</em> launch.', 'Register now for early access to future DKG projects, before public launch.', 'future-launch']
  };
  function openDrawer(kind, extra) {
    if (!drawer) return; var o = OFFERS[kind] || OFFERS.general, f = $('form', drawer);
    $('[data-d-eyebrow]', drawer).textContent = o[0]; $('[data-d-title]', drawer).innerHTML = o[1]; $('[data-d-sub]', drawer).textContent = o[2];
    f.elements.type.value = o[3]; f.elements.project.value = (extra && extra.project) || body.getAttribute('data-project') || '';
    $('[data-d-visit]', drawer).hidden = kind !== 'visit';
    f.hidden = false; var done = $('.lf-done', drawer); if (done) done.hidden = true;
    lastFocus = document.activeElement; drawer.classList.add('open'); dbg.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    body.classList.add('locked'); if (window.__lenis) window.__lenis.stop();
    setTimeout(function () { var i = f.querySelector('input:not([type=hidden]):not(.hp input)'); i && i.focus(); }, 350);
    push('enquiry_open', { offer: o[3] });
  }
  function closeDrawer() { if (!drawer) return; drawer.classList.remove('open'); dbg.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); body.classList.remove('locked'); if (window.__lenis) window.__lenis.start(); lastFocus && lastFocus.focus && lastFocus.focus(); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-enquire]'); if (!t) return; e.preventDefault(); setMenu(false); openDrawer(t.getAttribute('data-enquire') || 'general', { project: t.getAttribute('data-project') });
  });
  if (dbg) dbg.addEventListener('click', closeDrawer);
  $$('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', closeDrawer); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrawer(); setMenu(false); } });
  var vd = $('[name="visit_date"]'); if (vd) { var d = new Date(); d.setDate(d.getDate() + 1); vd.min = d.toISOString().slice(0, 10); }

  /* ---------- lead forms ---------- */
  function push(ev, data) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: ev }, data || {})); if (window.fbq && ev === 'lead_submit') window.fbq('track', 'Lead', data); if (window.gtag && ev === 'lead_submit') window.gtag('event', 'generate_lead', data); } catch (e) {} }
  function validate(f) {
    var need = (f.getAttribute('data-need') || 'name,phone').split(','), el, v;
    for (var i = 0; i < need.length; i++) {
      el = f.elements[need[i]]; if (!el) continue; v = (el.value || '').trim();
      if (need[i] === 'phone' && v.replace(/\D/g, '').length < 10) return [el, 'Enter a mobile number with at least 10 digits.'];
      if (need[i] === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return [el, 'Enter a valid email address.'];
      if (!v) return [el, 'Please fill in ' + ((el.closest('.f') && el.closest('.f').querySelector('label') || {}).textContent || need[i]).toLowerCase() + '.'];
    }
    var em = f.elements.email; if (em && em.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) return [em, 'Enter a valid email address.'];
    var ok = f.querySelector('[name="consent"]'); if (ok && !ok.checked) return [ok, 'Tick the box so we can contact you.'];
    return null;
  }
  function payload(f) {
    var d = {}; Array.prototype.forEach.call(f.elements, function (el) {
      if (!el.name || el.type === 'submit' || el.name === 'website') return;
      if (el.type === 'checkbox') d[el.name] = el.checked; else if (el.value.trim()) d[el.name] = el.value.trim();
    });
    d.type = d.type || f.getAttribute('data-type') || 'general';
    d.page = location.pathname; d.page_title = document.title; d.first_touch = load('dkg_first'); d.last_touch = load('dkg_last', true);
    d.submitted_at = new Date().toISOString(); d.tz = (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone;
    return d;
  }
  $$('form.lf').forEach(function (f) {
    f.setAttribute('novalidate', '');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var errEl = f.querySelector('.err'), hp = f.elements.website, btn = f.querySelector('[type=submit]');
      if (hp && hp.value) return;                                                          // bots fill the hidden field
      var bad = validate(f); if (bad) { if (errEl) errEl.textContent = bad[1]; bad[0].focus(); return; }
      if (errEl) errEl.textContent = ''; if (btn) btn.disabled = true;
      var data = payload(f);
      sendLead(data)
        .then(function () {
          push('lead_submit', { form_type: data.type, project: data.project || '' });
          var done = f.parentNode.querySelector('.lf-done'), first = (data.name || '').split(' ')[0];
          if (done) { var t = done.querySelector('[data-thx]'); if (t && first) t.textContent = 'Thank you, ' + first + '.'; f.hidden = true; done.hidden = false; }
          else { f.innerHTML = '<p class="ttl">Thank you' + (first ? ', ' + first.replace(/[<>&]/g, '') : '') + '.</p><p class="note">We have your details and will be in touch shortly.</p>'; }
          if (btn) btn.disabled = false;
        })
        .catch(function () {
          if (btn) btn.disabled = false;
          var alt = []; if (C.phone) alt.push('call ' + C.phone); if (C.whatsapp) alt.push('WhatsApp us');
          if (errEl) errEl.textContent = 'We could not send this right now. Please try again' + (alt.length ? ', or ' + alt.join(' or ') : '') + '.';
        });
    });
  });


  /* Where leads go. On Vercel: the site's own /api/lead function. On a static host (GitHub Pages)
     there is no server, so leads go straight to the Google Sheet web app set in config.js. */
  var LEAD_URL = C.leadsEndpoint || (window.DKG_STATIC ? '' : '/api/lead');
  function sendLead(data) {
    if (LEAD_URL) return fetch(LEAD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.ok === false) throw new Error(j.error || 'Failed'); return j; }); });
    data.received_at = new Date().toISOString();
    if (C.sheetWebhook) return fetch(C.sheetWebhook, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
    if (window.console) console.warn('DKG: no lead destination set in assets/config.js (sheetWebhook); this enquiry was not stored.', data);
    return Promise.resolve();
  }


  /* ---------- site search ----------
     A small built-in index of every page and section; works on Vercel and on GitHub Pages
     (paths are resolved from where this script was loaded). */
  var ROOT = (function () { var sc = $('script[src*="assets/site.js"]'); return sc ? sc.src.split('assets/site.js')[0] : location.origin + '/'; })();
  var IDX = [
    ['Home', 'DKG Landcorp home: developing with purpose, premium homes in the Tricity', '', 'home dkg landcorp dmr builders'],
    ['Our legacy', '25+ years of DMR Builders: highways, bridges, flyovers and public buildings', '#legacy', 'legacy history founders darshan garg rajinder singh brar 2001 dmr'],
    ['Built works', 'Selected highway, bridge and public building projects by the group', '#works', 'projects infrastructure nhai nh-07 nh-503 nangal bathinda meghalaya hoshiarpur judicial bridge highway'],
    ['How we work', 'Built for those who aspire: ambition, customer centricity, excellence, relationships', '#promise', 'how we work values ambition customer excellence relationships process quality'],
    ['DKG in the News', 'Press coverage: Mint on the 6-acre Mohali acquisition, Hindustan Times on the Bhoomi Poojan', '#news', 'news press media mint livemint hindustan times bhoomi poojan acquisition 6 acre coverage'],
    ['Our North Star', 'Vision and mission of DKG Landcorp', '#vision', 'vision mission values'],
    ['Our work ethos', 'Hands-on approach, meticulous planning, uncompromising quality, responsible development', '#ethos', 'ethos values principles'],
    ['Leadership', 'Sanket Garg, Anil Garg and Sumit Garg', '#leadership', 'leadership team directors managing director sanket anil sumit garg people'],
    ['On the horizon', 'Register for early access to future DKG launches', '#horizon', 'future launches upcoming new projects register early access'],
    ['Aveda Arenium', 'Six towers on 12.28 acres at PR-7, GMADA Aerocity, Mohali', 'aveda-arenium', 'aveda arenium project flagship towers luxury apartments mohali aerocity pr-7'],
    ['Ground-floor plan', 'Retail podium and four private residential lobbies', 'aveda-arenium#plan', 'plan podium retail lobbies shops ground floor'],
    ['Arrival and hospitality', 'Drop-off, lobbies and the clubhouse arrival', 'aveda-arenium#amenities', 'amenities clubhouse arrival lobby concierge'],
    ['Landscape', 'Gardens and outdoor spaces at Aveda Arenium', 'aveda-arenium#garden', 'garden landscape green outdoor park'],
    ['Wellness', 'Pool and sun deck, steam and sauna, jacuzzi, gym, yoga studio, recovery rooms', 'aveda-arenium#wellness', 'wellness pool sauna steam jacuzzi gym fitness yoga recovery spa'],
    ['Recreation', 'Courts and play spaces', 'aveda-arenium#play', 'recreation sports courts kids play'],
    ['Residences', '3+1, 4+1, 4+2 and 5+2 homes from about 3,080 to 7,000 sq ft', 'aveda-arenium#residences', 'residences homes apartments floor plans typologies 3+1 4+1 4+2 5+2 3bhk 4bhk 5bhk sq ft size price'],
    ['Location', 'PR-7 Airport Road, GMADA Aerocity, minutes from Chandigarh International Airport', 'aveda-arenium#location', 'location map airport pr-7 aerocity mohali chandigarh distance'],
    ['Why now', 'Roads, jobs and services arriving along the airport corridor', 'aveda-arenium#corridor', 'corridor growth investment infrastructure it city'],
    ['Book a site visit', 'See Aveda Arenium with a relationship manager', 'aveda-arenium#enquire', 'site visit book appointment enquire enquiry price list brochure callback'],
    ['Work with us', 'Careers, channel partners, land owners, vendors and investors', 'connect', 'work with us connect join partner'],
    ['Careers', 'Apply for a role at DKG Landcorp', 'connect#careers', 'careers jobs hiring apply employee vacancy cv resume'],
    ['Channel partners', 'Register as a DKG channel partner', 'connect#partners', 'channel partner broker agent rera brokerage sell'],
    ['Land owners and JV', 'Joint development, revenue share or outright purchase', 'connect#land', 'land owner joint venture jv development collaboration'],
    ['Vendors', 'Supply materials and services to DKG projects', 'connect#vendors', 'vendor supplier contractor materials services'],
    ['Investors', 'Investment enquiries', 'connect#investors', 'investor investment funding'],
    ['Visit us', 'Corporate office at World Tech 83, Sector 83, Mohali, with map and contact form', 'contact', 'contact visit us office address map phone email directions'],
    ['Privacy policy', 'How DKG Landcorp handles your details', 'privacy', 'privacy policy data']
  ];
  // while Aveda Arenium is in coming-soon mode, hide its section links and describe it as coming soon
  var PROJECT_LIVE = false;
  if (!PROJECT_LIVE) IDX = IDX.filter(function (r) { return r[2].indexOf('aveda-arenium#') !== 0; }).map(function (r) { return r[2] === 'aveda-arenium' ? ['Aveda Arenium · Coming soon', 'Coming soon on PR-7, GMADA Aerocity, minutes from Chandigarh International Airport', 'aveda-arenium', r[3] + ' coming soon launch site visit airport'] : r; });
  var srch = $('#gsrch'), sq = $('#gsrch-q'), sres = $('#gsrch-res'), sBtns = $$('[data-search]');
  function srchOpen(o) {
    if (!srch) return; srch.classList.toggle('open', o); srch.setAttribute('aria-hidden', o ? 'false' : 'true');
    body.classList.toggle('locked', o); if (window.__lenis) o ? window.__lenis.stop() : window.__lenis.start();
    if (o) { sq.value = ''; srchRun(); setTimeout(function () { sq.focus(); }, 60); }
  }
  function linkFor(t) {
    var here = location.href.split('#')[0].replace(/index\.html$/, ''), onHome = here === ROOT;
    if (!t) return ROOT;
    if (t.charAt(0) === '#') return onHome ? t : ROOT + t;
    var m = t.split('#'), slash = window.DKG_STATIC ? '/' : '';
    return ROOT + m[0] + slash + (m[1] ? '#' + m[1] : '');
  }
  function srchRun() {
    var q = (sq.value || '').toLowerCase().trim(), words = q.split(/\s+/).filter(Boolean);
    var hits = IDX.map(function (e) {
      var hay = (e[0] + ' ' + e[1] + ' ' + e[3]).toLowerCase(), sc = 0;
      if (!words.length) return [e, 1];
      for (var i = 0; i < words.length; i++) { var w = words[i]; if (hay.indexOf(w) < 0) return [e, 0]; sc += e[0].toLowerCase().indexOf(w) >= 0 ? 3 : 1; }
      return [e, sc];
    }).filter(function (h) { return h[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
    if (!words.length) hits = hits.slice(0, 8);
    var esc = function (t) { return t.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    sres.innerHTML = hits.length ? hits.map(function (h) {
      var e = h[0], href = linkFor(e[2]);
      return '<li><a href="' + href + '"><b>' + esc(e[0]) + '</b><span>' + esc(e[1]) + '</span></a></li>';
    }).join('') : '<li class="none">No results. Try “residences”, “wellness” or “careers”.</li>';
  }
  sBtns.forEach(function (b) { b.addEventListener('click', function () { srchOpen(true); }); });
  if (srch) {
    sq.addEventListener('input', srchRun);
    $$('[data-search-close]', srch).forEach(function (b) { b.addEventListener('click', function () { srchOpen(false); }); });
    srch.addEventListener('click', function (e) { if (e.target === srch) srchOpen(false); var a = e.target.closest && e.target.closest('a'); if (a) srchOpen(false); });
    sq.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $('a', sres); if (a) { a.click(); location.href = a.href; } } });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && srch.classList.contains('open')) srchOpen(false); if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !srch.classList.contains('open') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); srchOpen(true); } });
  }

  /* ---------- action bar + WhatsApp button ---------- */
  var mbar = $('#mbar'), wa = $('#wa');
  if (mbar && !$$('a:not([hidden]), button', mbar).length) mbar.remove();
  if (mbar) body.classList.add('has-mbar');
  if (wa && !C.whatsapp) wa.remove();
  function bars() { var y = window.scrollY || 0, show = y > window.innerHeight * .6; if (mbar) mbar.classList.toggle('show', show); if (wa) wa.classList.toggle('show', show); }
  addEventListener('scroll', bars, { passive: true }); bars();

  /* ---------- light reveals for DKG pages ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    $$('.up').forEach(function (el) { io.observe(el); });
  } else $$('.up').forEach(function (el) { el.classList.add('in'); });

  /* ---------- nav tone (all pages) ---------- */
  var navbgs = $$('[data-nav-bg]'), lastBg = null;
  var nav = $('#nav'), darks = $$('[data-tone="dark"]'), clears = $$('[data-nav-clear]'), film = ownScroll ? $('.film') : null, lastK = '';
  function tone() {
    if (!nav) return; var y = 30, dark = false, sy = window.scrollY || 0;
    for (var i = 0; i < darks.length; i++) { var r = darks[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y) { dark = true; break; } }
    // on the Aveda page the nav stays clear over the film, and turns solid once the story sections begin
    var clear = false; for (var j = 0; j < clears.length; j++) { var rc = clears[j].getBoundingClientRect(); if (rc.top <= y && rc.bottom > 60) { clear = true; break; } }
    var solid = film ? film.getBoundingClientRect().bottom <= 60 : (sy > 40 && !clear), k = (dark ? 'd' : 'l') + (solid ? 's' : '');
    var bg = ''; for (var b2 = 0; b2 < navbgs.length; b2++) { var rb = navbgs[b2].getBoundingClientRect(); if (rb.top <= y && rb.bottom > y) { bg = navbgs[b2].getAttribute('data-nav-bg'); break; } }
    if (bg !== lastBg) { lastBg = bg; if (bg) nav.style.setProperty('--navbg', bg); else nav.style.removeProperty('--navbg'); }
    if (k !== lastK) { lastK = k; nav.classList.toggle('dark', dark && solid || dark && !film); nav.classList.toggle('solid', solid); }
  }
  addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();

  /* ---------- smooth scroll (DKG pages; Aveda runs its own) ---------- */
  if (!ownScroll) {
    var lenis = null;
    if (!reduce && window.Lenis) { lenis = new Lenis({ lerp: .09, smoothWheel: true, wheelMultiplier: .9 }); window.__lenis = lenis; (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now()); }
    $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var id = a.getAttribute('href'); if (id.length < 2) return; var el = $(id); if (!el) return; e.preventDefault(); var y = el.getBoundingClientRect().top + window.scrollY - 64; if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', id); }); });
  }

  window.DKG = { openDrawer: openDrawer, closeDrawer: closeDrawer, waLink: waLink };
})();
