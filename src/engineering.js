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
  // Conceptual rear three-quarter view of a cabinless cargo platform.
  `<path d="M22 198H398" stroke="#587991"/>
  <g fill="#10283d" stroke="#bed8e6" stroke-width="2">
    ${[104,268,333].map(x=>`<circle cx="${x}" cy="174" r="24"/><circle cx="${x}" cy="174" r="11" fill="#34546b"/>`).join('')}
    <path d="M54 68L154 36H354L254 68Z" fill="#41647e"/>
    <path d="M254 68L354 36V139L254 171Z" fill="#254760"/>
    <rect x="54" y="68" width="200" height="104" rx="6" fill="#1b384e"/>
    <path d="M44 162H265L368 129V149L265 183H44Z" fill="#385c73"/>
    <path d="M265 183V162M273 140L341 118M273 132L341 110" stroke="#88afc4"/>
    <path d="M74 77H234V158H74Z" fill="#10283d"/>
    <path d="M74 77L28 31H188L234 77Z" fill="#305b70" stroke="currentColor"/>
    <path d="M74 119L45 48M234 119L205 48" stroke="currentColor"/>
    <rect x="85" y="85" width="138" height="29" rx="2" fill="#315370"/>
    <path d="M139 98H169"/>
    <g fill="#115960" stroke="currentColor"><path d="M85 120H223L179 139H41ZM179 139L223 120V146L179 165Z"/><rect x="41" y="139" width="138" height="26" rx="2"/><path d="M97 151H124" stroke-width="3"/></g>
    <path d="M368 90V45H349M355 49L347 45L355 40" stroke="currentColor" fill="none"/>
  </g>`,
  // Yard behaviour and transfer between loading bays.
  `<g stroke="#81a2b8" fill="#26465d">
  ${repeat(4,i=>`<rect x="${30+96*i}" y="22" width="69" height="54" rx="3"/><path d="M${38+96*i} 35h53m-53 10h53m-53 10h53"/>`)}
  <path d="M25 113H395M25 202H395" stroke-dasharray="7 7"/></g>
  <path d="M46 161H207Q255 161 255 119V82" stroke-width="4"/><path d="M244 95l11-13 11 13" stroke-width="3"/>
  ${car(78,161,90)}${car(351,109,0)}
  <rect x="218" y="17" width="79" height="65" rx="6" stroke-width="2"/>`,
  // Simulated trajectories and a physical stopping boundary.
  `<path d="M30 44H390M30 180H390" stroke="#7395af"/>
  <path d="M75 112H282" stroke-dasharray="6 6" stroke="#a8c9df"/>
  ${repeat(5,i=>`<path d="M75 112Q180 ${40+i*36} ${242+i*8} ${65+i*22}" opacity=".55"/>`)}
  ${car(74,112,90)}
  <path d="M290 45V179" stroke="#ffb960" stroke-width="3" stroke-dasharray="6 6"/>
  <g stroke="#b9d6e5" fill="#29485d"><rect x="330" y="78" width="37" height="68" rx="3"/><path d="M330 78l37 68M330 146l37-68"/></g>`,
  // Site map and checks along the route.
  `<g stroke="#557891" fill="#213f57">${repeat(4,i=>`<rect x="${40+i*90}" y="16" width="73" height="36"/><rect x="${40+i*90}" y="172" width="73" height="36"/>`)}</g>
  <path d="M55 130H171Q196 130 207 111T244 89H366" stroke-width="3" stroke-dasharray="6 5"/>${car(58,130,90)}
  ${[[145,130],[257,89],[365,89]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="14" fill="#113949"/><path d="M-6 0l4 5 9-10" stroke-width="3"/></g>`).join('')}`
];
module.exports = i => `<svg viewBox="0 0 420 224" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${illustrations[i]}</svg>`;
