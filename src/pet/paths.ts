// Geometría base de Scuffy (viewBox 0 -36 320 300). Compartida entre el SVG y el
// dibujo en Canvas de los minijuegos, para que sea siempre el mismo personaje.

export const BODY =
  'M150 52 C214 52 258 98 272 162 C282 208 270 246 226 248 L74 248 C30 246 18 208 28 162 C42 98 86 52 150 52 Z';
export const EAR_OUT = 'M66 108 Q58 48 88 26 Q114 34 134 62 Z';
export const EAR_IN = 'M81 92 Q79 57 92 43 Q108 51 120 66 Z';
export const TAIL =
  'M232 236 C276 240 304 212 302 176 C301 154 282 146 270 156 C262 163 266 172 270 180 C276 202 262 216 232 214 Z';
export const TAIL_STRIPES = ['M262 202 L262 246', 'M270 194 L300 222', 'M274 176 L310 176'];
export const EYE_L = { cx: 115, cy: 128 };
export const EYE_R = { cx: 185, cy: 128 };
export const EYE_R_SIZE = 32;
export const MASK_L = { cx: 107, cy: 132, rx: 51, ry: 35, rot: -10 };
// Los iris miran un poco hacia dentro, como en el dibujo de referencia.
export const IRIS_IN = 5.5;
export const IRIS_R = 23;
export const PUPIL_R = 18.5;
// Morro claro bajo los ojos, que se funde con la barriga.
export const MUZZLE = 'M150 141 C158 141 163 145 166 151 C171 160 180 164 191 172 L191 205 L109 205 L109 172 C120 164 129 160 134 151 C137 145 142 141 150 141 Z';
// Barriga clara (elipse) que se dibuja también por encima del morro.
export const BELLY = { cx: 150, cy: 226, rx: 106, ry: 56 };
export const MIRROR = 'matrix(-1 0 0 1 300 0)';
export const VIEWBOX = '0 -36 320 300';
