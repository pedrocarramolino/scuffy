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
};

/** viewBox para la miniatura de un accesorio. */
export function accessoryPreviewBox(id: string): string {
  return ITEM_PREVIEW[id] ?? SLOT_PREVIEW[accessorySlot(id) ?? 'head'];
}
