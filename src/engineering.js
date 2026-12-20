// Conceptual illustrations, not telemetry or vehicle schematics.
const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const dot = (x,y,r=4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const car = (x,y,angle) => `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="#dfedf8" fill="#28475d">
<rect x="-14" y="-26" width="28" height="52" rx="7"/><path d="M-10-11h20l-2-8H-8Z M-10 14h20v5h-20Z" fill="#83b3cc"/>
<path d="M-10-25h5m10 0h5" stroke="#60f5d2" stroke-width="3"/></g>`;
const boxes = [[24,60],[146,144],[280,76]];
const illustrations = [
  // Aerial view of tracked traffic and its recent paths.
  `<path d="M-15 190L450 18M-15 238L460 62" stroke="#476985" stroke-width="2"/>
  <path d="M-20 216L462 37" stroke="#7f9db4" stroke-dasharray="15 12"/>
  ${[[95,145],[215,148],[346,55]].map(([x,y],i)=>`<g transform="translate(${x} ${y})">
  ${repeat(6,j=>`<g opacity="${1-j*.14}">${dot(-44-j*12,16+j*4.5,2.3)}</g>`)}
  ${car(0,0,70)}<rect x="-36" y="-30" width="72" height="60" stroke="currentColor"/>
  <path d="M-35-30v-18h35v18Z" fill="currentColor" stroke="none"/>
  <text x="-18" y="-35" fill="#10283d" stroke="none" text-anchor="middle" font-family="monospace" font-size="12">0${i+1}</text></g>`).join('')}`,
  // Satellite signals converging at a position estimate.
  `<g stroke="#69889e"><path d="M0 196L179 151L268 153L420 98M0 226L179 181H270L420 133"/>
  ${[25,46,67].map(r=>`<ellipse cx="211" cy="165" rx="${r*1.5}" ry="${r*.48}"/>`).join('')}</g>
  ${[55,210,365].map((x,i)=>`<path d="M${x} ${i===1?39:65}L211 165" stroke-dasharray="4 5"/>
  <g transform="translate(${x} ${i===1?30:55}) rotate(${(i-1)*28})" stroke="#cde7ff" fill="#285775"><rect x="-9" y="-11" width="18" height="22" rx="3"/><path d="M-9-6h-24V6h24M9-6h24V6H9M-21-6V6M21-6V6"/></g>`).join('')}${dot(211,165,7)}`,
  // Alternative trajectories around obstacles.
  `<g fill="#29475f" stroke="#65879e">${boxes.map(([x,y])=>`<rect x="${x}" y="${y}" width="92" height="46" rx="3"/>`).join('')}</g>
  <path d="M47 182C136 182 100 40 202 40S270 39 369 39M47 182C142 182 82 121 204 121S270 210 377 174" stroke="#8faabc" stroke-dasharray="5 6"/>
  <path d="M47 182C147 182 92 96 198 96S234 39 369 39" stroke-width="4"/>${car(49,181,85)}${dot(369,39,6)}<circle cx="369" cy="39" r="14"/>`,
  // Robotic locker with a single extended compartment.
  `<g transform="translate(102 44)" fill="#22445d" stroke="#bdd9eb"><path d="M0 0l56-24h150L150 0ZM150 0l56-24v142l-56 24Z"/>
  ${repeat(3,i=>`<rect y="${48*i}" width="150" height="46" rx="3"/><path d="M60 ${48*i+15}h30" stroke-width="4"/>`)}
  <g stroke="currentColor" fill="#135764"><path d="M0 48l-56 25H94l56-25ZM94 73l56-25v46l-56 25Z"/><rect x="-56" y="73" width="150" height="46"/><path d="M4 88h30" stroke-width="4"/></g>
  <path d="M245 47l-72 32 17 3M173 79l9-16" stroke="currentColor" stroke-width="3"/></g>`,
  // A gap in a sampled signal.
  `<path d="M28 65H392M28 162H392" stroke="#587288" stroke-dasharray="4 6"/>
  <rect x="188" y="113" width="65" height="95" fill="#fdb269" fill-opacity=".11" stroke="#fdb269" stroke-dasharray="4 4"/>
  ${[65,162].map((cy,k)=>repeat(24,i=>{const x=36+i*15,y=cy-26*Math.sin(i*.65);return k&&i>10&&i<15?'':`<path d="M${x} ${cy}V${y}" opacity=".6"/>${dot(x,y,3.5)}`})).join('')}`,
  // Site map and checks along the route.
  `<g stroke="#557891" fill="#213f57">${repeat(4,i=>`<rect x="${40+i*90}" y="16" width="73" height="36"/><rect x="${40+i*90}" y="172" width="73" height="36"/>`)}</g>
  <path d="M55 130H171Q196 130 207 111T244 89H366" stroke-width="3" stroke-dasharray="6 5"/>${car(58,130,90)}
  ${[[145,130],[257,89],[365,89]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="14" fill="#113949"/><path d="M-6 0l4 5 9-10" stroke-width="3"/></g>`).join('')}`
];
module.exports = i => `<svg viewBox="0 0 420 224" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${illustrations[i]}</svg>`;
