// Builds the static pages from src/content.js.
//   node build.js                          writes index.html, fr/index.html, ar/index.html, sitemap.xml, robots.txt
//   node build.js --preview FILE [--draft]  also writes a single-file preview with all three languages
const fs = require('fs');
const path = require('path');
const C = require('./src/content.js');
const illustrate = require('./src/engineering.js');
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

// A video link becomes an embedded player: YouTube, Vimeo, or a LinkedIn "Embed this post" link.
function embed(u) {
  let m;
  if (!u) return null;
  if ((m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/))) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}` };
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { src: `https://player.vimeo.com/video/${m[1]}` };
  if ((m = u.match(/linkedin\.com\/embed\/feed\/update\/(urn:li:(?:share|ugcPost|activity):\d+)/))) return { src: `https://www.linkedin.com/embed/feed/update/${m[1]}`, li: true };
  return null;
}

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

function body(l, live) {
  const t = C.T[l];
  const href = x => live ? x.url : '#' + x.l;
  const id = key => l + '-' + key;
  const anchors = ['engineering', 'work', 'experience', 'contact'];
  const nav = langs.map(x => `<a href="${href(x)}" lang="${x.l}" hreflang="${x.l}" data-l="${x.l}"${x.l === l ? ' aria-current="page"' : ''}>${x.label}</a>`).join('');
  const contacts = `<div class="links"><a dir="ltr" href="mailto:${esc(C.email)}">${esc(C.email)}</a>${C.links.map(([n,u])=>ext(u,n)).join('')}</div>`;
  const image = (file, alt, eager=false) => {
    const src = live ? '/' + file : 'data:image/' + (file.split('.').pop().replace('jpg','jpeg')) + ';base64,' + fs.readFileSync(path.join(__dirname,file)).toString('base64');
    return `<img src="${esc(src)}" alt="${esc(alt)}" loading="${eager?'eager':'lazy'}">`;
  };
  function slot(i) {
    const key = ['vehicle','solar','perception','field','competition'][i];
    const url = C.slots[key], label = t.slots[i];
    if (url) return url.startsWith('img/') ? image(url,label) : media(url,label,'',t,live);
    return `<div class="placeholder" data-slot="${key}"><small>${esc(t.pending)}</small>${esc(label)}</div>`;
  }
  const heading = (i,h) => `<h2 id="${id(anchors[i])}"><small>0${i+1}</small>${esc(h)}</h2>`;
  const art = (key,alt) => `<svg viewBox="0 0 360 180" role="img" aria-label="${esc(alt)}">${ART[key]}</svg>`;
  const journey = t.journey.map((step,i)=>`<li><bdi>${['2021–23','2023–25',t.monthsShort[0]+' 2026',t.monthsShort[1]+' 2026'][i]}</bdi>${esc(step)}</li>`).join('');
  const projects = t.stories.map(({title,tag,summary,points,notes},i)=>{
    const p = C.projects[i];
    const visual = i===0 ? image(p.image,p[l].alt) : i===1 && !C.slots.solar ? art('solar',p[l].alt) : '';
    return `<article>
      <div class="visual">${visual}${slot(i)}</div>
      <div><small>${esc(tag)}</small><h3>${esc(title)}</h3>${summary.split('\n\n').map(part=>`<p>${esc(part)}</p>`).join('')}
      <ul class="outcomes">${points.map(([label,body])=>`<li><b>${esc(label)}</b> ${esc(body)}</li>`).join('')}</ul>
      ${i===1?`<ol class="journey">${journey}</ol>`:''}
      <details><summary>${esc(t.more)}</summary>${notes.map(n=>`<p>${esc(n)}</p>`).join('')}</details>
      ${p?.link ? ext(p.link,t.read) : ''}</div></article>`;
  }).join('');
  return `<header><a class="brand" href="${href(langs.find(x=>x.l===l))}">NT<span>.</span></a>
    <nav>${t.nav.map((label,i)=>`<a href="#${id(anchors[i])}">${esc(label)}</a>`).join('')}</nav>
    <nav class="langs" aria-label="${esc(t.language)}">${nav}</nav></header>
  <main>
    <section class="hero"><div><small>${esc(t.place)}</small><h1>${esc(t.name)}</h1>
    <strong>${esc(t.field)}</strong><p>${esc(t.desc)}</p><p>${esc(t.intro)}</p>${contacts}</div>
    ${image(C.photo,t.photoAlt,true)}</section>
    <ul class="metrics">${t.metrics.map(([n,s])=>`<li><strong><bdi>${esc(n)}</bdi></strong>${esc(s)}</li>`).join('')}</ul>
    <section>${heading(0,t.nav[0])}
      <p class="coverage">${esc(t.coverage)}</p>
      <fieldset class="explorer"><legend>${esc(t.nav[0])}</legend>
        ${t.layers.map(([name,example],i)=>`${i===0||i===4?`<small class="band">${esc(t.groups[i===0?0:1])}</small>
          `:''}<input type="radio" id="${id('layer-'+i)}" name="${id('layers')}" aria-controls="${id('example-'+i)}"${i?'':' checked'}>
          <label for="${id('layer-'+i)}"><b>${esc(name)}</b><span>${esc(example)}</span></label>`).join('\n          ')}
        ${t.layers.map(([name,,title,role,example],i)=>`<div class="example" id="${id('example-'+i)}">
          <div class="drawing" dir="ltr">${illustrate(i)}</div>
          <div><small>${esc(name)}</small><h3>${esc(title)}</h3><p>${esc(role)}</p>
          <div class="case"><small>${esc(t.exampleLabel)}</small><p>${esc(example)}</p></div></div>
        </div>`).join('')}
      </fieldset>
      <article><div class="visual">${slot(3)}</div><div><h3>${esc(t.leadership)}</h3><p>${esc(t.lead)}</p>
      <small>${esc(t.tools)}</small><p dir="ltr">C++ · Python · ROS 2 · OpenCV · PyTorch · TensorRT · Docker · Kubernetes · AWS · GCP</p></div></article>
    </section>
    <section>${heading(1,t.hProj)}${projects}</section>
    <section>${heading(2,t.hExp)}
    <ol class="career">${t.jobs.map((job,i)=>`<li><small>${esc(job.d)}</small><div><h3>${esc(job.t)}</h3><b>${esc(job.c)}</b><p>${esc(t.roles[i])}</p></div></li>`).join('')}</ol>
    <article><div class="visual">${slot(4)}</div><div><h3>${esc(t.hEdu)}</h3>
    ${t.edu.map(([year,name,where])=>`<p><small>${year}</small> ${esc(name)}${where?`<br>${esc(where)}`:''}</p>`).join('')}</div></article></section>
    <section>${heading(3,t.hCon)}<p>${esc(t.con)}</p>${contacts}</section>
  </main><footer>${esc(t.foot)}</footer>`;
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
    const h = location.hash.slice(1).split('-')[0], l = ['en', 'fr', 'ar'].includes(h) ? h : 'en';
    for (const d of document.querySelectorAll('.site')) d.hidden = d.lang !== l;
    document.documentElement.lang = l;
    if (location.hash === '#' + l) window.scrollTo(0,0);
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
