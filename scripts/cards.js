// Generate social cards with Node and sharp.
const sharp=require('sharp'),fs=require('fs'),C=require('../src/content');
process.chdir(require('path').join(__dirname, '..'));
const face=fs.readFileSync(C.photo).toString('base64');
(async()=>{for(let [l,t] of Object.entries(C.T)){
 let rtl=l==='ar',x=rtl?1120:80,cx=rtl?266:934;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630">
 <rect width="1200" height="630" fill="#fafaf7"/>
 <defs><clipPath id="portrait"><circle cx="${cx}" cy="315" r="182"/></clipPath></defs>
 <image x="${cx-182}" y="133" width="364" height="364" xlink:href="data:image/jpeg;base64,${face}" clip-path="url(#portrait)"/>
 <g font-family="Arial,sans-serif" fill="#112639" text-anchor="${rtl?'end':'start'}">
 <text x="${x}" y="240" font-size="74" font-weight="bold">${t.name}</text>
 <text x="${x}" y="319" font-size="37">${rtl ? '&#x202B;'+t.card[0]+'&#x202C;' : t.card[0]}</text>
 <text x="${x}" y="380" font-size="34" fill="#075cc5">${t.field.replace('&','&amp;')}</text>
 <text x="${x}" y="490" font-size="24" fill="#475b69">nabiltchoulak.github.io</text></g></svg>`;
 await sharp(Buffer.from(svg)).jpeg({quality:92}).toFile('img/card-'+l+'.jpg');

}})();
