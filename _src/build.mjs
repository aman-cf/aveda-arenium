// DKG Landcorp site builder: no dependencies. Run:  node _src/build.mjs
// Reads page sources from _src/pages, fills in the shared pieces (head, menu, drawer, footer)
// and writes the finished pages to the site root. Also writes api/_chrome.js so the
// server-rendered blog pages use exactly the same header and footer.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = dirname(fileURLToPath(import.meta.url));
const ROOT = join(SRC, '..');
const SITE = 'https://dkglandcorp.com';
// The Journal (blog) is built but switched off for launch. Set to true to bring back its links and home section,
// and restore the /blog rewrites in vercel.json (see docs/LEADS.md).
const JOURNAL = false;
// false: /aveda-arenium shows the coming-soon film (pages/aveda-soon.html); the full project page stays in pages/aveda-arenium.html. Set true to relaunch it.
const PROJECT_LIVE = false;
const V = '20261214a';                                   // bump to refresh cached CSS/JS

const arrow = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 8.5 L8.5 1.5 M3 1.5 H8.5 V7" fill="none" stroke="currentColor"/></svg>';
const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.9-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>';

export const parts = {
  arrow, waIcon,
  head({ title, desc, path = '/', image = '/assets/img/og-dkg.jpg', extra = '' }) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#161211">
<link rel="icon" href="/assets/img/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600&family=Instrument+Serif:ital@0;1&display=swap">
<link rel="stylesheet" href="/assets/site.css?v=${V}">
<script src="/assets/config.js?v=${V}"></script>
${extra}
</head>`;
  },
  nav(current = '', brand = 'dkg') {
    const cur = (k) => (k === current ? ' aria-current="page"' : '');
    const wm = brand === 'aveda'
      ? `<a class="gnav-wm" href="/" aria-label="Aveda Arenium by DKG Landcorp, go to the DKG Landcorp home page">Aveda Arenium<small>by DKG Landcorp</small></a>`
      : `<a class="gnav-wm" href="/" aria-label="DKG Landcorp, home">DKG Landcorp</a>`;
    return `<header class="gnav${brand === 'aveda' ? ' pre' : ''}" id="nav">
  <ul class="gnav-links">
    <li><a href="/"${cur('home')}>Home</a></li>
    <li><a class="gbtn" href="/aveda-arenium"${cur('aveda')}>Aveda Arenium<span class="sub">· ${PROJECT_LIVE ? 'Project' : 'Coming soon'}</span></a></li>
    <li><a href="/connect"${cur('connect')}>Work with us</a></li>
${JOURNAL ? `    <li><a href="/blog"${cur('blog')}>Journal</a></li>
` : ''}  </ul>
  ${wm}
  <div class="gnav-end">
    <button class="gsearch" type="button" data-search aria-label="Search the site"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg><span class="hide-m">Search</span></button>
    <a class="u hide-m" href="/contact"${cur('contact')}>Visit us</a>
    <button class="enq hide-m" type="button" data-enquire="general"><span class="dot"></span>Enquire</button>
    <button class="gnav-menu" type="button" data-menu aria-expanded="false" aria-controls="gmenu"><i></i>Menu</button>
  </div>
</header>`;
  },
  chrome(current = '') {
    const cur = (k) => (k === current ? ' aria-current="page"' : '');
    return `<div class="gmenu" id="gmenu" aria-hidden="true" role="dialog" aria-label="Site menu">
  <div class="gmenu-top"><a class="gnav-wm" href="/">DKG Landcorp</a><button type="button" data-menu-close>Close</button></div>
  <nav aria-label="Main">
    <a href="/"${cur('home')}><small>01</small><em>Home</em></a>
    <a href="/aveda-arenium"${cur('aveda')}><small>02</small><em>Aveda Arenium</em></a>
    <a href="/connect"${cur('connect')}><small>03</small><em>Work with us</em></a>
${JOURNAL ? `    <a href="/blog"${cur('blog')}><small>04</small><em>Journal</em></a>
` : ''}    <a href="/contact"${cur('contact')}><small>${JOURNAL ? '05' : '04'}</small><em>Visit us</em></a>
  </nav>
  <div class="gmenu-foot lbl">
    <span>World Tech 83, IT City Road, Sector 83, Mohali</span>
    <a data-phone href="#"></a><a data-email href="#"></a>
    <button class="tl" type="button" data-enquire="visit" style="color:var(--bone);margin-top:12px">Book a visit<span class="dot"></span></button>
  </div>
</div>

<div class="drawer-bg" id="drawer-bg"></div>
<aside class="drawer" id="drawer" aria-hidden="true" aria-labelledby="drawer-title" role="dialog">
  <div class="drawer-top"><span data-d-eyebrow>Enquire</span><button type="button" data-drawer-close>Close</button></div>
  <div class="drawer-body">
    <h2 id="drawer-title" data-d-title>Talk to <em>DKG</em>.</h2>
    <p class="body muted" data-d-sub style="max-width:380px">Leave your number and our team will call you back, usually the same working day.</p>
    <form class="lf" data-type="general">
      <input type="hidden" name="type" value="general"><input type="hidden" name="project" value="">
      <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="f"><label for="d-name">Full name</label><input id="d-name" name="name" autocomplete="name" placeholder="Your full name"></div>
      <div class="f2">
        <div class="f"><label for="d-phone">Mobile number</label><input id="d-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91"></div>
        <div class="f"><label for="d-email">Email (optional)</label><input id="d-email" name="email" type="email" autocomplete="email" placeholder="you@example.com"></div>
      </div>
      <div class="f2" data-d-visit hidden>
        <div class="f"><label for="d-date">Preferred day</label><input id="d-date" name="visit_date" type="date"></div>
        <div class="f"><label for="d-slot">Time</label><select id="d-slot" name="visit_slot"><option>Morning</option><option>Afternoon</option><option>Evening</option></select></div>
      </div>
      <div class="f"><label for="d-int">Interested in</label><select id="d-int" name="interest"><option>Aveda Arenium · 3 + 1</option><option>Aveda Arenium · 4 + 1</option><option>Aveda Arenium · 4 + 2</option><option>Aveda Arenium · 5 + 2</option><option>Future DKG projects</option><option>Something else</option></select></div>
      <label class="consent"><input type="checkbox" name="consent" id="d-ok"><span>I agree to be contacted by DKG Landcorp by phone, email or WhatsApp. See our <a href="/privacy">privacy policy</a>.</span></label>
      <p class="err" role="alert"></p>
      <button class="tl wide" type="submit">Send request${arrow}</button>
    </form>
    <div class="lf-done" hidden><span class="lbl muted">Received</span><h3 data-thx>Thank you.</h3><p class="body muted">A relationship manager will be in touch shortly. Need us sooner?</p><div class="links"><a class="tl" data-phone data-keep href="#">Call now<span class="dot"></span></a><a class="tl" data-whatsapp href="#">WhatsApp${arrow}</a></div></div>
  </div>
</aside>

<nav class="mbar" id="mbar" aria-label="Quick contact"><a data-phone data-keep href="#">Call</a><a data-whatsapp href="#">WhatsApp</a><button class="enq" type="button" data-enquire="visit">Book a visit</button></nav>
<div class="gsrch" id="gsrch" aria-hidden="true" role="dialog" aria-label="Search">
  <div class="gsrch-in">
    <div class="gsrch-bar"><svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg><input id="gsrch-q" type="search" placeholder="Search homes, amenities, careers, location…" autocomplete="off" aria-label="Search the site"><button type="button" data-search-close>Close</button></div>
    <ul class="gsrch-res" id="gsrch-res" role="listbox"></ul>
    <div class="gsrch-hint lbl">Try: 4+1, wellness, airport, channel partner, careers, site visit</div>
  </div>
</div>
<a class="wa" id="wa" data-whatsapp href="#">${waIcon}<span>Chat on WhatsApp</span></a>`;
  },
  footer() {
    return `<footer class="gfoot" id="foot" data-tone="dark">
  <svg class="gfoot-swoosh" viewBox="0 0 900 520" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="gsw" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c9a46e" stop-opacity="0"/><stop offset=".55" stop-color="#e6c493" stop-opacity=".55"/><stop offset="1" stop-color="#f3dcb2" stop-opacity=".9"/></linearGradient></defs>
    ${Array.from({ length: 34 }, (_, k) => `<path d="M${-40 + k * 3} 520 C ${330 + k * 4} ${470 - k * 3}, ${640 + k * 2} ${300 - k * 4}, ${900} ${40 + k * 5}" fill="none" stroke="url(#gsw)" stroke-width="${k % 7 ? .6 : 1.2}" opacity="${(.25 + (k / 34) * .6).toFixed(2)}"/>`).join('')}
  </svg>
  <div class="gfoot-news">
    <div class="gfoot-news-t">
      <span class="gfoot-kick">Stay updated</span>
      <h2>Insights. Milestones. <em>What's Next.</em></h2>
      <p>Subscribe for curated updates on our developments, company news and the evolving real estate landscape across the Tricity.</p>
    </div>
    <form class="lf gfoot-form" data-type="newsletter" data-need="email">
      <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="gfoot-form-row"><label class="sr" for="nl-email">Email</label><input id="nl-email" name="email" type="email" autocomplete="email" placeholder="Enter your email address"><button type="submit">Subscribe <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M2 10 10 2M4 2h6v6"/></svg></button></div>
      <p class="err" role="alert"></p>
    </form>
    <div class="lf-done" hidden><h3 data-thx>Thank you.</h3><p>You're subscribed. We'll write when there's something worth sharing.</p></div>
  </div>
  <div class="gfoot-main">
    <div class="gfoot-brand">
      <img src="/img/dkg-logo-white.png" alt="DKG Landcorp" width="437" height="256">
      <span class="gfoot-kick">Developing with purpose</span>
    </div>
    <nav class="gfoot-col" aria-label="Explore"><span class="gfoot-kick">Explore</span><a href="/">Home</a><a href="/#legacy">About Us</a><a href="/#promise">Our Approach</a><a href="/aveda-arenium">Our Developments</a><a href="/#vision">Vision &amp; Mission</a>${JOURNAL ? '<a href="/blog">News &amp; Media</a>' : ''}<a href="/contact">Contact Us</a></nav>
    <nav class="gfoot-col" aria-label="Work with us"><span class="gfoot-kick">Work with us</span><a href="/connect#careers">Careers</a><a href="/connect#partners">Channel Partners</a><a href="/connect#land">Land Owners &amp; JV</a><a href="/connect#vendors">Vendors &amp; Investors</a></nav>
    <div class="gfoot-col gfoot-office"><span class="gfoot-kick">Corporate office</span>
      <p><svg viewBox="0 0 24 24" fill="currentColor" class="pin"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg><span>World Tech 83, Ground Floor,<br>Plot I-9, IT City Road, Sector 83,<br>Mohali, Punjab 140306</span></p>
      <a data-phone href="#"></a><a data-email href="#"></a>
      <div class="gfoot-social" data-hide-empty><a data-social="linkedin" href="#" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 9h-3v11h3V9Zm.3-3.4a1.8 1.8 0 1 0-3.6 0 1.8 1.8 0 0 0 3.6 0ZM20.5 13.4c0-3-1.6-4.6-3.9-4.6-1.8 0-2.6 1-3 1.7V9h-3v11h3v-5.9c0-1.6.6-2.6 2-2.6 1.3 0 1.9.9 1.9 2.6V20h3v-6.6Z"/></svg></a><a data-social="instagram" href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor"/></svg></a><a data-social="youtube" href="#" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z"/></svg></a><a data-social="facebook" href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z"/></svg></a></div>
    </div>
  </div>
  <div class="gfoot-bot"><span>© 2026 DKG Landcorp. All Rights Reserved.</span><nav><a href="/privacy">Privacy Policy</a><span data-rera="aveda">RERA <span data-rera-no></span></span></nav></div>
</footer>`;
  },
  scripts(extra = '') {
    return `<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.min.js"></script>
<script src="/assets/site.js?v=${V}"></script>
${extra}`;
  }
};

// ---- page assembly: markers in _src/pages/*.html ----
// <!--@head {"title":"…","desc":"…","path":"/"}-->  <!--@nav home-->  <!--@nav aveda aveda-->  <!--@chrome home-->  <!--@footer-->  <!--@scripts-->
function fill(src) {
  return src
    .replace(/<!--@journal-->[\s\S]*?<!--@\/journal-->\n*/g, (m) => (JOURNAL ? m.replace(/<!--@\/?journal-->\n?/g, '') : ''))
    .replace(/<!--@head (\{.*?\})-->/s, (_, j) => parts.head(JSON.parse(j)))
    .replace(/<!--@nav ?(\w*) ?(\w*)-->/, (_, c, b) => parts.nav(c, b || 'dkg'))
    .replace(/<!--@chrome ?(\w*)-->/, (_, c) => parts.chrome(c))
    .replace(/<!--@footer-->/, parts.footer())
    .replace(/<!--@scripts-->/, parts.scripts())
    .replace(/\{\{arrow\}\}/g, arrow);
}
const OUT = { 'home.html': 'index.html', [PROJECT_LIVE ? 'aveda-arenium.html' : 'aveda-soon.html']: 'aveda-arenium/index.html', 'connect.html': 'connect/index.html', 'contact.html': 'contact/index.html', 'privacy.html': 'privacy/index.html', '404.html': '404.html' };
for (const f of readdirSync(join(SRC, 'pages'))) {
  if (!OUT[f]) continue;
  const html = fill(readFileSync(join(SRC, 'pages', f), 'utf8'));
  const dest = join(ROOT, OUT[f]); mkdirSync(dirname(dest), { recursive: true }); writeFileSync(dest, html);
  console.log('built', OUT[f], (html.length / 1024).toFixed(1) + ' KB');
}
// chrome for server-rendered blog pages
const chrome = `// Generated by _src/build.mjs: do not edit by hand.\nmodule.exports = ${JSON.stringify({ head: null, navBlog: parts.nav('blog'), chromeBlog: parts.chrome('blog'), footer: parts.footer(), scripts: parts.scripts(), arrow })};\nmodule.exports.head = ${parts.head.toString().replace(/^head/, 'function')};\nmodule.exports.SITE = ${JSON.stringify(SITE)}; module.exports.V = ${JSON.stringify(V)};\n`;
writeFileSync(join(ROOT, 'api', '_chrome.js'), chrome.replace(/\$\{SITE\}/g, '${module.exports.SITE}').replace(/\$\{V\}/g, '${module.exports.V}'));
console.log('built api/_chrome.js');
