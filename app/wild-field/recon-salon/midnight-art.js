// Original line cuts for the ticket punch and the panoramic station poster.
const cuts = {
  Fox: `<path d="M16 10 3 3l3 13-3 3 8 4 5 6 5-6 8-4-3-3 3-13zM5 6l6 7-5 3m21-10-6 7 5 3M5 19l7-1 4 8 4-8 7 1M10 15l3 1m9-1-3 1"/><path d="M14 25h4l-2 3z" fill="currentColor"/>`,
  Owl: `<path d="M4 4l7 3h10l7-3-2 6c5 9-3 17-10 19C8 27 1 19 6 10ZM3 3l13 10L29 3M14 17l2 4 2-4M10 22l2 2m8-2-2 2"/><circle cx="10" cy="14" r="4.6"/><circle cx="22" cy="14" r="4.6"/><path stroke-width="3" d="M10 14h.1M22 14h.1"/>`,
  Cat: `<path d="M5 15 4 4l8 6q4-1 8 0l8-6-1 11Q30 26 16 28 2 26 5 15ZM8 15l5 2m11-2-5 2M14 21h4l-2 2zM2 20l8 1m-8 4 8-2m20-3-8 1m8 4-8-2"/>`,
  Key: `<circle cx="21" cy="10" r="7"/><circle cx="22" cy="9" r="2"/><path d="M14 12 2 24l6 6 3-3-3-3 2-2 2 2 3-3-2-2 3-3M12 11l8 8"/>`,
  Rose: `<path d="M16 20C9 20 4 14 6 7l6 2 6-5 7 2-1 6 4-2c-1 7-7 10-12 10zm0 0c0-7 6-8 8-8m-11 4C9 13 9 6 10 4l6 1m1 9-2-4 5-2 1 3m-5 9-2 10m1-4c3-5 9-5 11-5-3 5-7 6-11 5Zm0-2c-3-6-10-5-12-5 3 5 8 6 12 5Z"/>`,
  Watch: `<circle cx="16" cy="18" r="11"/><circle cx="16" cy="18" r="8"/><path d="M16 13v5l4 2M14 7V3h4v4M26 7l2 2m-1-1-3 3M12 3h8"/>`,
  Pier: `<path d="M2 22q3-3 7 0t7 0 7 0 7 0M2 27q3-3 7 0t7 0 7 0 7 0M2 13h28v3H2zM5 16v4m6-4v5m10-5v4m6-4v5M7 13V5m-3 4 3-6 3 6zM16 9q2-3 5 0 2-4 6-4"/>`,
  Opera: `<path d="M3 28h26M5 25h22M3 12h26L16 4zM5 15h22M7 15v10m6-10v10m6-10v10m6-10v10"/><circle cx="16" cy="9" r="1"/>`,
  Tower: `<path d="M7 29h18M9 29V12h14v17M7 12l9-9 9 9M16 2v3m0 11v2l2 1m-5 7v3m6-3v3"/><circle cx="16" cy="18" r="4.5"/>`,
};

export function ticketArt(word) {
  return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor"
    stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">${cuts[word]}</svg>`;
}

export function nightTrain() {
  const repeat = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');
  return `<svg class="ml-landscape" aria-hidden="true" viewBox="0 0 680 240" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ml-sky" x2="0" y2="1">
        <stop stop-color="#091331"/><stop offset=".45" stop-color="#265877"/>
        <stop offset=".77" stop-color="#d98778"/><stop offset="1" stop-color="#8b4b60"/>
      </linearGradient>
      <radialGradient id="ml-halo">
        <stop stop-color="#ffe0a3" stop-opacity=".8"/><stop offset="1" stop-color="#ffbf83" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ml-light">
        <stop stop-color="#ffd695" stop-opacity="0"/><stop offset="1" stop-color="#ffedbf" stop-opacity=".9"/>
      </linearGradient>
      <pattern id="ml-arch" width="80" height="72" patternUnits="userSpaceOnUse" y="174">
        <path fill="#070f20" fill-rule="evenodd" d="M0 0H80V72H0Z M8 72V47a32 32 0 0 1 64 0V72Z"/>
        <path fill="none" stroke="#497192" d="M4 72V47a36 36 0 0 1 72 0V72M0 6h80"/>
      </pattern>
      <pattern id="ml-windows" width="17" height="14" patternUnits="userSpaceOnUse">
        <path fill="#ffbf70" d="M2 3h3v5H2zm8 4h2v3h-2Z"/>
      </pattern>
      <g id="ml-car">
        <path fill="#09152a" d="M0 15h104v25H0zm-2-1 6-5h96l6 5z"/>
        <path stroke="#e9ad6c" d="M0 15h104M0 32h104"/>
        ${repeat(8, i => `<rect x="${5 + i * 12}" y="19" width="8" height="9" rx="1" fill="${i%3 ? '#ffc278' : '#ec8b56'}"/>`)}
        <path fill="#071123" d="M8 39h25v6H8zm62 0h25v6H70z"/>
      </g>
      <g id="ml-pine" fill="#091328"><path d="M0 0-7 19-4 18-11 32-7 31-16 47-10 46-19 62H19L10 46 16 47 7 31 11 32 4 18 7 19Z"/></g>
    </defs>
    <path fill="url(#ml-sky)" d="M0 0h680v240H0z"/>
    ${repeat(58, i => `<circle cx="${(i * 239) % 680}" cy="${(i*i*11+7*i)%95+3}" r="${i%5===0?1.2:0.65}" fill="#fff5d8"/>`)}
    <g fill="#ffe3a7"><path d="M232 18l1 7 6 1-6 1-1 7-1-7-6-1 6-1zm354 32 1 6 5 1-5 1-1 6-1-6-5-1 5-1z"/></g>
    <circle cx="336" cy="78" r="125" fill="url(#ml-halo)"/>
    <circle cx="336" cy="78" r="49" fill="#ffe3ae"/>
    <g fill="none" stroke="#ffdfaa" opacity=".35"><circle cx="336" cy="78" r="55"/><circle cx="336" cy="78" r="62"/></g>
    <path fill="#274362" d="m0 141 110-42 44 24 59-30 25 13 33-27 45 32 29-10 39 21 69-53 65 48 65-27 97 35v94H0z"/>
    <path fill="#597998" d="m264 91 7-12 45 32-34-16 3 6-14-11-12 9zm164-2 25-20 42 31-30-14 6 10-18-15-23 16Z"/>
    <path fill="#142941" d="M0 127 95 92l140 61 124-22 77-28 82 47 162-55v145H0Z"/>
    <g opacity=".8">${repeat(38, i => {
      const h = 14 + i * 13 % 42;
      return `<g transform="translate(${i*19} ${185-h})"><path fill="#0d1b31" d="M0 0h18v${h}H0z"/><rect width="18" height="${h}" fill="url(#ml-windows)" opacity=".68"/></g>`;
    })}</g>
    <g transform="translate(531 44)">
      <path fill="#0a182d" d="M-16 113V54l-4-7h5V33L-6 22 0-6 6 22 15 33v14h5l-4 7v59Z"/>
      <circle cy="40" r="10" fill="#ffcc83"/><path stroke="#41304b" stroke-width="2" d="M0 33v7l-6 2"/>
      <path stroke="#ffcf8b" stroke-width="3" d="M-7 65v13m7-13v13m7-13v13M0 5v3"/>
    </g>
    <path fill="#406180" d="M0 193h680v47H0z"/>
    ${repeat(85, i => `<path stroke="${i%4===0?'#efac76':'#7292a9'}" opacity=".76" d="M${(i*73)%680} ${195+(i*i*7+i)%45}h${i%16+3}"/>`)}
    <g class="ml-steam" fill="#e6d9cc" opacity=".55">
      <path d="M324 132q-17-22 26-29c30-9 42-32 70-28q30-23 66-10 34-5 62-22c-35 39-100 27-136 50q-45 27-62 21-22-1-26 18Z"/>
      <path opacity=".6" d="M346 99q43-46 81-45t68-19q-20 24-70 26-38 2-79 38"/>
    </g>
    <g transform="translate(296 128)">
      <use href="#ml-car" x="124"/><use href="#ml-car" x="232"/><use href="#ml-car" x="340"/>
      <path fill="#081021" d="M0 42l12-12V13h13L20 0h17l-4 13h13V8h12v5h10V4h-5V1h36v4h-5v15h26v19H17l-2 4z"/>
      <path stroke="#ecab65" fill="none" d="M14 15h54m-54 9h55m-62 9h112m-98-31h15m29 0h33m5 21h16"/>
      <path fill="#ffbd68" d="M72 8h8v11h-8zm11 0h7v11h-7z"/>
      ${repeat(5, i => `<g transform="translate(${26+19*i} 37)"><circle r="9" fill="#070d1c" stroke="#ab805d"/><circle r="3" fill="#c58c5f"/></g>`)}
      <path stroke="#c58860" stroke-width="2" d="M26 39h39M45 9h14"/>
      <path fill="url(#ml-light)" d="M12 20-150-3v49L12 25Z"/>
      <circle cx="12" cy="22" r="28" fill="url(#ml-halo)"/><circle cx="12" cy="22" r="4.5" fill="#fff6d2"/>
    </g>
    <path fill="url(#ml-arch)" d="M0 174h680v66H0z"/><path stroke="#e1b588" d="M0 174h680"/>
    <g fill="#060e1d"><path d="M0 177q85-38 183 22l102 41H0Zm680-30-71 32-65 61h136Z"/></g>
    ${[ [46,70,2.5],[86,110,1.7],[122,85,2],[166,130,1.2],[194,148,1.1],[566,175,1.2],[606,112,2.2],[642,68,2.5],[676,25,3] ].map(([x,y,s])=>`<use href="#ml-pine" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
  </svg>`;
}
