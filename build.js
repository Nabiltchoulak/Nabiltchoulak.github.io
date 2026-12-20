// Builds the static pages from src/content.js.
// Run: node build.js   (writes index.html, fr/index.html, ar/index.html, sitemap.xml)
const fs = require('fs');
const path = require('path');
const C = require('./src/content.js');

// Change this once the custom domain is live, e.g. "https://nabiltchoulak.com"
const SITE = 'https://nabiltchoulak.github.io';

const langs = [
  { l: 'en', dir: 'ltr', url: '/', label: 'EN' },
  { l: 'fr', dir: 'ltr', url: '/fr/', label: 'FR' },
  { l: 'ar', dir: 'rtl', url: '/ar/', label: 'عربي' },
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function youtubeId(u) {
  const m = String(u).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m && m[1];
}
function vimeoId(u) {
  const m = String(u).match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m && m[1];
}
function video(u, t, label) {
  const y = youtubeId(u), v = vimeoId(u);
  const src = y ? `https://www.youtube-nocookie.com/embed/${y}` : v ? `https://player.vimeo.com/video/${v}` : null;
  if (!src) return u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener">${label}</a></p>` : '';
  return `<div class="vid"><iframe src="${src}" title="${esc(t)}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
}

function page({ l, dir, url }) {
  const t = C.T[l];
  const contacts = `<div class="contact-row"><a href="mailto:${C.email}"><span class="ltr">${C.email}</span></a>${C.links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`;
  const projects = C.projects.filter(p => p[l] && p[l].t);
  const fonts = l === 'ar' ? 'family=Inter:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600' : 'family=Inter:wght@400;500;600';
  return `<!DOCTYPE html>
<html lang="${l}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${SITE}${url}">
${langs.map(x => `<link rel="alternate" hreflang="${x.l}" href="${SITE}${x.url}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:locale" content="${{ en: 'en_GB', fr: 'fr_FR', ar: 'ar_AR' }[l]}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fonts}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
${l === 'en' ? `<script>try{var s=localStorage.getItem('lang'),n=(navigator.language||'').slice(0,2);if(s==='fr'||s==='ar')location.replace('/'+s+'/');else if(!s&&(n==='fr'||n==='ar'))location.replace('/'+n+'/')}catch(e){}</script>` : ''}
</head>
<body>
<header class="top">
  <a class="me" href="${url}">${t.name}</a>
  <nav class="langs" aria-label="Language">
    ${langs.map(x => `<a href="${x.url}" lang="${x.l}" hreflang="${x.l}" data-l="${x.l}"${x.l === l ? ' class="on" aria-current="page"' : ''}>${x.label}</a>`).join('\n    ')}
  </nav>
</header>
<main>
  <section class="intro">
    <h1>${t.name}</h1>
    <p class="role">${t.role}</p>
    ${t.bio.map(x => `<p class="b">${x}</p>`).join('\n    ')}
    <div class="avail">${t.avail}</div>
    ${contacts}
  </section>
  <section><blockquote>${t.quote}<cite>${t.quoteBy}</cite></blockquote></section>
  <section><h2>${t.hWork}</h2><ul class="offer">${t.offer.map(x => `<li>${x}</li>`).join('')}</ul></section>
  <section><h2>${t.hFigs}</h2><div class="figs">${t.figs.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
${projects.length ? `  <section id="work"><h2>${t.hProj}</h2>${projects.map(p => `<div class="proj"><h3>${p[l].t}</h3>${p[l].x ? `<p>${p[l].x}</p>` : ''}${video(p.video, p[l].t, t.watch)}</div>`).join('')}</section>\n` : ''}  <section><h2>${t.hExp}</h2>${t.jobs.map(j => `<div class="row"><div class="d">${j.d}</div><div><h3>${j.t}</h3><div class="c">${j.c}</div><p>${j.s}</p><ul>${j.b.map(([h, x]) => `<li><b>${h}.</b> ${x}</li>`).join('')}</ul></div></div>`).join('')}</section>
  <section><h2>${t.hSk}</h2><dl class="sk">${t.sk.map(([h, k]) => `<div><dt>${h}</dt><dd class="ltr">${C.skills[k]}</dd></div>`).join('')}</dl></section>
  <section><h2>${t.hEdu}</h2>${t.edu.map(([y, a, b]) => `<div class="row"><div class="d">${y}</div><div><h3>${a}</h3>${b ? `<div class="c">${b}</div>` : ''}</div></div>`).join('')}</section>
  <section id="contact"><h2>${t.hCon}</h2><p>${t.con}</p>${contacts}</section>
</main>
<footer>${t.foot}</footer>
<script>document.querySelectorAll('.langs a').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem('lang',a.dataset.l)}catch(e){}})})</script>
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
