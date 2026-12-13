function stableRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const colors = {
  neutral: ['#211734','#493a67','#a17aa8','#6e568b','#4c355f','#30274a'],
  dawn: ['#7b5f9e','#cba7d2','#f5cda8','#a986b7','#79558d','#54385f'],
  october: ['#70466b','#d1808b','#ffd4a2','#a77887','#704964','#482f52'],
  letter: ['#5d477d','#aa78a1','#edb8a1','#9c749f','#755478','#483454'],
  gallery: ['#1d1635','#413062','#806297','#675785','#483860','#2c213e'],
  book: ['#544278','#b58bb5','#f4c3aa','#a084b2','#785a91','#49365c'],
  distance: ['#1b1735','#393061','#766592','#686795','#46466d','#292c50'],
  tribute: ['#211536','#614789','#9b7aa7','#836594','#5c4479','#372653'],
  alps: ['#506791','#9cb6cf','#eddbdc','#988db3','#61638b','#3c486d'],
  aurora: ['#181632','#254860','#8a6d9c','#6f7899','#49516c','#292940'],
  gift: ['#211536','#46346f','#9d6d9d','#76608c','#503a6c','#302046'],
};
const daytime = new Set(['dawn','october','letter','book','alps']);
function backdrop(scene) {
  const [a,b,c,d,e,f] = colors[scene] || colors.neutral;
  const rng = stableRandom(872);
  const stars = Array.from({length: 100}, () => {
    const x=rng()*1440, y=rng()*620, radius=rng()*1.7+.3, opacity=rng()*.52+.12;
    return `<circle cx="${x}" cy="${y}" r="${radius}" opacity="${opacity}"/>`;
  }).join('');
  const sprigs = Array.from({length: 110}, (_,i) => {
    const x = rng()*1460-10, y = 820+rng()*90, h = 24+rng()*89, lean = (rng()-.5)*63;
    const tint = ['#f0c9c0','#e8c4e9','#d5aadd','#fff1c7'][i%4];
    return `<g transform="translate(${x} ${y})" opacity="${.26+rng()*.44}">
      <path d="M0 0 Q${lean*.4} ${-h*.61} ${lean} ${-h}" fill="none" stroke="#b5a0bf" stroke-width="1.4"/>
      <path d="M${lean*.4} ${-h*.5} q-12 -20 -20 -18 q3 14 20 18 m1 -10 q17 -19 23 -16 q-7 14 -23 16" fill="#9892a8"/>
      <g transform="translate(${lean} ${-h})" fill="${tint}"><ellipse rx="6" ry="3" transform="rotate(-25)"/><ellipse rx="6" ry="3" transform="rotate(75)"/><ellipse rx="6" ry="3" transform="rotate(145)"/><circle r="1.8" fill="#fee39d"/></g></g>`;
  }).join('');
  const hill = `<path d="M0 650Q172 689 357 663T729 696T1051 668T1440 631V900H0Z" fill="${e}"/>
    <path d="M0 741Q190 658 367 738T729 761T1074 739T1440 707V900H0Z" fill="${f}"/>
    <path d="M0 822Q163 779 375 820T732 820T1070 811T1440 769V900H0Z" fill="#291e38" opacity=".46"/>`;
  const pine = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><path d="M-2 0H3V78H-2Z"/><path d="M0 0L-12 27H-6L-18 46H-10L-26 67H26L10 46H18L6 27H12Z"/></g>`;
  const mountains = `<path d="M0 601L151 524L264 571L443 389L536 476L633 357L722 452L788 414L997 570L1117 473L1232 523L1363 445L1440 513V723H0Z" fill="${d}"/>
    <path d="M270 569L443 389L536 476L633 357L722 452L788 414L901 500L797 457L768 489L732 469L704 485L632 414L606 460L577 451L550 500L489 460L463 462L443 431L392 485L359 490Z" fill="#f6e9ee" opacity=".91"/>
    <path d="M0 655L137 602L206 632L371 564L501 644L608 604L701 669L836 620L930 673L1075 590L1173 633L1317 591L1440 631V900H0Z" fill="${e}"/>
    <path d="M0 747Q328 702 565 735T1038 735T1440 732V900H0Z" fill="url(#water)"/>
    <path d="M223 782Q699 769 1150 783M425 811Q672 805 915 813M570 845H1083" fill="none" stroke="#d6dae8" opacity=".35" stroke-width="3"/>
    ${[36,55,84,118,135,195,242,1194,1235,1257,1296,1347,1380,1415].map((x,i)=>pine(x,707-i%3*16,.66+i%4*.17)).join('')}
    <g transform="translate(1030 697)"><path d="M0 18L27 0L56 18Z" fill="#443248"/><path d="M6 18H50V41H6Z" fill="#815d68"/><path d="M14 24h10v9H14zM32 24h10v9H32z" fill="#ffe0a0"/></g>
    <g transform="translate(371 713) scale(.8)"><path d="M0 18L27 0L56 18Z" fill="#443248"/><path d="M6 18H50V41H6Z" fill="#815d68"/><path d="M14 24h10v9H14zM32 24h10v9H32z" fill="#ffe0a0"/></g>`;
  const trees = [-40,68,151,245,1186,1269,1356,1435].map((x,i)=>{
    const scale = 1.2+(i%4)*.16;
    const foliage = Array.from({length:9},(_,j)=>`<ellipse cx="${(j%3-1)*40+rng()*20}" cy="${133+Math.floor(j/3)*36+rng()*18}" rx="${32+rng()*45}" ry="${24+rng()*28}" fill="${['#4c345b','#7b465f','#b16b76','#d68781'][j%4]}" opacity=".78"/>`).join('');
    return `<g transform="translate(${x} ${225+i%3*57}) scale(${scale})"><path d="M-14 387Q15 278 3 194T-3 91Q18 146 23 175L42 134L33 204Q23 291 18 387Z" fill="#513852"/><path d="M14 242L-53 169L-5 191L16 215M15 187L49 158L64 157L23 206" fill="#513852"/>${foliage}</g>`;
  }).join('');
  const aurora = `<g class="aurora-ribbons" fill="none" stroke-linecap="round">
    <path d="M-80 396C201 162 421 420 664 262S1101 145 1522 263" stroke="#55f5c6" stroke-width="67" opacity=".34" filter="url(#soft)"/>
    <path d="M-90 423C219 203 382 426 676 285S1064 180 1522 295" stroke="#8577ff" stroke-width="74" opacity=".38" filter="url(#soft)"/>
    <path d="M-80 361C196 128 443 399 673 240S1111 106 1520 241" stroke="#7ce8df" stroke-width="36" opacity=".55" filter="url(#soft)"/>
    <path d="M-80 373C196 140 443 412 673 252S1111 116 1520 253" stroke="#d1ffd8" stroke-width="3" opacity=".52"/>
    <path d="M-80 457C196 250 443 480 673 329S1111 188 1520 295" stroke="#d382f0" stroke-width="27" opacity=".38" filter="url(#soft)"/></g>`;
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky-fill" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
      <radialGradient id="sunlight"><stop stop-color="${daytime.has(scene)?'#ffe6ad':'#eed3ff'}" stop-opacity=".78"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
      <linearGradient id="water" x2="0" y2="1"><stop stop-color="${d}"/><stop offset="1" stop-color="${f}"/></linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>
      <pattern id="grain" width="43" height="37" patternUnits="userSpaceOnUse"><path d="M3 9l2-1m15 27l2-2m9-22l2 1m-4 17l3-1m-23 1l2 1" stroke="#fff0ef" stroke-width=".7" opacity=".27"/></pattern>
    </defs>
    <path fill="url(#sky-fill)" d="M0 0H1440V900H0Z"/>
    <ellipse cx="${scene==='october'?870:720}" cy="${daytime.has(scene)?560:452}" rx="660" ry="375" fill="url(#sunlight)"/>
    ${!daytime.has(scene) ? `<g fill="#fff0c8">${stars}</g>` : ''}
    ${scene==='aurora' ? aurora : ''}
    ${scene==='october' ? `<circle cx="870" cy="537" r="38" fill="#ffebbf" opacity=".86"/>` : ''}
    <g fill="#efc2dd" opacity=".15" filter="url(#soft)"><path d="M-10 517Q225 439 507 487T1080 513T1450 463Q1229 574 1062 557T496 516T-10 544Z"/><path d="M-40 333Q244 300 412 357T770 353T1223 337T1469 355L1469 391Q1285 366 1119 395T757 382T372 382T-40 367Z"/></g>
    ${['alps','aurora','tribute','gallery','gift','distance'].includes(scene) ? mountains : hill}
    ${['october','dawn','letter','book'].includes(scene) ? trees : ''}
    ${sprigs}
    <path fill="url(#grain)" d="M0 0H1440V900H0Z"/>
  </svg>`;
}
function catGraphic() {
  return `<svg viewBox="0 0 212 190" aria-hidden="true">
    <defs>
      <linearGradient id="fur" x2=".85" y2="1"><stop stop-color="#514153"/><stop offset=".45" stop-color="#2c2430"/><stop offset="1" stop-color="#16131e"/></linearGradient>
      <radialGradient id="cheek" cx=".58" cy=".42" r=".6"><stop stop-color="#574555"/><stop offset=".55" stop-color="#392d3d"/><stop offset="1" stop-color="#1d1724"/></radialGradient>
      <radialGradient id="iris" cx=".48" cy=".38" r=".72"><stop stop-color="#fff0a5"/><stop offset=".53" stop-color="#eab75b"/><stop offset="1" stop-color="#aa622a"/></radialGradient>
      <linearGradient id="scarf" x2=".5" y2="1"><stop stop-color="#ed656a"/><stop offset="1" stop-color="#872839"/></linearGradient>
    </defs>
    <ellipse cx="111" cy="168" rx="71" ry="10" fill="#211631" opacity=".39"/>
    <path class="tail" d="M87 150C56 172 27 152 30 131C31 115 48 114 49 123C50 129 38 129 40 139C43 151 64 152 83 135" fill="url(#fur)" stroke="#19131f" stroke-width="2"/>
    <g class="torso">
      <path d="M74 137Q74 111 94 104Q114 93 134 105Q156 119 146 152Q145 166 121 165H83Q61 162 74 137Z" fill="url(#fur)" stroke="#211827" stroke-width="2"/>
      <path d="M89 117Q80 130 82 144M131 113Q145 129 140 141M89 151Q108 138 112 147" fill="none" stroke="#887189" opacity=".32" stroke-width="2"/>
      <path class="paw-rest" d="M117 128Q123 128 126 139L128 155Q137 164 125 167H115Q106 167 106 161L112 147Z" fill="url(#fur)" stroke="#19131f" stroke-width="2"/>
      <path class="paw-raised" d="M128 130Q143 127 151 105Q149 92 158 89Q167 88 169 101Q166 124 149 138Q138 143 128 136Z" fill="url(#fur)" stroke="#211827" stroke-width="2"/>
      <path d="M90 149Q104 143 111 152Q117 161 110 166H89Q77 166 79 159Q81 152 90 149Z" fill="url(#fur)" stroke="#201726" stroke-width="2"/>
      <path d="M90 159l-1 5m8-6l-1 6m20-6l-1 6m8-6v5" stroke="#796279" opacity=".53"/>
    </g>
    <g class="scarf">
      <path d="M96 108Q69 111 56 131L44 129L51 133L44 137L57 136L50 142L62 138Q71 123 99 119Z" fill="url(#scarf)" stroke="#9d3044" stroke-width="1.4"/>
      <path d="M93 111Q68 119 64 139L52 140l9 3-7 4 11-1-3 5 9-5Q76 127 101 121Z" fill="url(#scarf)" stroke="#9d3044" stroke-width="1.2"/>
      <path d="M81 103Q101 117 136 104Q143 109 137 118Q112 131 85 118Q77 113 81 103Z" fill="url(#scarf)" stroke="#6e2638" stroke-width="1.8"/>
      <path d="M87 112Q111 124 136 111M65 131L82 120" stroke="#ff9190" fill="none" opacity=".63"/>
    </g>
    <g class="ear">
      <path d="M72 75Q64 56 71 32Q74 23 80 28Q92 36 102 61Z" fill="url(#fur)" stroke="#211625" stroke-width="2"/>
      <path d="M77 66Q72 50 76 37Q88 45 92 62Z" fill="#6e495b"/>
    </g>
    <path d="M121 59Q131 35 145 30Q152 28 152 40Q153 60 147 75Z" fill="url(#fur)" stroke="#211625" stroke-width="2"/>
    <path d="M130 61Q138 44 146 40Q149 55 141 67Z" fill="#735164"/>
    <path d="M73 72Q87 53 111 54Q138 53 150 72Q161 92 146 106Q133 117 107 116Q85 117 72 103Q58 89 73 72Z" fill="url(#cheek)" stroke="#231b28" stroke-width="2"/>
    <path d="M74 73Q89 58 110 58M76 99q5 8 18 12m39-48 10 8" fill="none" stroke="#95728c" opacity=".48" stroke-width="2"/>
    <g class="eyes">
      <path d="M76 83Q82 72 94 75Q104 77 105 89Q94 98 81 93Q77 91 76 83ZM116 89Q117 76 128 74Q139 73 145 82Q144 97 126 96Q120 95 116 89Z" fill="url(#iris)" stroke="#201724" stroke-width="2"/>
      <ellipse cx="92" cy="85" rx="4.6" ry="8" fill="#231823"/><ellipse cx="130" cy="85" rx="4.6" ry="8" fill="#231823"/>
      <circle cx="89" cy="81" r="2.4" fill="#fff9e7"/><circle cx="127" cy="81" r="2.4" fill="#fff9e7"/>
      <circle cx="96" cy="89" r="1" fill="#fff1b7"/><circle cx="135" cy="89" r="1" fill="#fff1b7"/>
    </g>
    <path class="squint" d="M77 87q11 9 23 1m19 0q12 8 23-1" fill="none" stroke="#ddba9b" stroke-width="2" stroke-linecap="round"/>
    <path d="M105 96Q110 93 115 96L111 100Q109 102 105 96Z" fill="#d18d97"/>
    <path d="M110 100q-2 6-7 4m7-4q2 6 7 4M89 100l-20-4m20 7-22 1m63-4 19-4m-19 7 21 1" stroke="#988291" opacity=".74" stroke-width="1" fill="none" stroke-linecap="round"/>
    <g class="prop" transform="translate(125 119) rotate(-13)"><rect width="37" height="24" rx="2" fill="#c09bdb" stroke="#6e4a85"/><path d="M1 2l17 13L36 2" fill="#e3c3ed" stroke="#9369ab"/><path d="M18 16q-9-5-4-8 4-2 4 1 4-4 6 0 2 3-6 7" fill="#a53658"/></g>
  </svg>`;
}
function lockGraphic() {
  return `<svg class="lock-art" viewBox="0 0 310 134" preserveAspectRatio="none" aria-hidden="true"><defs>
    <linearGradient id="lock-purple" x2=".74" y2="1"><stop stop-color="#d6a5eb"/><stop offset=".35" stop-color="#a46fbd"/><stop offset=".72" stop-color="#723f91"/><stop offset="1" stop-color="#562d70"/></linearGradient>
  </defs><path d="M155 132C133 121 15 89 8 50C0 5 93-13 155 24C217-13 310 5 302 50C295 89 177 121 155 132Z" fill="url(#lock-purple)" stroke="#793e8d" stroke-width="2"/>
  <path d="M155 123C112 108 23 80 17 50C11 15 96-1 155 32C214-1 299 15 293 50C287 80 198 108 155 123Z" fill="none" stroke="#f3c7fb" opacity=".55"/>
  <path d="M155 108l3 6 6 2-6 2-3 6-3-6-6-2 6-2Z" fill="#ffe6ae"/></svg>`;
}
function objectGraphic(kind) {
  if (kind==='envelope') return `<svg viewBox="0 0 220 138" class="object" aria-hidden="true"><path d="M12 24h196v101a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6Z" fill="#b48cd4" stroke="#734582" stroke-width="2"/><path d="M13 129l96-64 97 64" fill="#d4b5e6" stroke="#976db0" stroke-width="2"/><g class="flap"><path d="M12 25h196l-88 66q-11 8-22 0Z" fill="#e5c9f1" stroke="#a076b6" stroke-width="2"/><path d="M109 97q-27-16-16-27 10-9 16 2 8-12 18-2 10 12-18 27" fill="#a33e65" stroke="#75274e" stroke-width="2"/></g></svg>`;
  return `<svg viewBox="0 0 220 166" class="object" aria-hidden="true"><path d="M27 62l120 10 49-16v80l-51 20-118-13Z" fill="#8a5da6" stroke="#633e77" stroke-width="2"/><path d="M145 75v80l51-19V57Z" fill="#734689"/><path d="M76 69l22 2v81l-22-2Z" fill="#fff5ee"/><path d="M165 70l17-5v77l-17 7Z" fill="#e2cde9"/><g class="lid"><path d="M15 57l120-31 73 26-61 22Z" fill="#c9a0e4" stroke="#8a62a3" stroke-width="2"/><path d="M15 57l132 17 61-22v23l-62 24L15 80Z" fill="#9d72b8" stroke="#76508e" stroke-width="2"/><path d="M72 64l83-29 20 7-82 25v25l-21-3Z" fill="#fff5ed"/><path d="M102 54Q71 48 68 30Q66 12 83 19Q100 24 111 50Q139 6 155 26Q166 44 114 55Z" fill="#fcf0f3" stroke="#c09abb" stroke-width="2"/><path d="M111 49Q79 23 77 32Q75 43 111 52Q147 40 146 31Q140 25 111 49ZM110 53q-14 20-22 29l-17-6m40-23q15 16 33 22l11-10" fill="none" stroke="#bd93ba" stroke-width="2"/><ellipse cx="111" cy="51" rx="9" ry="6" fill="#fff5ed"/></g></svg>`;
}
function footprints() {
  return `<svg viewBox="0 0 92 31" aria-hidden="true"><defs><g id="print"><circle cx="4" cy="5" r="2"/><circle cx="9" cy="3" r="2"/><circle cx="14" cy="5" r="2"/><path d="M3 13q5-10 11 0 2 4-5 4-8 0-6-4"/></g></defs><g fill="currentColor"><use href="#print" x="2" y="12" opacity=".38"/><use href="#print" x="32" y="4" opacity=".64"/><use href="#print" x="62" y="10"/></g></svg>`;
}
function pairGraphic(embrace=false) {
  return `<svg class="pair ${embrace?'embrace':''}" viewBox="0 0 280 117" aria-hidden="true">
    <path d="M1 101q71-12 140-3 74 9 138-3" fill="none" stroke="#ffe1bc" opacity=".34" stroke-width="1.5"/>
    <g class="person left" fill="#261b39"><circle cx="68" cy="33" r="12"/><path d="M60 44h15q12 5 14 24l-9 8-3 26h-9l-2-22-2 22h-10l-1-37q0-15 7-21Z"/><path d="M74 51q8-3 12 6l18 13-3 6-21-10Z"/></g>
    <g class="person right" fill="#392342"><circle cx="211" cy="37" r="11"/><path d="M206 46q-10 2-12 15l-7 25h13l1 16h8l2-16h4l3 16h8l-2-17h10l-10-26q-4-13-12-13Z"/><path d="M216 36q4-14 11-1l3 24-9 3-4-18M200 54l-20 13-7 3 3 6 24-11Z"/></g>
    <path class="thread" d="M102 73C126 65 121 90 138 76S154 63 175 72" fill="none" stroke="#f18f9b" stroke-width="2.3" stroke-linecap="round"/>
    <path class="joined" d="M135 67q8 6 17-1" fill="none" stroke="#f18f9b" stroke-width="2.3" opacity="0"/>
  </svg>`;
}
function catConstellation() {
  const points='17,68 28,50 38,48 40,31 39,15 53,23 65,23 80,13 80,32 88,45 80,55 86,66 75,74 45,74 29,77 17,68';
  return `<svg class="tracer-cat" viewBox="0 0 106 89" role="img" aria-label="Constelación de una gatita"><polyline points="${points}" fill="none" stroke="#fedf99" stroke-width=".65"/>${points.split(' ').map(p=>{const [x,y]=p.split(',');return `<circle cx="${x}" cy="${y}" r="1.55" fill="#ffe9aa"/>`;}).join('')}<circle cx="57" cy="42" r="1.3" fill="#ffe9aa"/><circle cx="72" cy="41" r="1.3" fill="#ffe9aa"/></svg>`;
}
export {stableRandom, backdrop, catGraphic, lockGraphic, objectGraphic, footprints, pairGraphic, catConstellation};

