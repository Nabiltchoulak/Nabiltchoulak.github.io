// Line drawings for the Selected work section. Colours follow the page theme.
// Each is drawn on a 360 x 180 canvas, ground line at y = 156.
module.exports = {

// Self-driving utility vehicle inspecting solar panels, with a remote-operation link.
solar: `
<circle cx="318" cy="34" r="13" fill="none" stroke="var(--mute)" stroke-width="1.5" opacity=".6"/>
<path d="M0 156H360" stroke="var(--line)" stroke-width="2"/>
<path d="M218 40L318 98L292 118Z" fill="var(--acc)" opacity=".13"/>
<g stroke="var(--mute)" stroke-width="1.5" stroke-linejoin="round" opacity=".7">
  <path d="M47 110V156M37 156H57M311 110V156M301 156H321" fill="none"/>
  <path d="M8 114L68 94L86 106L26 126Z" fill="var(--soft)"/>
  <path d="M17 120L77 100M28 107.3L46 119.3M48 100.7L66 112.7" fill="none"/>
  <path d="M272 114L332 94L350 106L290 126Z" fill="var(--soft)"/>
  <path d="M281 120L341 100M292 107.3L310 119.3M312 100.7L330 112.7" fill="none"/>
</g>
<g stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="var(--bg)">
  <rect x="104" y="106" width="74" height="26" rx="2"/>
  <path d="M110 113H172" fill="none"/>
  <path d="M176 132V100H226Q248 100 254 116V132Z"/>
  <path d="M188 100V84Q188 80 192 80H200V100" fill="var(--soft)"/>
  <path d="M184 67V100M232 67L246 104" fill="none"/>
  <rect x="180" y="60" width="56" height="7" rx="2"/>
  <path d="M209 60V42" fill="none"/>
  <circle cx="132" cy="140" r="16"/><circle cx="132" cy="140" r="5"/>
  <circle cx="232" cy="140" r="16"/><circle cx="232" cy="140" r="5"/>
</g>
<rect x="200" y="32" width="18" height="10" rx="3" fill="var(--acc)"/>
<path d="M199 26Q209 18 219 26M192 19Q209 5 226 19" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linecap="round"/>`
};
