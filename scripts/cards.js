// Makes the link-preview images img/card-en.jpg, img/card-fr.jpg and img/card-ar.jpg
// (1200 x 630, shown when someone shares a page) from the photo and the name and card lines in src/content.js.
// Run again after changing those: node scripts/cards.js
// Needs Playwright with Chromium, and the internet for the fonts.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const C = require(path.join(root, 'src/content.js'));
const host = fs.readFileSync(path.join(root, 'build.js'), 'utf8').match(/const SITE = '(?:https?:\/\/)?([^']+)'/)[1];
const face = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, C.photo)).toString('base64');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const card = l => {
  const t = C.T[l], ar = l === 'ar';
  return `<!DOCTYPE html><html lang="${l}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=block" rel="stylesheet">
<style>
html,body{margin:0}
body{width:1200px;height:630px;box-sizing:border-box;padding:0 88px;display:flex;align-items:center;gap:72px;background:#111;color:#eee;font-family:${ar ? '"IBM Plex Sans Arabic",' : ''}Inter,sans-serif}
.t{flex:1;min-width:0}
h1{margin:0 0 26px;font-size:${ar ? 74 : 68}px;font-weight:600;line-height:1.1;letter-spacing:${ar ? 0 : '-.02em'}}
.r{margin:0 0 10px;font-size:34px;font-weight:500;line-height:1.3}
.d{margin:0;font-size:26px;line-height:1.45;color:#9a9a9a;text-wrap:balance}
.u{margin-top:46px;font-size:22px;font-weight:500;color:#ff6a45}
img{flex:none;width:380px;height:380px;border-radius:50%}
</style></head><body>
<div class="t"><h1>${esc(t.name)}</h1><p class="r">${esc(t.card[0])}</p><p class="d">${esc(t.card[1])}</p><div class="u"><span dir="ltr">${esc(host)}</span></div></div>
<img src="${face}" alt="">
</body></html>`;
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const l of ['en', 'fr', 'ar']) {
    await page.setContent(card(l), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(root, `img/card-${l}.jpg`);
    await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
    console.log('Wrote', path.relative(root, out));
  }
  await browser.close();
})();
