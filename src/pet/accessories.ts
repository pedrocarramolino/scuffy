// Accesorios originales en SVG, dibujados sobre los puntos de anclaje del cuerpo
// (cabeza ~ y 52, cara = línea de ojos y 128, "cuello" = unión cara-barriga y ~180).

export type Slot = 'head' | 'face' | 'neck';
const O = '#291D19';
const st = `stroke="${O}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"`;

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
  'face-gafas': {
    slot: 'face',
    svg: `<g fill="rgba(255,255,255,.10)" stroke="#2A2A2A" stroke-width="6">
      <circle cx="115" cy="128" r="35"/><circle cx="185" cy="128" r="35"/></g>
      <path d="M146 120 Q150 113 154 120 M80 120 L50 110 M220 120 L250 110" stroke="#2A2A2A" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  'face-bigote': {
    slot: 'face',
    svg: `<path d="M150 155 C140 146 122 148 114 160 C124 157 134 162 150 159 C166 162 176 157 186 160 C178 148 160 146 150 155Z" fill="#3A2A24" ${st}/>`,
  },
  'face-gafas-sol': {
    slot: 'face',
    svg: `<path d="M78 110 Q115 100 148 110 Q148 148 115 152 Q80 148 78 110Z" fill="#1C1C26" ${st}/>
      <path d="M222 110 Q185 100 152 110 Q152 148 185 152 Q220 148 222 110Z" fill="#1C1C26" ${st}/>
      <path d="M90 116 L104 116 M196 116 L210 116" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
      <path d="M78 112 L50 104 M222 112 L250 104" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`,
  },
  'face-monoculo': {
    slot: 'face',
    svg: `<circle cx="185" cy="128" r="35" fill="rgba(255,255,255,.14)" stroke="#D4A63A" stroke-width="6"/>
      <path d="M218 142 Q240 184 214 220" stroke="#D4A63A" stroke-width="3" stroke-dasharray="4 4" fill="none"/>`,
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
};
