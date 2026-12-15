// Seeded ridgelines keep the artwork identical between builds.
export function landscape() {
  let seed = 106;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function ridge(heights, color, base, trees = 0) {
    let line = '', forest = '', noise = 0;
    for (let x = 0; x < 960; x += 2) {
      const t = x / 960 * (heights.length - 1), i = Math.floor(t);
      noise = noise * .89 + (random() - .5) * 7;
      const y = Math.round(heights[i] + (heights[i + 1] - heights[i]) * (t - i)
        + noise + Math.sin(x / 18) * 4 + Math.sin(x / 7) * 2);
      line += `${x},${Math.min(y, base)} `;
      if (trees && y < base - 10 && random() < .37) {
        const h = Math.ceil(random() * trees) + 2;
        forest += `M${x} ${y + 5}l3 -${h} 3 ${h}Z`;
      }
    }
    return `<g fill="${color}"><polygon points="0,${base} ${line}960,${base}"/><path d="${forest}"/></g>`;
  }
  const water = Array.from({ length: 260 }, () => {
    const x = random() * 960, y = 348 + random() * 186;
    return `M${x|0} ${y|0}h${3+random()*52|0}`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
    <defs>
      <linearGradient id="silk" x2="0" y2="1">
        <stop stop-color="#e7dfc8"/><stop offset=".47" stop-color="#fff4d8"/>
        <stop offset=".68" stop-color="#e9e5ca"/><stop offset="1" stop-color="#80a59d"/>
      </linearGradient>
      <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#4c8583"/><stop offset="1" stop-color="#e3e5ca"/></linearGradient>
      <filter id="grain"><feTurbulence baseFrequency=".59" numOctaves="3" stitchTiles="stitch"/></filter>
      <g id="tower" fill="#193e3d">
        <path d="M0 0v-16h2V0L17 77h-32z"/>
        ${[0,1,2,3,4].map(i => `<path transform="translate(1 ${i*14}) scale(${1+i*.18})" d="M-14 9Q-6 8 0-3 6 8 14 9Q12 12 6 11V18H-6V11Q-12 12-14 9"/>`).join('')}
      </g>
    </defs>
    <path fill="url(#silk)" d="M0 0h960v540H0z"/>
    <circle fill="#d56947" cx="601" cy="144" r="54"/>
    ${ridge([258,248,280,245,202,233,174,215,147,200,194,161,109,80,111], '#c5d1bf', 322)}
    ${ridge([193,220,282,248,278,267,219,237,198,238,190,146,187,118,85], 'url(#mist)', 350)}
    ${ridge([201,265,251,305,284,318,280,304,252,274,202,217,154,187,133], 'url(#mist)', 366)}
    <path stroke="#547c74" opacity=".26" stroke-width="1.3" d="${water}"/>
    ${ridge([247,277,300,339,358,372,393,389,370,344,321,306,254,219,180], '#729991', 373, 12)}
    ${ridge([285,335,346,388,411,452,439,410,378,344,309,309,260,233,210], '#396f70', 383, 15)}
    <use href="#tower" transform="translate(764 220)"/>
    ${ridge([323,368,386,413,443,470,486,436,406,392,365,322,283,295,254], '#204f50', 403, 22)}
    ${ridge([376,413,442,462,513,563,580,576,570,552,520,492,441,406,356], '#103c3e', 560, 32)}
    <path fill="#182f32" d="M418 445q43 11 91-1l-17 9h-59zM460 448q-1-19 5-26l6 7 3 19"/>
    <circle cx="466" cy="421" r="4" fill="#182f32"/>
    <path stroke="#182f32" stroke-width="2" d="m450 419 39 39m-60 1h71m-54 5h34"/>
    <path stroke="#2b4241" fill="none" stroke-width="2.5" d="M375 159q14-2 20 8 4-14 21-17M426 135q10-3 16 4 4-10 13-12M348 135q9-3 14 4 1-7 9-9"/>
    <text font-family="Kaiti SC,STKaiti,KaiTi,serif" fill="#172f2c" font-size="30" x="100" y="43" writing-mode="tb" letter-spacing="3">一蓑烟雨任平生</text>
    <rect fill="#ae3c24" x="51" y="207" width="27" height="50" rx="3"/>
    <text font-size="19" fill="#fff1d1" font-family="serif" x="64" y="213" writing-mode="tb">东坡</text>
    <path d="M0 0h960v540H0z" filter="url(#grain)" opacity=".32" style="mix-blend-mode:multiply"/>
  </svg>`;
}
