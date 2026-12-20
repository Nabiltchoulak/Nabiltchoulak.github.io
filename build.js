// Builds the static pages from src/content.js.
//   node build.js                          writes index.html, fr/index.html, ar/index.html, sitemap.xml, robots.txt
//   node build.js --preview FILE [--draft]  also writes a single-file preview with all three languages
const fs = require('fs');
const path = require('path');
const C = require('./src/content.js');
const ART = require('./src/art.js');

// Change this once the custom domain is live, e.g. "https://nabiltchoulak.com"
const SITE = 'https://nabiltchoulak.github.io';

const langs = [
  { l: 'en', dir: 'ltr', url: '/', label: 'EN' },
  { l: 'fr', dir: 'ltr', url: '/fr/', label: 'FR' },
  { l: 'ar', dir: 'rtl', url: '/ar/', label: 'عربي' },
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const ascii = s => /^[\x00-\x7F]*$/.test(s);

// French typography: a narrow no-break space before : ; ! ? % » and after «
const frTypo = s => s.replace(/ ([:;!?%»])/g, '\u202f$1').replace(/« /g, '«\u202f');
const deep = (o, f) => typeof o === 'string' ? f(o) : Array.isArray(o) ? o.map(x => deep(x, f))
  : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v, f)])) : o;
C.T.fr = deep(C.T.fr, frTypo);
for (const p of C.projects) if (p.fr) p.fr = deep(p.fr, frTypo);
if (C.video) C.video.fr = deep(C.video.fr, frTypo);
for (const g of [C.year, C.career]) for (const ln of g) { ln.fr = frTypo(ln.fr); for (const r of ln.rows) r.fr = frTypo(r.fr); }

// A video link becomes an embedded player: YouTube, Vimeo, or a LinkedIn "Embed this post" link.
function embed(u) {
  let m;
  if (!u) return null;
  if ((m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/))) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}` };
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { src: `https://player.vimeo.com/video/${m[1]}` };
  if ((m = u.match(/linkedin\.com\/embed\/feed\/update\/(urn:li:(?:share|ugcPost|activity):\d+)/))) return { src: `https://www.linkedin.com/embed/feed/update/${m[1]}`, li: true };
  return null;
}

// Small charts under each highlight figure.
const person = '<svg viewBox="0 0 12 14" aria-hidden="true"><circle cx="6" cy="3.6" r="3"/><path d="M.5 14a5.5 5.5 0 0 1 11 0Z"/></svg>';
const VIS = {
  ce: '<span class="badge">CE</span><span class="badge">CE</span>',
  // four weeks, filled to just over three
  weeks: `<span class="wk">${[1, 1, 1, 0.15].map(f => `<s style="--f:${f * 100}%"></s>`).join('')}</span>`,
  // cost per vehicle: what remains, and the 40% saved
  cost: '<span class="cost"><s></s><i></i></span>',
  people: person.repeat(5),
  // a week with three days filled
  days: `<span class="cells">${'<s class="on"></s>'.repeat(3)}${'<s></s>'.repeat(4)}</span>`,
  // one second, stopped before the end
  stop: '<span class="stop"><s></s></span>',
  // one dot per stand-up
  dots: `<span class="dots">${'<s class="on"></s>'.repeat(46)}</span>`,
  // 12 of 14 resolved
  reports: `<span class="dots">${'<s class="on"></s>'.repeat(12)}${'<s></s>'.repeat(2)}</span>`,
};

// Timeline chart: lanes of rows, each a bar at [from, to] or a single moment at [when],
// on a scale from `from` to `to` with one tick label per column.
function gantt(lanes, l, { from, to, ticks, when, label, cls = '' }) {
  const span = to - from, f = x => ((x - from) / span).toFixed(4);
  const row = r => {
    const [a, b] = r.at;
    const mark = b === undefined
      ? `<i class="pt" style="--a:${f(a)}"></i>`
      : `<i class="bar" style="--a:${f(a)};--w:${((b - a) / span).toFixed(4)}"></i>`;
    return `<li><span class="gl">${esc(r[l])}<span class="vh"> (${esc(when(a, b))})</span></span><span class="gt" aria-hidden="true">${mark}</span></li>`;
  };
  return `<div class="gantt ${cls}" role="group" aria-label="${esc(label)}" style="--n:${ticks.length}">
    <div class="gx" aria-hidden="true"><span></span><span class="gt">${ticks.map(x => `<span>${esc(x)}</span>`).join('')}</span></div>
    ${lanes.map(ln => `<div class="glane"><h3>${esc(ln[l])}</h3><ul>${ln.rows.map(row).join('')}</ul></div>`).join('\n    ')}
  </div>`;
}
const span = (a, b, name) => { const s = Math.floor(a), e = b === undefined ? s : Math.ceil(b) - 1; return s === e ? name(s) : `${name(s)}–${name(e)}`; };

// Steps joined by arrows
const flow = f => `<div class="flow"><h3>${esc(f.h)}</h3><ol>${f.steps.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol>${f.note ? `<p class="note">${esc(f.note)}</p>` : ''}</div>`;

// The team's structure
const org = o => `<div class="org"><h3>${esc(o.h)}</h3>
      <div class="otop"><b>${esc(o.top[0])}</b><span>${esc(o.top[1])}</span></div>
      <ul class="oteams">${o.teams.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <ul class="oroles">${o.roles.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="note">${esc(o.note)}</p></div>`;

// How often things happen: one group of dots per week
const rhythm = r => `<div class="rhythm"><h3>${esc(r.h)}</h3><ul>${r.rows.map(([a, b, w]) => `<li><span class="rl"><b>${esc(a)}</b><small>${esc(b)}</small></span><span class="rd" aria-hidden="true">${w.map(n => `<span>${'<i></i>'.repeat(n)}</span>`).join('')}</span></li>`).join('')}</ul><p class="note">${esc(r.note)}</p></div>`;

// A video. A file in the vid/ folder (MP4 or WebM) plays right in the page, in the preview too.
// A YouTube, Vimeo or LinkedIn link shows a poster that becomes the player when clicked on the
// website; the preview cannot load other sites' players, so there it is a plain link.
const isFile = u => /^\/?vid\/[\w.-]+\.(mp4|webm)$/i.test(u);
function media(url, title, caption, t, live) {
  if (!url) return '';
  const cap = caption ? `<figcaption>${esc(caption)}</figcaption>` : '';
  if (isFile(url)) {
    const src = (live ? '/' : '') + url.replace(/^\//, '');
    const poster = src.replace(/\.\w+$/, '.jpg');
    const type = /webm$/i.test(src) ? 'video/webm' : 'video/mp4';
    const hasPoster = fs.existsSync(path.join(__dirname, url.replace(/^\//, '').replace(/\.\w+$/, '.jpg')));
    return `<figure class="video"><video controls playsinline preload="metadata"${hasPoster ? ` poster="${esc(poster)}"` : ''} aria-label="${esc(title)}"><source src="${esc(src)}" type="${type}"><a href="${esc(src)}">${esc(t.watch)}</a></video>${cap}</figure>`;
  }
  const e = embed(url);
  const src = e ? e.src + (e.li ? '' : '?autoplay=1') : '';
  const data = live && e ? ` data-src="${esc(src)}"${e.li ? ' data-li="1"' : ''}` : '';
  return `<figure class="video"><a class="vf" href="${esc(url)}" target="_blank" rel="noopener"${data} aria-label="${esc(t.watch)}: ${esc(title)}"><span class="play" aria-hidden="true"></span><span class="vt"${ascii(title) ? ' dir="ltr"' : ''}>${esc(title)}</span></a>${cap}</figure>`;
}

// live: the pages served on the website. Otherwise the preview, which cannot play
// embedded players, so videos show as links there.
function project(p, l, t, live) {
  const a = p[l];
  let pic = '';
  if (p.image) pic = `<figure class="art ph"><img src="${esc((live ? '/' : '') + p.image.replace(/^\//, ''))}" alt="${esc(a.alt || a.t)}" width="750" height="1000" loading="lazy">${a.cap ? `<figcaption>${esc(a.cap)}</figcaption>` : ''}</figure>`;
  else if (ART[p.art]) pic = `<div class="art"><svg viewBox="0 0 360 180" role="img" aria-label="${esc(a.alt || a.t)}">${ART[p.art]}</svg></div>`;
  const more = [];
  if (p.link) more.push(ext(p.link, t.read));
  return `<article class="proj">
    ${pic}
    <div>
      <h3>${esc(a.t)}</h3>
      ${a.x ? `<p>${esc(a.x)}</p>` : ''}
      ${a.steps ? `<ol class="steps">${a.steps.map(([w, s]) => `<li><span class="w">${esc(w)}</span>${esc(s)}</li>`).join('')}</ol>` : ''}
      ${[].concat(p.video || []).map((v, i) => media(v, a.t, (a.vcap || [])[i] || '', t, live)).join('')}
      ${more.length ? `<p class="more">${more.join('')}</p>` : ''}
    </div>
  </article>`;
}

function body(l, live) {
  const t = C.T[l];
  const href = x => (live ? x.url : '#' + x.l);
  const nav = langs.map(x => `<a href="${href(x)}" lang="${x.l}" hreflang="${x.l}" data-l="${x.l}"${x.l === l ? ' class="on" aria-current="page"' : ''}>${x.label}</a>`).join('');
  const contacts = `<div class="contact-row"><a href="mailto:${esc(C.email)}"><span class="ltr">${esc(C.email)}</span></a>${C.links.map(([n, u]) => ext(u, n)).join('')}</div>`;
  const stage = ([n, d]) => `<li class="st"><i aria-hidden="true"></i><b>${esc(n)}</b><span>${esc(d)}</span></li>`;
  const ps = t.pipe.steps;
  const projects = C.projects.filter(p => p[l] && p[l].t);
  return `<header class="top">
  <a class="me" href="${href(langs.find(x => x.l === l))}">${esc(t.name)}</a>
  <nav class="langs" aria-label="Language">${nav}</nav>
</header>
<main>
  <section class="intro">
    ${C.photo ? `<img class="face" src="${esc((live ? '/' : '') + C.photo.replace(/^\//, ''))}" alt="${esc(t.photoAlt)}" width="480" height="480" fetchpriority="high">` : ''}
    <div>
    <h1>${esc(t.name)}</h1>
    <p class="role">${esc(t.role)}</p>
    ${t.bio.map(x => `<p class="b">${esc(x)}</p>`).join('\n    ')}
    ${t.avail ? `<div class="avail">${esc(t.avail)}</div>` : ''}
    ${contacts}
    </div>
  </section>
  <section>
    <h2>${esc(t.pipe.h)}</h2>
    <ol class="pipe">${stage(ps[0])}<li class="grp"><em>${esc(t.pipe.group)}</em><ol>${ps.slice(1, 5).map(stage).join('')}</ol></li>${stage(ps[5])}</ol>
    <p class="note">${esc(t.pipe.note)}</p>
    ${C.video ? media(C.video.url, C.video[l].t, C.video[l].c, t, live) : ''}
  </section>
  <section>
    <h2>${esc(t.hFigs)}</h2>
    <div class="figs">${t.figs.map(([a, b, v]) => `<div><strong>${esc(a)}</strong><span class="vis" aria-hidden="true">${VIS[v] || ''}</span><span class="cap">${esc(b)}</span></div>`).join('')}</div>
  </section>
  <section>
    <h2>${esc(t.hYear)}</h2>
    ${gantt(C.year, l, { from: 0, to: 12, ticks: t.months, label: t.hYear, cls: 'months', when: (a, b) => span(a, b, i => t.months[i]) })}
  </section>
  <section><blockquote>${esc(t.quote)}<cite>${esc(t.quoteBy)}</cite></blockquote></section>
${projects.length ? `  <section><h2>${esc(t.hProj)}</h2>${projects.map(p => project(p, l, t, live)).join('')}</section>\n` : ''}  <section>
    <h2>${esc(t.hHow)}</h2>
    <div class="how">${flow(t.how.rel)}${flow(t.how.blk)}<div class="duo">${org(t.how.team)}${rhythm(t.how.rhythm)}</div></div>
  </section>
  <section class="xp"><h2>${esc(t.hExp)}</h2>
    ${gantt(C.career, l, { from: 2018, to: 2027, ticks: Array.from({ length: 9 }, (_, i) => String(2018 + i)), label: t.careerLabel, when: (a, b) => span(a, b, String) })}
    <div class="rows">${t.jobs.map((j, i) => `<div class="row${i === 0 ? ' now' : ''}"><div class="d">${esc(j.d)}</div><div><h3>${esc(j.t)}</h3><div class="c">${esc(j.c)}</div><p>${esc(j.s)}</p><ul>${j.b.map(([h, x]) => `<li><b>${esc(h)}.</b> ${esc(x)}</li>`).join('')}</ul></div></div>`).join('')}</div></section>
  <section><h2>${esc(t.hSk)}</h2><dl class="sk">${t.sk.map(([h, v]) => `<div><dt>${esc(h)}</dt><dd class="chips">${v.split(/\s*[,،]\s*/).map(c => c.charAt(0).toUpperCase() + c.slice(1)).map(c => `<span${ascii(c) ? ' dir="ltr"' : ''}>${esc(c)}</span>`).join('')}</dd></div>`).join('')}</dl></section>
  <section><h2>${esc(t.hEdu)}</h2><div class="edu">${t.edu.map(([y, a, b]) => `<div><span class="y">${esc(y)}</span><h3>${esc(a)}</h3>${b ? `<span class="c">${esc(b)}</span>` : ''}</div>`).join('')}</div></section>
  <section><h2>${esc(t.hCon)}</h2><p>${esc(t.con)}</p>${contacts}</section>
</main>
<footer><div>${esc(t.foot)}</div></footer>`;
}

const fontsAll = 'family=Inter:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600';

function page({ l, dir, url }) {
  const t = C.T[l];
  const fonts = l === 'ar' ? fontsAll : 'family=Inter:wght@400;500;600';
  return `<!DOCTYPE html>
<html lang="${l}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${SITE}${url}">
${langs.map(x => `<link rel="alternate" hreflang="${x.l}" href="${SITE}${x.url}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}/img/card-${l}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.photoAlt + (l === 'ar' ? '، ' : ', ') + t.card[0])}">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="${{ en: 'en_GB', fr: 'fr_FR', ar: 'ar_AR' }[l]}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fonts}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
${l === 'en' ? `<script>try{var s=localStorage.getItem('lang'),n=(navigator.language||'').slice(0,2);if(s==='fr'||s==='ar')location.replace('/'+s+'/');else if(!s&&(n==='fr'||n==='ar'))location.replace('/'+n+'/')}catch(e){}</script>\n` : ''}</head>
<body>
<div class="site">
${body(l, true)}
</div>
<script>document.querySelectorAll('.langs a').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem('lang',a.dataset.l)}catch(e){}})});
document.querySelectorAll('.vf[data-src]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var f=document.createElement('iframe');f.src=a.dataset.src;f.title=a.getAttribute('aria-label');f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;if(a.dataset.li)a.parentNode.classList.add('li');a.replaceWith(f)})})</script>
</body>
</html>
`;
}

// One file holding all three languages, switched by #en, #fr, #ar.
function preview(draft) {
  const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.T.en.title)}</title>
<meta name="claude:search" content="Minimal personal website of Nabil Tchoulak, a Staff Engineer working on autonomous vehicles, switchable between English, French and Arabic. Black-on-white pages with a round portrait photo beside the name, a prototype-to-field stage diagram, small highlight charts, a photo of an autonomous terminal tractor and a drawing of a solar-farm vehicle with dated milestones, a 2026 month-by-month chart, process diagrams, a team chart, a career chart, a timeline and skill tags; a CV or portfolio page.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fontsAll}&display=swap" rel="stylesheet">
<style>
${css}.draft{background:var(--ink);color:var(--bg);font-size:14px;text-align:center;padding:9px 16px}
</style>
</head>
<body>
${draft ? '<div class="draft">Draft preview: these changes are not on the live site yet.</div>\n' : ''}${langs.map(x => `<div class="site" lang="${x.l}" dir="${x.dir}"${x.l === 'en' ? '' : ' hidden'}>\n${body(x.l, false)}\n</div>`).join('\n')}
<script>
{
  const show = () => {
    const h = location.hash.slice(1), l = ['en', 'fr', 'ar'].includes(h) ? h : 'en';
    for (const d of document.querySelectorAll('.site')) d.hidden = d.lang !== l;
    document.documentElement.lang = l;
  };
  addEventListener('hashchange', show);
  show();
}
</script>
</body>
</html>
`;
}

for (const x of langs) {
  const out = path.join(__dirname, x.url, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page(x));
}
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${langs.map(x => `  <url><loc>${SITE}${x.url}</loc>${langs.map(y => `<xhtml:link rel="alternate" hreflang="${y.l}" href="${SITE}${y.url}"/>`).join('')}</url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(__dirname, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('Built', langs.map(x => x.url).join(', '));

const i = process.argv.indexOf('--preview');
if (i > -1 && process.argv[i + 1]) {
  fs.writeFileSync(process.argv[i + 1], preview(process.argv.includes('--draft')));
  console.log('Preview written to', process.argv[i + 1]);
}
