// Accesorios originales en SVG, dibujados sobre los puntos de anclaje del cuerpo
// (cabeza ~ y 52, cara = línea de ojos y 128, "cuello" = unión cara-barriga y ~180,
// manos = delante de la barriga ~ y 215). Usan el mismo contorno (#291D19, 4.5)
// que el cuerpo y las patitas toman el color del aspecto, para que formen parte
// del personaje y no parezcan pegatinas.

export type Slot = 'head' | 'face' | 'neck' | 'hand';
const O = '#291D19';
const st = `stroke="${O}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"`;
const thin = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
/** Sombra suave de contacto sobre el pelaje. */
const contact = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${O}" opacity=".13"/>`;
/** Patita que agarra un objeto (color del aspecto). */
const paw = (x: number, y: number, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">
    <ellipse rx="16.5" ry="13" style="fill:var(--shade,#88695D)" ${st}/>
    <path d="M-5.5 -11.5 v5.5 M3.5 -12 v5.5" stroke="${O}" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>
    <ellipse cx="-4" cy="4" rx="6" ry="3.2" fill="#fff" opacity=".14"/>
  </g>`;


/** Puntos a lo largo de la curva del cuello (misma que el collar). */
const neckPts = (n: number, y0 = 176, sag = 26, x0 = 52, x1 = 248) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + sag * 4 * t * (1 - t);
    return [x, y] as const;
  });
const spiral = (cx: number, cy: number, R: number, turns = 3) =>
  Array.from({ length: turns * 24 + 1 }, (_, i) => {
    const t = i / (turns * 24);
    const a = t * turns * 2 * Math.PI;
    return `${(cx + Math.cos(a) * R * t).toFixed(1)},${(cy + Math.sin(a) * R * t).toFixed(1)}`;
  }).join(' ');
const flower = (x: number, y: number, r: number, petal: string, mid = '#F5B82E') =>
  `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="${-r}" rx="${r * 0.72}" ry="${r}" transform="rotate(${a})" fill="${petal}" stroke="${O}" stroke-width="2.4"/>`).join('')}<circle r="${r * 0.55}" fill="${mid}" stroke="${O}" stroke-width="2.4"/></g>`;
const star = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
const heart = (cx: number, cy: number, w: number) => {
  const k = w / 40;
  const P = (x: number, y: number) => `${(cx + x * k).toFixed(1)} ${(cy + y * k).toFixed(1)}`;
  return `M${P(0, -10)} C${P(-6, -24)} ${P(-30, -24)} ${P(-30, -4)} C${P(-30, 12)} ${P(-10, 22)} ${P(0, 30)} C${P(10, 22)} ${P(30, 12)} ${P(30, -4)} C${P(30, -24)} ${P(6, -24)} ${P(0, -10)}Z`;
};

const SVG: Record<string, { slot: Slot; svg: string }> = {
  'head-gorra': {
    slot: 'head',
    svg: `<path d="M196 70 Q238 64 254 80 Q224 88 192 82Z" fill="#C9443A" ${st}/>
      <path d="M98 76 Q100 22 150 20 Q200 22 202 76 Q150 62 98 76Z" fill="#E2574C" ${st}/>
      <path d="M150 22 L150 64" stroke="#B83C33" stroke-width="3"/>
      <circle cx="150" cy="20" r="6" fill="#E2574C" ${st}/>`,
  },
  'head-lazo': {
    slot: 'head',
    svg: `<path d="M190 58 L160 40 Q152 58 160 76Z" fill="#F27FA7" ${st}/>
      <path d="M190 58 L220 40 Q228 58 220 76Z" fill="#F27FA7" ${st}/>
      <circle cx="190" cy="58" r="8" fill="#E25F8C" ${st}/>`,
  },
  'head-gorro': {
    slot: 'head',
    svg: `<path d="M96 80 Q96 18 150 14 Q204 18 204 80Z" fill="#5DA9E9" ${st}/>
      <path d="M112 30 Q118 50 118 74 M134 18 Q136 46 136 72 M166 18 Q164 46 164 72 M188 30 Q182 50 182 74" stroke="#4A93D3" stroke-width="3" fill="none"/>
      <path d="M90 68 Q150 52 210 68 L210 88 Q150 72 90 88Z" fill="#3E86C6" ${st}/>
      <circle cx="150" cy="10" r="14" fill="#F4EDE5" ${st}/>`,
  },
  'head-chistera': {
    slot: 'head',
    svg: `<path d="M118 60 L116 -6 Q150 -14 184 -6 L182 60 Q150 66 118 60Z" fill="#2B2B33" ${st}/>
      <path d="M117 46 Q150 52 183 46 L183 34 Q150 40 117 34Z" fill="#D94A4A"/>
      <path d="M88 64 Q150 44 212 64 Q150 80 88 64Z" fill="#2B2B33" ${st}/>
      <path d="M126 4 Q128 30 126 52" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>`,
  },
  'head-corona': {
    slot: 'head',
    svg: `<path d="M108 64 L106 14 L130 38 L150 4 L170 38 L194 14 L192 64 Q150 72 108 64Z" fill="#F2C94C" ${st}/>
      <circle cx="150" cy="50" r="7" fill="#E04F5F" ${st}/>
      <circle cx="126" cy="54" r="5" fill="#4A90E2" ${st}/>
      <circle cx="174" cy="54" r="5" fill="#3DBE7A" ${st}/>
      <path d="M116 22 L118 56" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`,
  },
  'head-boina': {
    slot: 'head',
    svg: `${contact(154, 70, 60, 7)}
      <path d="M94 70 Q86 42 126 31 Q172 20 210 35 Q232 46 223 62 Q214 75 188 72 Q140 66 94 70Z" fill="#9B3246" ${st}/>
      <path d="M100 66 Q150 58 216 66" stroke="#7A2333" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M114 44 Q142 31 176 31" stroke="#fff" stroke-opacity=".22" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M152 27 q1 -9 9 -11" fill="none" ${st}/>`,
  },
  'head-flor': {
    slot: 'head',
    svg: `<path d="M196 74 q-14 2 -20 -8 q12 -6 20 8z" fill="#6BBF59" ${thin}/>
      <g transform="translate(206 60) scale(1.3)">
        ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-10" rx="7.5" ry="10.5" transform="rotate(${a})" fill="#F7B6C8" ${thin}/>`).join('')}
        <circle r="6.5" fill="#F5B82E" ${thin}/>
        <circle cx="-2" cy="-2" r="2" fill="#fff" opacity=".6"/>
      </g>`,
  },
  'head-chef': {
    slot: 'head',
    svg: `${contact(150, 74, 46, 6)}
      <path d="M108 54 C90 46 92 14 116 14 C118 -6 146 -13 156 2 C168 -11 197 -3 193 18 C211 20 211 47 192 54 Q150 46 108 54Z" fill="#FFFFFF" ${st}/>
      <path d="M134 46 Q131 31 136 18 M166 46 Q169 31 164 18" stroke="#DCD5CC" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M106 74 Q150 63 194 74 L192 52 Q150 43 108 52Z" fill="#F6F2EC" ${st}/>`,
  },
  'face-gafas': {
    slot: 'face',
    svg: `<g fill="rgba(255,255,255,.10)" stroke="#2A2A2A" stroke-width="6">
      <circle cx="115" cy="128" r="36.5"/><circle cx="185" cy="128" r="36.5"/></g>
      <path d="M147 118 Q150 112 153 118 M77 120 L48 110 M223 120 L252 110" stroke="#2A2A2A" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  'face-bigote': {
    slot: 'face',
    svg: `<path d="M150 155 C140 146 122 148 114 160 C124 157 134 162 150 159 C166 162 176 157 186 160 C178 148 160 146 150 155Z" fill="#3A2A24" ${st}/>`,
  },
  'face-gafas-sol': {
    slot: 'face',
    svg: `<path d="M74 104 Q114 92 148 104 Q150 156 114 162 Q76 156 74 104Z" fill="#1C1C26" ${st}/>
      <path d="M226 104 Q186 92 152 104 Q150 156 186 162 Q224 156 226 104Z" fill="#1C1C26" ${st}/>
      <path d="M90 116 L104 116 M196 116 L210 116" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
      <path d="M74 106 L48 100 M226 106 L252 100" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`,
  },
  'face-monoculo': {
    slot: 'face',
    svg: `<circle cx="185" cy="128" r="36.5" fill="rgba(255,255,255,.14)" stroke="#D4A63A" stroke-width="6"/>
      <path d="M221 144 Q242 184 214 220" stroke="#D4A63A" stroke-width="3" stroke-dasharray="4 4" fill="none"/>`,
  },
  'neck-pajarita': {
    slot: 'neck',
    svg: `<path d="M150 186 L120 170 Q112 186 120 202Z" fill="#D94A4A" ${st}/>
      <path d="M150 186 L180 170 Q188 186 180 202Z" fill="#D94A4A" ${st}/>
      <rect x="141" y="177" width="18" height="18" rx="6" fill="#B83A3A" ${st}/>`,
  },
  'neck-bufanda': {
    slot: 'neck',
    svg: `<path d="M196 190 L208 240 L232 234 L224 184Z" fill="#E2574C" ${st}/>
      <path d="M44 168 Q150 202 256 168 L258 190 Q150 226 42 190Z" fill="#E2574C" ${st}/>
      <path d="M88 184 L86 204 M120 192 L119 213 M150 194 L150 216 M180 192 L181 213 M212 184 L214 204" stroke="#F4EDE5" stroke-width="5" stroke-linecap="round"/>`,
  },
  'neck-collar': {
    slot: 'neck',
    svg: `<path d="M50 174 Q150 202 250 174 L251 186 Q150 214 49 186Z" fill="#D64545" ${st}/>
      <circle cx="150" cy="208" r="12" fill="#F2C94C" ${st}/>
      <path d="M144 212 L156 212" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`,
  },
  'neck-panuelo': {
    slot: 'neck',
    svg: `<path d="M104 194 Q150 211 196 194 L150 244 Z" fill="#2F8F8A" ${st}/>
      <g fill="#F4EDE5" opacity=".9"><circle cx="138" cy="208" r="3"/><circle cx="162" cy="208" r="3"/><circle cx="150" cy="222" r="3"/><circle cx="126" cy="200" r="2.4"/><circle cx="174" cy="200" r="2.4"/></g>
      <path d="M58 176 Q150 207 242 176 L240 192 Q150 223 60 192Z" fill="#37A39D" ${st}/>
      <path d="M236 182 q16 -2 20 10 q-14 4 -20 -10z M236 184 q10 10 4 22 q-10 -6 -4 -22z" fill="#2F8F8A" ${thin}/>`,
  },
  'hand-libro': {
    slot: 'hand',
    svg: `${contact(150, 252, 56, 6)}
      <g transform="translate(150 222) rotate(-5) scale(1.1) translate(-150 -222)">
        <rect x="106" y="193" width="98" height="64" rx="5" fill="#FBF6EA" ${st}/>
        <path d="M200 200 v52 M196 197 v58" stroke="#D9CFBE" stroke-width="1.6"/>
        <rect x="98" y="188" width="100" height="66" rx="6" fill="#26385F" ${st}/>
        <path d="M112 190.5 v61" stroke="#1A2745" stroke-width="5"/>
        <rect x="117" y="195" width="75" height="52" rx="3" fill="none" stroke="#E2B44C" stroke-width="1.7"/>
        <circle cx="154.5" cy="211" r="6.5" fill="none" stroke="#E2B44C" stroke-width="1.7"/>
        <path d="M150 211 h9 M154.5 206.5 v9" stroke="#E2B44C" stroke-width="1.4"/>
        <text x="154.5" y="231" text-anchor="middle" textLength="66" lengthAdjust="spacingAndGlyphs" font-family="Georgia, 'Times New Roman', serif" font-size="8.4" font-weight="700" fill="#E2B44C">CONSTITUCIONAL</text>
        <path d="M134 237 h41" stroke="#E2B44C" stroke-width="1.2"/>
        <path d="M104 194 Q140 190 192 192" stroke="#fff" stroke-opacity=".16" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g>
      ${paw(96, 230, -18)}${paw(205, 213, 22)}`,
  },
  'hand-trompeta': {
    slot: 'hand',
    svg: `${contact(160, 250, 70, 6)}
      <g transform="rotate(-12 162 214)">
        <rect x="118" y="214" width="70" height="22" rx="11" fill="none" stroke="${O}" stroke-width="11"/>
        <rect x="118" y="214" width="70" height="22" rx="11" fill="none" stroke="#E9B949" stroke-width="4.5"/>
        <rect x="80" y="208.5" width="122" height="8" rx="4" fill="#E9B949" ${thin}/>
        <path d="M86 210.5 h110" stroke="#FBE6A6" stroke-width="2" stroke-linecap="round"/>
        <path d="M74 205 q8 7.5 0 15 q-5 -7.5 0 -15z" fill="#D9A43A" ${thin}/>
        ${[134, 149, 164].map((x) => `<rect x="${x}" y="192" width="10" height="20" rx="2" fill="#E9B949" ${thin}/><rect x="${x + 2.5}" y="183" width="5" height="9" fill="#D9A43A" stroke="${O}" stroke-width="2.5"/><ellipse cx="${x + 5}" cy="182" rx="5" ry="3.2" fill="#F4EDE5" stroke="${O}" stroke-width="2.5"/>`).join('')}
        <path d="M198 208 C216 206.5 234 195 250 182 L250 242 C234 229 216 218.5 198 216.5Z" fill="#E9B949" ${thin}/>
        <path d="M206 210 C222 208 236 200 246 192" stroke="#FBE6A6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="250" cy="212" rx="7" ry="30" fill="#C89A2E" ${thin}/>
        <ellipse cx="251" cy="212" rx="3" ry="22" fill="#8A6414"/>
      </g>
      ${paw(108, 222, -12)}${paw(160, 240, 4)}`,
  },
  // ---------- Cabeza ----------
  'head-fiesta': {
    slot: 'head',
    svg: `${contact(150, 66, 34, 5)}
      <g transform="rotate(10 150 64)">
        <path d="M118 66 L150 -18 L182 66 Q150 74 118 66Z" fill="#7DC4F0" ${st}/>
        <path d="M131 32 L169 32 M124 50 L176 50 M139 12 L161 12" stroke="#F27FA7" stroke-width="7" stroke-linecap="round"/>
        <path d="M118 66 L150 -18 L182 66 Q150 74 118 66Z" fill="none" ${st}/>
        <circle cx="150" cy="-22" r="10" fill="#F5D04C" ${st}/>
      </g>`,
  },
  'head-vaquero': {
    slot: 'head',
    svg: `${contact(150, 72, 70, 7)}
      <path d="M112 60 C108 20 126 6 140 16 Q150 24 160 16 C174 6 192 20 188 60Z" fill="#B07A48" ${st}/>
      <path d="M112 50 Q150 58 188 50 L189 60 Q150 68 111 60Z" fill="#6B4425"/>
      <path d="M60 52 Q70 76 150 74 Q230 76 240 52 Q226 62 150 60 Q74 62 60 52Z" fill="#C08A55" ${st}/>
      <path d="M124 26 Q126 40 124 50" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/>`,
  },
  'head-pirata': {
    slot: 'head',
    svg: `${contact(150, 72, 62, 7)}
      <path d="M82 66 Q96 18 150 14 Q204 18 218 66 Q190 52 150 58 Q110 52 82 66Z" fill="#2B2B33" ${st}/>
      <path d="M86 62 Q110 50 150 54 Q190 50 214 62" stroke="#E2B44C" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="34" r="9" fill="#F4EDE5" stroke="${O}" stroke-width="2.5"/>
      <circle cx="146.5" cy="33" r="2" fill="${O}"/><circle cx="153.5" cy="33" r="2" fill="${O}"/>
      <path d="M138 48 L162 40 M138 40 L162 48" stroke="#F4EDE5" stroke-width="4" stroke-linecap="round"/>`,
  },
  'head-tiara': {
    slot: 'head',
    svg: `<path d="M104 70 Q150 50 196 70" stroke="${O}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M104 70 Q150 50 196 70" stroke="#D9DEE6" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M126 60 L132 44 L140 56 L150 30 L160 56 L168 44 L174 60" fill="#E8ECF2" ${thin}/>
      <path d="${'M150 33 L157 43 L150 53 L143 43Z'}" fill="#F27FA7" stroke="${O}" stroke-width="2.4"/>
      <circle cx="132" cy="50" r="3.5" fill="#7DC4F0" stroke="${O}" stroke-width="2"/><circle cx="168" cy="50" r="3.5" fill="#7DC4F0" stroke="${O}" stroke-width="2"/>`,
  },
  'head-halo': {
    slot: 'head',
    svg: `<g class="acc-float"><ellipse cx="150" cy="14" rx="46" ry="11" fill="none" stroke="${O}" stroke-width="11"/>
      <ellipse cx="150" cy="14" rx="46" ry="11" fill="none" stroke="#F7D35C" stroke-width="5.5"/>
      <path d="M118 8 Q134 4 150 4" stroke="#FFF3B8" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`,
  },
  'head-vikingo': {
    slot: 'head',
    svg: `<path d="M106 50 Q86 46 74 24 Q70 8 78 -2 Q84 22 108 30Z" fill="#F4EDE5" ${st}/>
      <path d="M194 50 Q214 46 226 24 Q230 8 222 -2 Q216 22 192 30Z" fill="#F4EDE5" ${st}/>
      <path d="M100 74 Q98 20 150 16 Q202 20 200 74 Q150 64 100 74Z" fill="#9AA3AE" ${st}/>
      <path d="M100 74 Q150 62 200 74 L200 62 Q150 50 100 62Z" fill="#C79A4A" ${st}/>
      <path d="M150 18 L150 58" stroke="#7D8691" stroke-width="5"/>
      ${[116, 134, 166, 184].map((x) => `<circle cx="${x}" cy="${x < 150 ? 66 - (x - 116) * 0.25 : 66 - (184 - x) * 0.25}" r="2.6" fill="#8A6414"/>`).join('')}
      <path d="M118 32 Q124 26 132 24" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  'head-papanoel': {
    slot: 'head',
    svg: `${contact(150, 72, 56, 7)}
      <path d="M102 66 Q104 14 150 10 Q196 8 226 40 Q236 54 232 76 Q222 52 196 44 Q198 56 198 66Z" fill="#D9413B" ${st}/>
      <circle cx="232" cy="80" r="13" fill="#FFFFFF" ${st}/>
      <path d="M94 74 Q150 54 206 74 L206 58 Q150 40 94 58Z" fill="#FFFFFF" ${st}/>
      <path d="M126 22 Q118 34 118 50" stroke="#fff" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  'head-helice': {
    slot: 'head',
    svg: `${contact(150, 72, 52, 6)}
      <path d="M100 74 Q98 22 150 18 Q202 22 200 74 Q150 64 100 74Z" fill="#F5D04C" ${st}/>
      <path d="M150 20 Q128 40 124 70 M150 20 Q172 40 176 70" stroke="${O}" stroke-width="3" fill="none"/>
      <path d="M150 20 Q140 44 140 68 Q150 66 160 68 Q160 44 150 20Z" fill="#E2574C"/>
      <path d="M100 74 Q98 22 150 18 Q202 22 200 74 Q150 64 100 74Z" fill="none" ${st}/>
      <rect x="147" y="2" width="6" height="18" rx="3" fill="#9AA3AE" ${thin}/>
      <g class="acc-spin"><path d="M150 2 Q120 -10 104 2 Q120 10 150 2Z M150 2 Q180 -10 196 2 Q180 10 150 2Z" fill="#5DA9E9" ${thin}/></g>
      <circle cx="150" cy="2" r="5" fill="#E2574C" ${thin}/>`,
  },
  'head-corona-flores': {
    slot: 'head',
    svg: `<path d="M100 68 Q150 40 200 68" stroke="#6BBF59" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M100 68 Q150 40 200 68" stroke="${O}" stroke-width="2" fill="none" stroke-dasharray="3 9"/>
      ${[[104, 64, '#F7B6C8'], [124, 54, '#FFFFFF'], [150, 49, '#F27FA7'], [176, 54, '#FFFFFF'], [196, 64, '#B6A2DE']].map(([x, y, c]) => flower(x as number, y as number, 9, c as string)).join('')}`,
  },
  'head-conejo': {
    slot: 'head',
    svg: `<path d="M112 62 C96 30 94 -18 112 -26 C130 -30 134 20 130 58Z" fill="#FFFFFF" ${st}/>
      <path d="M114 48 C106 22 106 -10 113 -16 C121 -14 124 20 122 48Z" fill="#F7B6C8"/>
      <path d="M188 62 C204 30 206 -18 188 -26 C170 -30 166 20 170 58Z" fill="#FFFFFF" ${st}/>
      <path d="M186 48 C194 22 194 -10 187 -16 C179 -14 176 20 178 48Z" fill="#F7B6C8"/>
      <path d="M96 74 Q150 46 204 74" stroke="${O}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M96 74 Q150 46 204 74" stroke="#F27FA7" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  // ---------- Cara ----------
  'face-corazon': {
    slot: 'face',
    svg: `<path d="${heart(115, 124, 80)}" fill="#F27FA7" fill-opacity=".38" stroke="#E0457E" stroke-width="6" stroke-linejoin="round"/>
      <path d="${heart(185, 124, 80)}" fill="#F27FA7" fill-opacity=".38" stroke="#E0457E" stroke-width="6" stroke-linejoin="round"/>
      <path d="M146 116 Q150 110 154 116 M77 114 L48 106 M223 114 L252 106" stroke="#E0457E" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  'face-antifaz': {
    slot: 'face',
    svg: `<path fill-rule="evenodd" d="M62 112 Q100 88 150 108 Q200 88 238 112 Q246 150 214 160 Q180 168 150 146 Q120 168 86 160 Q54 150 62 112Z M115 98 a30 30 0 1 0 0.1 0Z M185 98 a30 30 0 1 0 0.1 0Z" fill="#2B2B33" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M62 116 L40 104 M238 116 L260 104" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`,
  },
  'face-3d': {
    slot: 'face',
    svg: `<rect x="76" y="96" width="78" height="62" rx="10" fill="#fff" ${st}/>
      <rect x="146" y="96" width="78" height="62" rx="10" fill="#fff" ${st}/>
      <rect x="84" y="104" width="62" height="46" rx="6" fill="#E2453A" fill-opacity=".55"/>
      <rect x="154" y="104" width="62" height="46" rx="6" fill="#2E8BE6" fill-opacity=".55"/>
      <path d="M76 108 L48 100 M224 108 L252 100" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`,
  },
  'face-estrella': {
    slot: 'face',
    svg: `<polygon points="${star(115, 128, 44, 24)}" fill="#F5D04C" fill-opacity=".35" stroke="#E2A72A" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="${star(185, 128, 44, 24)}" fill="#F5D04C" fill-opacity=".35" stroke="#E2A72A" stroke-width="6" stroke-linejoin="round"/>
      <path d="M146 118 Q150 112 154 118" stroke="#E2A72A" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  'face-buceo': {
    slot: 'face',
    svg: `<path d="M44 120 Q150 100 256 120" stroke="#2F8F8A" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M44 120 Q150 100 256 120" stroke="${O}" stroke-width="2" fill="none" opacity=".4"/>
      <path d="M70 100 Q150 80 230 100 Q240 140 214 164 Q182 176 150 160 Q118 176 86 164 Q60 140 70 100Z" fill="#9FDDF2" fill-opacity=".35" stroke="#F5D04C" stroke-width="7" stroke-linejoin="round"/>
      <path d="M70 100 Q150 80 230 100 Q240 140 214 164 Q182 176 150 160 Q118 176 86 164 Q60 140 70 100Z" fill="none" stroke="${O}" stroke-width="2.5"/>
      <path d="M86 108 Q100 100 116 100" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  // ---------- Cuello ----------
  'neck-perlas': {
    slot: 'neck',
    svg: `${neckPts(17, 178, 30).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.2" fill="#FBF7F1" stroke="${O}" stroke-width="2.6"/><circle cx="${(x - 2).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="1.8" fill="#fff"/>`).join('')}`,
  },
  'neck-medalla': {
    slot: 'neck',
    svg: `<path d="M88 178 L140 214 L150 204 L106 172Z M212 178 L160 214 L150 204 L194 172Z" fill="#2E6FD0" ${thin}/>
      <path d="M100 176 L146 208 M200 176 L154 208" stroke="#F4EDE5" stroke-width="3"/>
      <circle cx="150" cy="226" r="17" fill="#F2C94C" ${st}/>
      <polygon points="${star(150, 226, 9, 4)}" fill="#D9A42A"/>
      <path d="M140 216 Q146 212 152 212" stroke="#FFF3B8" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  },
  'neck-corbata': {
    slot: 'neck',
    svg: `<path d="M140 186 L160 186 L156 198 L144 198Z" fill="#2E6FD0" ${st}/>
      <path d="M144 198 L156 198 L166 238 L150 252 L134 238Z" fill="#3B82E6" ${st}/>
      <path d="M140 214 L160 206 M137 228 L163 218 M138 242 L162 232" stroke="#9CC5FF" stroke-width="3" stroke-linecap="round"/>
`,
  },
  'neck-hawaiano': {
    slot: 'neck',
    svg: `${neckPts(11, 178, 32).map(([x, y], i) => flower(x, y, 8.5, ['#F27FA7', '#F5D04C', '#FFFFFF', '#F2914C'][i % 4], i % 4 === 1 ? '#E2574C' : '#F5B82E')).join('')}`,
  },
  'neck-babero': {
    slot: 'neck',
    svg: `<path d="M92 184 Q150 202 208 184 Q214 238 150 246 Q86 238 92 184Z" fill="#FFFFFF" ${st}/>
      <path d="M100 192 Q150 208 200 192 Q204 232 150 238 Q96 232 100 192Z" fill="none" stroke="#7DC4F0" stroke-width="3" stroke-dasharray="6 5"/>
      <path d="${heart(150, 216, 22)}" fill="#F27FA7" stroke="${O}" stroke-width="2"/>
      <path d="M70 176 Q150 200 230 176" stroke="#7DC4F0" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  },
  'neck-cadena': {
    slot: 'neck',
    svg: `${neckPts(14, 180, 28, 64, 236).map(([x, y], i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${i % 2 ? 7 : 5}" ry="${i % 2 ? 4.5 : 6}" fill="none" stroke="${O}" stroke-width="5.5"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${i % 2 ? 7 : 5}" ry="${i % 2 ? 4.5 : 6}" fill="none" stroke="#F2C94C" stroke-width="2.6"/>`).join('')}
      <path d="M150 210 L164 222 L150 240 L136 222Z" fill="#9FDDF2" ${thin}/><path d="M142 222 L150 214" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  },
  // ---------- En las manos ----------
  'hand-piruleta': {
    slot: 'hand',
    svg: `<g class="acc-sway">
        <rect x="231" y="96" width="7" height="118" rx="3.5" fill="#FBF6EA" ${thin}/>
        <circle cx="235" cy="76" r="30" fill="#F27FA7" ${st}/>
        <polyline points="${spiral(235, 76, 24)}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="221" cy="60" rx="6" ry="9" transform="rotate(-30 221 60)" fill="#fff" opacity=".5"/>
      </g>${paw(234, 214, 16)}`,
  },
  'hand-varita': {
    slot: 'hand',
    svg: `<g class="acc-sway">
        <path d="M206 214 L236 120" stroke="${O}" stroke-width="10" stroke-linecap="round"/>
        <path d="M206 214 L236 120" stroke="#6B4FA8" stroke-width="5" stroke-linecap="round"/>
        <polygon points="${star(240, 106, 24, 11)}" fill="#F5D04C" ${st}/>
        <path d="M262 82 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3Z M214 86 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2Z" fill="#fff" class="pet-sparkles"/>
      </g>${paw(203, 214, 16)}`,
  },
  'hand-ramo': {
    slot: 'hand',
    svg: `${contact(200, 250, 40, 5)}<g transform="translate(30 14)">
      <path d="M182 230 L196 150 M190 230 L214 156 M198 232 L232 168 M186 232 L176 160" stroke="#4E9A3E" stroke-width="4" stroke-linecap="round"/>
      ${flower(196, 146, 13, '#F27FA7')}${flower(220, 156, 12, '#FFFFFF')}${flower(236, 176, 11, '#B6A2DE')}${flower(174, 158, 11, '#F5D04C', '#E2574C')}
      <path d="M170 210 L214 206 L204 250 L184 250Z" fill="#F7E7C9" ${st}/>
      <path d="M172 222 Q192 230 212 218" stroke="#E2574C" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${paw(194, 232, 8)}</g>`,
  },
  'hand-helado': {
    slot: 'hand',
    svg: `<g class="acc-sway">
        <path d="M216 140 L256 140 L236 214Z" fill="#E7B36A" ${st}/>
        <path d="M222 152 L246 176 M228 140 L250 162 M250 152 L228 176 M244 140 L222 162" stroke="#B9823E" stroke-width="2.5"/>
        <circle cx="236" cy="128" r="21" fill="#F7B6C8" ${st}/>
        <circle cx="236" cy="100" r="17" fill="#8C5A3C" ${st}/>
        <circle cx="236" cy="78" r="7" fill="#D9413B" ${thin}/>
        <path d="M229 114 Q225 122 229 130" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g>${paw(234, 214, 16)}`,
  },
  'hand-ukelele': {
    slot: 'hand',
    svg: `${contact(150, 252, 60, 6)}
      <g transform="rotate(-28 150 214)">
        <rect x="170" y="206" width="90" height="12" rx="3" fill="#8C5A3C" ${thin}/>
        <rect x="252" y="200" width="22" height="24" rx="5" fill="#6B4425" ${thin}/>
        <path d="M100 212 C100 190 122 186 136 196 C146 188 172 192 172 212 C172 232 146 236 136 228 C122 238 100 234 100 212Z" fill="#E7A35A" ${st}/>
        <circle cx="146" cy="212" r="8" fill="#5B3319" ${thin}/>
        <path d="M112 212 H262" stroke="#FBF6EA" stroke-width="1.3"/><path d="M112 208 H262 M112 216 H262" stroke="#FBF6EA" stroke-width="1" opacity=".7"/>
        <rect x="112" y="204" width="6" height="16" rx="2" fill="#5B3319"/>
      </g>
      ${paw(118, 230, -14)}${paw(196, 196, 18)}`,
  },
  'hand-globo': {
    slot: 'hand',
    svg: `<g class="acc-sway">
        <path d="M204 206 C222 176 236 130 254 62" stroke="${O}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M249 66 L254 58 L259 66Z" fill="#C9443A" ${thin}/>
        <ellipse cx="254" cy="26" rx="27" ry="32" fill="#E85A4F" ${st}/>
        <ellipse cx="243" cy="13" rx="6" ry="10" transform="rotate(-20 243 13)" fill="#fff" opacity=".45"/>
      </g>
      ${paw(203, 214, 16)}`,
  },
};

export function accessorySVG(id: string | null | undefined): string {
  if (!id) return '';
  return SVG[id]?.svg ?? '';
}

export function accessorySlot(id: string): Slot | undefined {
  return SVG[id]?.slot;
}

/** Recorte del viewBox para mostrar un accesorio suelto en la tienda. */
export const SLOT_PREVIEW: Record<Slot, string> = {
  head: '80 -20 180 110',
  face: '40 84 220 90',
  neck: '30 150 240 100',
  hand: '60 170 210 95',
};
const ITEM_PREVIEW: Record<string, string> = {
  'hand-globo': '170 -12 110 240',
  'head-chef': '84 -20 132 104',
  'head-fiesta': '96 -40 120 120',
  'head-conejo': '80 -36 140 120',
  'head-helice': '90 -16 120 96',
  'head-vikingo': '60 -10 180 94',
  'head-papanoel': '86 -4 162 104',
  'head-halo': '90 -10 120 40',
  'neck-medalla': '80 160 140 90',
  'neck-corbata': '100 168 100 90',
  'neck-babero': '60 164 180 90',
  'hand-piruleta': '180 36 110 200',
  'hand-varita': '170 70 120 170',
  'hand-ramo': '180 140 110 130',
  'hand-helado': '190 60 90 170',
};

/** viewBox para la miniatura de un accesorio. */
export function accessoryPreviewBox(id: string): string {
  return ITEM_PREVIEW[id] ?? SLOT_PREVIEW[accessorySlot(id) ?? 'head'];
}
