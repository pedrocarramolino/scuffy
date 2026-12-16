import { BELLY, BODY, EAR_IN, EAR_OUT, EYE_L, EYE_R, EYE_R_SIZE, IRIS_IN, MASK_L, MIRROR, MUZZLE, TAIL, TAIL_STRIPES, VIEWBOX } from './paths';
import { getSkin, OUTLINE } from './skins';
import { accessorySVG } from './accessories';
import { Spring, prefersReducedMotion } from '../spring';

export const MOODS = [
  'normal', 'happy', 'veryHappy', 'sad', 'angry', 'sleeping',
  'tired', 'hungry', 'surprised', 'sick', 'love', 'mischievous',
] as const;
export type Mood = (typeof MOODS)[number];

export const MOOD_LABELS: Record<Mood, string> = {
  normal: 'Normal', happy: 'Feliz', veryHappy: 'Muy feliz', sad: 'Triste', angry: 'Enfadado',
  sleeping: 'Dormido', tired: 'Cansado', hungry: 'Hambriento', surprised: 'Sorprendido',
  sick: 'Enfermo', love: 'Enamorado', mischievous: 'Travieso',
};

export const ANIMATIONS = ['none', 'breathe', 'idle', 'jump', 'eat', 'sleep', 'pet', 'sad', 'joy', 'surprise', 'tickle'] as const;
export type PetAnimation = (typeof ANIMATIONS)[number];
export const ANIMATION_LABELS: Record<PetAnimation, string> = {
  none: 'Quieto', breathe: 'Respiración', idle: 'Idle', jump: 'Saltar', eat: 'Comer', sleep: 'Dormir',
  pet: 'Caricias', sad: 'Tristeza', joy: 'Alegría', surprise: 'Sorpresa', tickle: 'Cosquillas',
};
const CONTINUOUS: ReadonlySet<PetAnimation> = new Set(['none', 'breathe', 'idle', 'sleep', 'sad']);
const ONE_SHOT_MS: Partial<Record<PetAnimation, number>> = { jump: 900, eat: 1400, pet: 1300, joy: 1500, surprise: 1100, tickle: 1300 };

export interface Equipped {
  skin: string;
  head: string | null;
  face: string | null;
  neck: string | null;
  hand: string | null;
}

export interface PetOptions {
  mood?: Mood;
  animation?: PetAnimation;
  equipped?: Partial<Equipped>;
  /** Ancho en px o cualquier valor CSS. Por defecto 100%. */
  size?: number | string;
  /** Sin bucle de animación (miniaturas). */
  static?: boolean;
  label?: string;
  /** Lo gordito que está: 0 (normal) … 1 (muy gordito). */
  fat?: number;
  /** Crecimiento inicial: 0 (bebé) … 1 (adulto). Sin animación al abrir. */
  growth?: number;
}

type Brow = 'none' | 'angry' | 'sad' | 'raised' | 'sly';
interface Face {
  eyes: 'open' | 'arcUp' | 'arcDown';
  lidL: [number, number]; // [interior, exterior] 0..1
  lidR: [number, number];
  iris: 'normal' | 'small' | 'heart';
  gaze: [number, number];
  brows: Brow;
  mouth: string;
  blush: boolean;
  fx: string[];
}

const F = (o: Partial<Face>): Face => ({
  eyes: 'open', lidL: [0, 0], lidR: [0, 0], iris: 'normal', gaze: [0, 0],
  brows: 'none', mouth: 'smile', blush: false, fx: [], ...o,
});

const FACES: Record<Mood, Face> = {
  normal: F({}),
  happy: F({ gaze: [0, -1] }),
  veryHappy: F({ eyes: 'arcUp', mouth: 'bigGrin', blush: true, fx: ['sparkle'] }),
  sad: F({ lidL: [0.1, 0.42], lidR: [0.1, 0.42], gaze: [0, 4], brows: 'sad', mouth: 'frown', fx: ['tear'] }),
  angry: F({ lidL: [0.46, 0.16], lidR: [0.46, 0.16], gaze: [0, 1], brows: 'angry', mouth: 'angry', fx: ['vein'] }),
  sleeping: F({ eyes: 'arcDown', mouth: 'sleepO', fx: ['zz'] }),
  tired: F({ lidL: [0.46, 0.46], lidR: [0.46, 0.46], gaze: [0, 7], mouth: 'pout' }),
  hungry: F({ gaze: [2, -5], mouth: 'hungry', fx: ['drool'] }),
  surprised: F({ iris: 'small', mouth: 'o' }),
  sick: F({ lidL: [0.36, 0.42], lidR: [0.36, 0.42], gaze: [0, 2], mouth: 'wavy', fx: ['sick', 'sweat'] }),
  love: F({ iris: 'heart', mouth: 'grin', blush: true, fx: ['hearts'] }),
  mischievous: F({ lidL: [0.16, 0.16], lidR: [0.5, 0.42], gaze: [5, 0], brows: 'sly', mouth: 'smirk' }),
};

// Los ojos cerrados de alegría solo duran un momento: como estado de ánimo
// mantenido, Scuffy sigue con los ojos abiertos para que se le vean.
const JOY_BLINK_MS = 700;
const HAPPY_CLOSED = F({ eyes: 'arcUp' });
const OPEN_WHILE_LASTING: Partial<Record<Mood, Face>> = {
  veryHappy: F({ gaze: [0, -2], mouth: 'bigGrin', blush: true, fx: ['sparkle'] }),
};

const MOUTH_FILL = `fill="#5B2A24" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"`;
const TONGUE = 'fill="#E8798A"';
const MOUTHS: Record<string, string> = {
  smile: `<path class="ln" style="stroke:#141010;stroke-width:4.2" d="M138.5 160 C139.5 166.5 144.5 169.5 150 169.5 C155.5 169.5 160.5 166.5 161.5 160"/>`,
  grin: `<path ${MOUTH_FILL} d="M135 157 Q150 161 165 157 Q163 177 150 178 Q137 177 135 157Z"/><path ${TONGUE} d="M143 171 Q150 166 157 171 Q155 176 150 176 Q145 176 143 171Z"/>`,
  bigGrin: `<path ${MOUTH_FILL} d="M129 155 Q150 160 171 155 Q169 183 150 184 Q131 183 129 155Z"/><path ${TONGUE} d="M140 176 Q150 168 160 176 Q157 182 150 182 Q143 182 140 176Z"/>`,
  pout: `<path class="ln" style="stroke:#141010;stroke-width:4" d="M143 168 C144 163.5 146.5 162 150 162 C153.5 162 156 163.5 157 168"/>`,
  frown: `<path class="ln" d="M139 168 Q150 158 161 168"/>`,
  angry: `<path class="ln" d="M139 168 Q150 161 161 168"/>`,
  sleepO: `<ellipse cx="150" cy="164" rx="5" ry="6" ${MOUTH_FILL}/>`,
  flat: `<path class="ln" d="M141 164 L159 163"/>`,
  hungry: `<path ${MOUTH_FILL} d="M137 158 Q150 155 163 158 Q161 178 150 178 Q139 178 137 158Z"/><path ${TONGUE} d="M142 172 Q150 165 158 172 Q155 177 150 177 Q145 177 142 172Z"/>`,
  chew: `<path ${MOUTH_FILL} d="M141 160 Q150 158 159 160 Q158 170 150 170 Q142 170 141 160Z"/>`,
  o: `<ellipse cx="150" cy="166" rx="5.5" ry="7.5" fill="#1E1412"/>`,
  wavy: `<path class="ln" d="M135 165 q3.75 -5 7.5 0 t7.5 0 t7.5 0 t7.5 0"/>`,
  smirk: `<path class="ln" d="M138 162 Q153 169 165 154"/>`,
};

const BROWS: Record<Exclude<Brow, 'none'>, [string, string]> = {
  angry: ['M90 82 L136 97', 'M90 82 L136 97'],
  sad: ['M90 97 L136 83', 'M90 97 L136 83'],
  raised: ['M92 86 Q114 70 138 84', 'M92 86 Q114 70 138 84'],
  sly: ['M92 86 Q114 70 138 84', 'M94 93 L136 89'],
};

const HEART = 'M0 7 C-14 -2 -12 -14 -4 -14 C-1 -14 0 -11 0 -10 C0 -11 1 -14 4 -14 C12 -14 14 -2 0 7Z';

let uid = 0;
let noiseURL = '';
function noiseTexture(): string {
  if (noiseURL || typeof document === 'undefined') return noiseURL;
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  if (!g) return '';
  const img = g.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const r = Math.random();
    const light = r > 0.75;
    img.data[i] = light ? 255 : 41;
    img.data[i + 1] = light ? 250 : 29;
    img.data[i + 2] = light ? 240 : 25;
    img.data[i + 3] = r < 0.45 ? Math.random() * 70 : light ? Math.random() * 60 : 0;
  }
  g.putImageData(img, 0, 0);
  noiseURL = c.toDataURL();
  return noiseURL;
}

const DIRT_SPOTS: [number, number, number][] = [
  [80, 200, 14], [210, 214, 12], [236, 150, 10], [64, 160, 9], [128, 226, 11], [180, 236, 9], [98, 86, 8], [200, 80, 9],
];

export class PetCharacter {
  readonly el: SVGSVGElement;
  private p: string;
  private q: Record<string, SVGElement> = {};
  private _mood: Mood;
  private override: { mood: Mood; until: number } | null = null;
  private base: PetAnimation;
  private oneShot: PetAnimation | null = null;
  private oneShotUntil = 0;
  private timers: number[] = [];
  private faceKey = '';
  private mouthKey = '';
  private face: Face = FACES.normal;
  private equipped: Equipped = { skin: 'skin-original', head: null, face: null, neck: null, hand: null };
  private reduced = prefersReducedMotion();
  private raf = 0;
  private last = 0;
  private t = 0;
  private sp = {
    y: new Spring(0, 0.32, 0.55),
    sx: new Spring(1, 0.3, 0.42),
    sy: new Spring(1, 0.3, 0.42),
    rot: new Spring(0, 0.45, 0.55),
    gx: new Spring(0, 0.22, 1),
    gy: new Spring(0, 0.22, 1),
    // Barriga que bota: muelle muy poco amortiguado que va con retraso respecto al cuerpo.
    jig: new Spring(0, 0.3, 0.16),
  };
  private hop = { y: 0, v: 0, active: false };
  private blink = { next: 1.5 + Math.random() * 2, t: -1, b: 0 };
  private nextIdleHop = 2.5;
  private wagUntil = 0;
  private chewOpen = false;
  private mouthOpen = false;
  private pointerGaze: [number, number] = [0, 0];
  private isStatic: boolean;
  private onWindowPointer = (e: PointerEvent) => this.lookAt(e.clientX, e.clientY);

  constructor(opts: PetOptions = {}) {
    this.p = `pet${++uid}`;
    this._mood = opts.mood ?? 'normal';
    this.base = opts.animation && CONTINUOUS.has(opts.animation) ? opts.animation : 'idle';
    this.isStatic = !!opts.static;
    this.fat = this.fatTarget = Math.max(0, Math.min(1, opts.fat ?? 0));
    this.grow = this.growTarget = Math.max(0, Math.min(1, opts.growth ?? 1));
    this.el = this.build(opts.label ?? 'Scuffy');
    if (opts.size !== undefined) this.el.style.width = typeof opts.size === 'number' ? `${opts.size}px` : opts.size;
    this.setEquipped({ ...this.equipped, ...opts.equipped });
    this.renderFace(true);
    this.applyTransforms();
    if (opts.animation && !CONTINUOUS.has(opts.animation)) this.play(opts.animation);
    if (!this.isStatic) {
      this.raf = requestAnimationFrame(this.frame);
      window.addEventListener('pointermove', this.onWindowPointer, { passive: true });
    }
  }

  // ---------- API pública ----------
  get mood() {
    return this._mood;
  }
  set mood(m: Mood) {
    this._mood = m;
    this.renderFace();
  }
  get animation(): PetAnimation {
    return this.oneShot ?? this.base;
  }
  set animation(a: PetAnimation) {
    if (CONTINUOUS.has(a)) {
      this.base = a;
      this.oneShot = null;
    } else this.play(a);
  }

  /** Expresión temporal que vuelve sola a la normal. */
  react(mood: Mood, ms = 1400) {
    const now = performance.now();
    this.override = { mood, until: now + ms };
    // Un parpadeo feliz corto con los ojos cerrados y luego ojos abiertos.
    this.joyClosedUntil = mood === 'happy' || mood === 'veryHappy' ? now + Math.min(ms, JOY_BLINK_MS) : 0;
    this.renderFace();
  }
  private joyClosedUntil = 0;

  play(a: PetAnimation) {
    if (CONTINUOUS.has(a)) {
      this.animation = a;
      return;
    }
    this.clearTimers();
    this.oneShot = a;
    this.oneShotUntil = this.t + (ONE_SHOT_MS[a] ?? 1000) / 1000;
    const R = this.reduced;
    switch (a) {
      case 'jump':
        this.doHop(760);
        this.react('happy', 1000);
        break;
      case 'eat': {
        this.react('hungry', 300);
        for (let i = 0; i < 6; i++) {
          this.later(220 + i * 170, () => {
            this.chewOpen = i % 2 === 0;
            if (!R) this.sp.sy.velocity += this.chewOpen ? 0.9 : -0.9;
            this.renderMouth();
          });
        }
        this.later(220 + 6 * 170, () => {
          this.chewOpen = false;
          this.renderMouth();
          this.react('veryHappy', 1100);
          if (!R) this.doHop(300);
        });
        break;
      }
      case 'pet':
        this.react('veryHappy', 1300);
        this.wagUntil = this.t + 1.3;
        if (!R) for (let i = 0; i < 4; i++) this.later(i * 220, () => (this.sp.rot.velocity += i % 2 ? -40 : 40));
        break;
      case 'joy':
        this.react('veryHappy', 1500);
        this.wagUntil = this.t + 1.6;
        if (!R) for (let i = 0; i < 3; i++) this.later(i * 420, () => this.doHop(420));
        break;
      case 'tickle':
        this.react('veryHappy', 1300);
        this.wagUntil = this.t + 1.3;
        if (!R) {
          for (let i = 0; i < 8; i++) this.later(i * 120, () => {
            this.sp.rot.velocity += i % 2 ? -55 : 55;
            this.sp.sy.velocity += i % 2 ? 0.8 : -0.8;
          });
          this.doHop(260);
        }
        break;
      case 'surprise':
        this.react('surprised', 1100);
        if (!R) {
          this.doHop(380);
          this.sp.rot.velocity -= 70;
          this.sp.sy.velocity += 1.5;
        }
        break;
    }
  }

  setEquipped(eq: Partial<Equipped>) {
    this.equipped = { ...this.equipped, ...eq };
    const s = getSkin(this.equipped.skin);
    const st = this.el.style;
    st.setProperty('--fur', s.fur);
    st.setProperty('--shade', s.shade);
    st.setProperty('--mask', s.mask);
    st.setProperty('--belly', s.belly);
    st.setProperty('--ear-in', s.earIn);
    st.setProperty('--stripe', s.stripe);
    this.q.galaxy.style.display = s.fx === 'galaxy' ? '' : 'none';
    this.q.gold.style.display = s.fx === 'gold' || s.fx === 'diamond' ? '' : 'none';
    this.q.diamond.style.display = s.fx === 'diamond' ? '' : 'none';
    this.q.accHead.innerHTML = accessorySVG(this.equipped.head);
    this.q.accFace.innerHTML = accessorySVG(this.equipped.face);
    this.q.accNeck.innerHTML = accessorySVG(this.equipped.neck);
    this.q.accHand.innerHTML = accessorySVG(this.equipped.hand);
  }

  getEquipped(): Equipped {
    return { ...this.equipped };
  }

  /** Abre la boca (p. ej. cuando acercas comida). */
  setMouthOpen(open: boolean) {
    if (this.mouthOpen === open) return;
    this.mouthOpen = open;
    this.renderMouth();
  }

  /** Nivel de suciedad 0..1 */
  /** 0 = normal, 1 = muy gordito: más ancho y barrigón, con la cara igual de redonda. */
  setFat(f: number) {
    this.fatTarget = Math.max(0, Math.min(1, Number.isFinite(f) ? f : 0));
    if (this.isStatic || this.reduced) {
      this.fat = this.fatTarget;
      this.applyTransforms();
    }
  }
  /** Sacude la barriga (sólo se nota cuando está gordito). */
  jiggle(strength = 1) {
    if (this.reduced || this.isStatic) return;
    this.sp.jig.velocity += 9 * strength * (Math.random() < 0.5 ? 1 : -1);
  }

  private fat = 0;
  private fatTarget = 0;
  private grow = 1;
  private growTarget = 1;

  /** Crecimiento: 0 = bebé (pequeño, ojazos, orejitas, rizo), 1 = adulto. */
  setGrowth(g: number) {
    this.growTarget = Math.max(0, Math.min(1, Number.isFinite(g) ? g : 1));
    if (this.isStatic || this.reduced) {
      this.grow = this.growTarget;
      this.applyTransforms();
    }
  }

  setDirt(level: number) {
    const n = Math.round(Math.max(0, Math.min(1, level)) * DIRT_SPOTS.length);
    const spots = this.q.dirt.children;
    for (let i = 0; i < spots.length; i++) (spots[i] as SVGElement).style.display = i < n ? '' : 'none';
  }

  addFoam(x: number, y: number) {
    const foam = this.q.foam;
    if (foam.childElementCount > 46) foam.firstElementChild?.remove();
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', String(x + (Math.random() - 0.5) * 14));
    c.setAttribute('cy', String(y + (Math.random() - 0.5) * 14));
    c.setAttribute('r', String(6 + Math.random() * 9));
    c.setAttribute('class', 'foam-bubble');
    foam.appendChild(c);
  }

  /** Aclara la espuma que cae bajo el chorro de la ducha (coordenadas del dibujo). Devuelve cuántas burbujas quitó. */
  rinseAt(x: number, y: number, halfWidth = 36) {
    let n = 0;
    for (const c of Array.from(this.q.foam.children) as SVGCircleElement[]) {
      if (c.classList.contains('going')) continue;
      const bx = Number(c.getAttribute('cx'));
      const by = Number(c.getAttribute('cy'));
      if (Math.abs(bx - x) < halfWidth && by > y - 20) {
        c.classList.add('going');
        window.setTimeout(() => c.remove(), 420);
        n++;
      }
    }
    return n;
  }

  get foamCount() {
    return this.q.foam.childElementCount;
  }

  clearFoam() {
    const foam = this.q.foam;
    foam.classList.add('rinse');
    window.setTimeout(() => {
      foam.innerHTML = '';
      foam.classList.remove('rinse');
    }, 650);
  }

  /** Punto de la boca en coordenadas de pantalla. */
  mouthPoint() {
    return this.toScreen(150, 166);
  }

  // Conversión pantalla ↔ dibujo a partir de la caja en pantalla de un
  // rectángulo de referencia (0,0)-(300,250). getScreenCTM falla en Safari de
  // iPhone cuando hay transformaciones CSS por encima, y mandaba la comida arriba.
  private refBox() {
    const r = this.q.ref.getBoundingClientRect();
    return { l: r.left, t: r.top, sx: r.width / 300 || 1, sy: r.height / 250 || 1 };
  }

  toScreen(x: number, y: number) {
    const b = this.refBox();
    return { x: b.l + x * b.sx, y: b.t + y * b.sy };
  }

  toLocal(clientX: number, clientY: number) {
    const b = this.refBox();
    return { x: (clientX - b.l) / b.sx, y: (clientY - b.t) / b.sy };
  }

  /** ¿Está este punto de pantalla sobre el cuerpo? */
  hitBody(clientX: number, clientY: number, pad = 0) {
    const { x, y } = this.toLocal(clientX, clientY);
    return x > 22 - pad && x < 300 + pad && y > 20 - pad && y < 256 + pad;
  }

  lookAt(clientX: number, clientY: number) {
    const r = this.el.getBoundingClientRect();
    if (!r.width) return;
    const cx = r.left + r.width * 0.47;
    const cy = r.top + r.height * 0.5;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 260) * 5;
    this.pointerGaze = [(dx / d) * k, (dy / d) * k];
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.clearTimers();
    window.removeEventListener('pointermove', this.onWindowPointer);
    this.el.remove();
  }

  // ---------- Construcción ----------
  private build(label: string): SVGSVGElement {
    const p = this.p;
    const eye = (side: 'L' | 'R', cx: number, cy: number) => `
      <g data-q="eye${side}">
        <circle cx="${cx}" cy="${cy}" r="${EYE_R_SIZE}" fill="#fff"/>
        <g clip-path="url(#${p}-clip${side})">
          <g data-q="iris${side}">
            <g data-q="irisN${side}">
              <circle r="23" fill="url(#${p}-iris)"/>
              <circle r="20.8" fill="none" stroke="#9FD3EA" stroke-opacity=".08" stroke-width="3" stroke-dasharray="1 2.4"/>
              <circle r="22.3" fill="none" stroke="#0A2E42" stroke-width="1.4"/>
              <circle r="18.5" fill="#0B0B0D"/>
              <circle r="18.5" fill="url(#${p}-pupil)"/>
              <circle cx="-4.5" cy="-10" r="5" fill="#fff"/>
            </g>
            <g data-q="irisS${side}" style="display:none">
              <circle r="14" fill="#0B0B0D" stroke="#164A66" stroke-width="1.4"/>
              <circle cx="-5" cy="-6" r="2.2" fill="#fff" opacity=".5"/>
            </g>
            <g data-q="irisH${side}" style="display:none">
              <path d="${HEART}" transform="scale(1.45)" fill="#E84A72" stroke="${OUTLINE}" stroke-width="2"/>
              <circle cx="-7" cy="-9" r="3.5" fill="#fff"/>
            </g>
          </g>
          <path data-q="lid${side}" style="fill:var(--mask);fill:color-mix(in srgb, var(--mask) 78%, var(--fur))"/>
          <path data-q="lidE${side}" class="ln" style="stroke-width:4.5"/>
        </g>
        <circle cx="${cx}" cy="${cy}" r="${EYE_R_SIZE}" fill="none" stroke="#141010" stroke-width="5.5"/>
      </g>
      <path data-q="arc${side}" class="ln" style="stroke-width:6.5;display:none"/>`;

    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="pet-svg" role="img" aria-label="${label}">
  <defs>
    <clipPath id="${p}-body"><path d="${BODY}"/></clipPath>
    <clipPath id="${p}-tail"><path d="${TAIL}"/></clipPath>
    <clipPath id="${p}-clipL"><circle cx="${EYE_L.cx}" cy="${EYE_L.cy}" r="${EYE_R_SIZE}"/></clipPath>
    <clipPath id="${p}-clipR"><circle cx="${EYE_R.cx}" cy="${EYE_R.cy}" r="${EYE_R_SIZE}"/></clipPath>
    <radialGradient id="${p}-fur" cx="0.36" cy="0.28" r="0.9">
      <stop offset="0" style="stop-color:var(--fur)"/>
      <stop offset="0.62" style="stop-color:var(--fur)"/>
      <stop offset="1" style="stop-color:var(--shade)"/>
    </radialGradient>
    <pattern id="${p}-tex" width="96" height="96" patternUnits="userSpaceOnUse">
      <image href="${noiseTexture()}" width="96" height="96"/>
    </pattern>
    <linearGradient id="${p}-iris" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0E3550"/>
      <stop offset="0.45" stop-color="#17587A"/>
      <stop offset="1" stop-color="#3195C2"/>
    </linearGradient>
    <radialGradient id="${p}-pupil" cx="0.5" cy="0.62" r="0.6">
      <stop offset="0.6" stop-color="#0B0B0D" stop-opacity="0"/>
      <stop offset="1" stop-color="#1E3A4C" stop-opacity=".55"/>
    </radialGradient>
    <linearGradient id="${p}-shine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <ellipse data-q="shadow" cx="150" cy="254" rx="112" ry="11" fill="rgba(41,29,25,.16)"/>
  <g data-q="squash">
    <rect data-q="ref" x="0" y="0" width="300" height="250" fill="none" stroke="none" pointer-events="none"/>
    <g data-q="tail">
      <path d="${TAIL}" style="fill:var(--fur)"/>
      <g clip-path="url(#${p}-tail)">${TAIL_STRIPES.map((d) => `<path d="${d}" style="stroke:var(--stripe)" stroke-width="10" stroke-linecap="round"/>`).join('')}</g>
      <path d="${TAIL}" fill="none" stroke="${OUTLINE}" stroke-width="5" stroke-linejoin="round"/>
    </g>
    <g data-q="ears">
      <g data-q="earL"><path d="${EAR_OUT}" style="fill:var(--shade)" stroke="${OUTLINE}" stroke-width="5" stroke-linejoin="round"/><path d="${EAR_IN}" style="fill:var(--ear-in)"/></g>
      <g data-q="earR"><g transform="${MIRROR}"><path d="${EAR_OUT}" style="fill:var(--shade)" stroke="${OUTLINE}" stroke-width="5" stroke-linejoin="round"/><path d="${EAR_IN}" style="fill:var(--ear-in)"/></g></g>
    </g>
    <g data-q="feet" style="fill:var(--shade)" stroke="${OUTLINE}" stroke-width="4.5">
      <ellipse cx="106" cy="247" rx="22" ry="9"/><ellipse cx="194" cy="247" rx="22" ry="9"/>
    </g>
    <path d="${BODY}" fill="url(#${p}-fur)"/>
    <g clip-path="url(#${p}-body)">
      <ellipse data-q="bellyA" cx="${BELLY.cx}" cy="${BELLY.cy}" rx="${BELLY.rx}" ry="${BELLY.ry}" style="fill:var(--belly)"/>
      <ellipse cx="108" cy="86" rx="52" ry="22" transform="rotate(-22 108 86)" fill="#fff" opacity=".13"/>
      <g data-q="galaxy" class="pet-galaxy">
        <circle cx="70" cy="120" r="3" fill="#fff"/><circle cx="236" cy="112" r="2.5" fill="#fff"/>
        <circle cx="200" cy="74" r="2" fill="#FFE9A8"/><circle cx="96" cy="76" r="2.2" fill="#BFE3FF"/>
        <circle cx="250" cy="180" r="2.4" fill="#fff"/><circle cx="50" cy="190" r="2" fill="#FFE9A8"/>
      </g>
      <g data-q="diamond" class="pet-diamond" style="display:none"><g stroke="#fff" stroke-opacity=".55" stroke-width="1.4"><polygon points="10,40 55,40 48,90" fill="#8CCBE4" opacity="0.34"/><polygon points="10,40 48,90 10,87" fill="#FFFFFF" opacity="0.22"/><polygon points="55,40 100,40 97,88" fill="#FFFFFF" opacity="0.26"/><polygon points="55,40 97,88 48,90" fill="#CDEFFB" opacity="0.06"/><polygon points="100,40 154,40 138,80" fill="#A9DDF0" opacity="0.34"/><polygon points="100,40 138,80 97,88" fill="#E6FAFF" opacity="0.14"/><polygon points="154,40 178,40 188,98" fill="#FFFFFF" opacity="0.34"/><polygon points="154,40 188,98 138,80" fill="#8CCBE4" opacity="0.3"/><polygon points="178,40 241,40 229,83" fill="#A9DDF0" opacity="0.1"/><polygon points="178,40 229,83 188,98" fill="#8CCBE4" opacity="0.22"/><polygon points="241,40 290,40 290,93" fill="#CDEFFB" opacity="0.26"/><polygon points="241,40 290,93 229,83" fill="#FFFFFF" opacity="0.3"/><polygon points="10,87 48,90 62,138" fill="#A9DDF0" opacity="0.1"/><polygon points="10,87 62,138 10,151" fill="#FFFFFF" opacity="0.06"/><polygon points="48,90 97,88 123,129" fill="#8CCBE4" opacity="0.1"/><polygon points="48,90 123,129 62,138" fill="#8CCBE4" opacity="0.06"/><polygon points="97,88 138,80 160,135" fill="#A9DDF0" opacity="0.26"/><polygon points="97,88 160,135 123,129" fill="#8CCBE4" opacity="0.3"/><polygon points="138,80 188,98 180,131" fill="#FFFFFF" opacity="0.34"/><polygon points="138,80 180,131 160,135" fill="#FFFFFF" opacity="0.22"/><polygon points="188,98 229,83 235,148" fill="#CDEFFB" opacity="0.26"/><polygon points="188,98 235,148 180,131" fill="#FFFFFF" opacity="0.14"/><polygon points="229,83 290,93 290,132" fill="#E6FAFF" opacity="0.34"/><polygon points="229,83 290,132 235,148" fill="#A9DDF0" opacity="0.06"/><polygon points="10,151 62,138 64,187" fill="#FFFFFF" opacity="0.18"/><polygon points="10,151 64,187 10,192" fill="#FFFFFF" opacity="0.14"/><polygon points="62,138 123,129 111,180" fill="#E6FAFF" opacity="0.34"/><polygon points="62,138 111,180 64,187" fill="#FFFFFF" opacity="0.06"/><polygon points="123,129 160,135 138,183" fill="#E6FAFF" opacity="0.34"/><polygon points="123,129 138,183 111,180" fill="#FFFFFF" opacity="0.22"/><polygon points="160,135 180,131 195,188" fill="#A9DDF0" opacity="0.26"/><polygon points="160,135 195,188 138,183" fill="#8CCBE4" opacity="0.3"/><polygon points="180,131 235,148 235,192" fill="#E6FAFF" opacity="0.34"/><polygon points="180,131 235,192 195,188" fill="#FFFFFF" opacity="0.14"/><polygon points="235,148 290,132 290,189" fill="#E6FAFF" opacity="0.18"/><polygon points="235,148 290,189 235,192" fill="#8CCBE4" opacity="0.14"/><polygon points="10,192 64,187 54,250" fill="#FFFFFF" opacity="0.18"/><polygon points="10,192 54,250 10,250" fill="#CDEFFB" opacity="0.06"/><polygon points="64,187 111,180 118,250" fill="#A9DDF0" opacity="0.18"/><polygon points="64,187 118,250 54,250" fill="#FFFFFF" opacity="0.22"/><polygon points="111,180 138,183 156,250" fill="#CDEFFB" opacity="0.18"/><polygon points="111,180 156,250 118,250" fill="#A9DDF0" opacity="0.3"/><polygon points="138,183 195,188 183,250" fill="#8CCBE4" opacity="0.26"/><polygon points="138,183 183,250 156,250" fill="#CDEFFB" opacity="0.14"/><polygon points="195,188 235,192 242,250" fill="#8CCBE4" opacity="0.1"/><polygon points="195,188 242,250 183,250" fill="#CDEFFB" opacity="0.3"/><polygon points="235,192 290,189 290,250" fill="#FFFFFF" opacity="0.34"/><polygon points="235,192 290,250 242,250" fill="#FFFFFF" opacity="0.3"/></g><g class="pet-sparkles"><path d="M70 101 Q70 110 79 110 Q70 110 70 119 Q70 110 61 110 Q70 110 70 101Z" fill="#fff"/><path d="M232 89 Q232 96 239 96 Q232 96 232 103 Q232 96 225 96 Q232 96 232 89Z" fill="#fff"/><path d="M196 192 Q196 200 204 200 Q196 200 196 208 Q196 200 188 200 Q196 200 196 192Z" fill="#fff"/><path d="M60 194 Q60 200 66 200 Q60 200 60 206 Q60 200 54 200 Q60 200 60 194Z" fill="#fff"/><path d="M150 72 Q150 78 156 78 Q150 78 150 84 Q150 78 144 78 Q150 78 150 72Z" fill="#fff"/><path d="M250 165 Q250 170 255 170 Q250 170 250 175 Q250 170 245 170 Q250 170 250 165Z" fill="#fff"/></g></g>
      <rect data-q="gold" class="pet-gold" x="-80" y="20" width="60" height="260" fill="url(#${p}-shine)" transform="skewX(-18)"/>
      <path d="${BODY}" fill="url(#${p}-tex)" opacity=".45"/>
      <g data-q="dirt">${DIRT_SPOTS.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.75}" fill="#6B4A2B" opacity=".55" style="display:none"/>`).join('')}</g>
      <ellipse data-q="fxsick" cx="150" cy="135" rx="120" ry="80" fill="#9BC53D" opacity=".2" style="display:none"/>
    </g>
    <path d="${BODY}" fill="none" stroke="${OUTLINE}" stroke-width="5" stroke-linejoin="round"/>
    <path data-q="curl" d="M148 55 C141 37 153 26 164 31 C174 36 169 49 160 46 C154 44 156 37 161 38" fill="none" stroke="${OUTLINE}" stroke-width="5" stroke-linecap="round" opacity="0"/>
    <g data-q="mask" style="fill:var(--mask)">
      <ellipse cx="${MASK_L.cx}" cy="${MASK_L.cy}" rx="${MASK_L.rx}" ry="${MASK_L.ry}" transform="rotate(${MASK_L.rot} ${MASK_L.cx} ${MASK_L.cy})"/>
      <ellipse cx="${MASK_L.cx}" cy="${MASK_L.cy}" rx="${MASK_L.rx}" ry="${MASK_L.ry}" transform="${MIRROR} rotate(${MASK_L.rot} ${MASK_L.cx} ${MASK_L.cy})"/>
    </g>
    <g clip-path="url(#${p}-body)"><path d="${MUZZLE}" style="fill:var(--belly);fill:color-mix(in srgb, var(--belly) 80%, var(--fur))"/><ellipse data-q="bellyB" cx="${BELLY.cx}" cy="${BELLY.cy}" rx="${BELLY.rx}" ry="${BELLY.ry}" style="fill:var(--belly)"/></g>
    <g data-q="blush" fill="#F29C9C" opacity=".6" style="display:none">
      <ellipse cx="80" cy="178" rx="14" ry="7"/><ellipse cx="220" cy="178" rx="14" ry="7"/>
    </g>
    <g data-q="face">
    ${eye('L', EYE_L.cx, EYE_L.cy)}
    ${eye('R', EYE_R.cx, EYE_R.cy)}
    <g data-q="brows"><path data-q="browL" class="ln" style="stroke-width:5.5"/><path data-q="browR" class="ln" style="stroke-width:5.5" transform="${MIRROR}"/></g>
    <g data-q="mouth"></g>
    <path data-q="chin" d="M128 182 Q150 192 172 182" fill="none" stroke="${OUTLINE}" stroke-width="3" stroke-linecap="round" opacity="0" style="stroke-opacity:.35"/>
    </g>
    <g data-q="foam" class="pet-foam"></g>
    <g data-q="accNeck"></g>
    <g data-q="accHand"></g>
    <g data-q="accFace"></g>
    <g data-q="accHead"></g>
    <g data-q="fx">
      <path data-fx="tear" class="fx-tear" d="M92 152 q-7 10 0 14 q7 -4 0 -14z" fill="#8FD3F4" stroke="${OUTLINE}" stroke-width="2"/>
      <path data-fx="drool" class="fx-tear" d="M160 176 q-6 9 0 12 q6 -3 0 -12z" fill="#8FD3F4" stroke="${OUTLINE}" stroke-width="2"/>
      <path data-fx="sweat" d="M234 84 q-8 12 0 16 q8 -4 0 -16z" fill="#8FD3F4" stroke="${OUTLINE}" stroke-width="2"/>
      <g data-fx="zz" class="fx-zz" fill="${OUTLINE}" font-family="ui-rounded, system-ui, sans-serif" font-weight="800">
        <text x="226" y="62" font-size="22">z</text><text x="246" y="38" font-size="30">Z</text>
      </g>
      <g data-fx="vein" stroke="#D94A4A" stroke-width="4" stroke-linecap="round" fill="none">
        <path d="M222 70 q6 6 0 12 M232 66 q-6 6 0 12 M218 60 q7 -4 14 0 M218 88 q7 4 14 0"/>
      </g>
      <g data-fx="hearts" class="fx-hearts" fill="#E84A72" stroke="${OUTLINE}" stroke-width="2">
        <path d="${HEART}" transform="translate(236 64) scale(.9)"/><path d="${HEART}" transform="translate(64 54) scale(.65)"/>
      </g>
      <g data-fx="sparkle" class="fx-sparkle" fill="#FFD95A" stroke="${OUTLINE}" stroke-width="2">
        <path d="M60 64 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5z"/><path d="M240 58 l4 8 8 4 -8 4 -4 8 -4 -8 -8 -4 8 -4z"/>
      </g>
    </g>
  </g>
</svg>`;
    const tpl = document.createElement('template');
    tpl.innerHTML = svg.trim();
    const el = tpl.content.firstElementChild as SVGSVGElement;
    el.querySelectorAll<SVGElement>('[data-q]').forEach((n) => (this.q[n.dataset.q as string] = n));
    el.querySelectorAll<SVGElement>('[data-fx]').forEach((n) => (this.q['fx_' + n.dataset.fx] = n));
    return el;
  }

  // ---------- Cara ----------
  private effectiveMood(): Mood {
    if (this.override && performance.now() < this.override.until) return this.override.mood;
    this.override = null;
    return this._mood;
  }

  /** Cara a dibujar: ojos cerrados de alegría solo durante el parpadeo feliz. */
  private faceFor(m: Mood): [string, Face] {
    if (performance.now() < this.joyClosedUntil) {
      return m === 'veryHappy' ? [m + ':closed', FACES.veryHappy] : [m + ':closed', HAPPY_CLOSED];
    }
    const open = OPEN_WHILE_LASTING[m];
    return open ? [m + ':open', open] : [m, FACES[m]];
  }

  private renderFace(force = false) {
    const [key, f] = this.faceFor(this.effectiveMood());
    if (!force && key === this.faceKey) return;
    this.faceKey = key;
    this.face = f;
    const open = f.eyes === 'open';
    for (const s of ['L', 'R'] as const) {
      this.q['eye' + s].style.display = open ? '' : 'none';
      const arc = this.q['arc' + s];
      arc.style.display = open ? 'none' : '';
      const { cx, cy } = s === 'L' ? EYE_L : EYE_R;
      arc.setAttribute(
        'd',
        f.eyes === 'arcUp'
          ? `M${cx - 19} ${cy + 12} C${cx - 19} ${cy - 19} ${cx + 19} ${cy - 19} ${cx + 19} ${cy + 12}`
          : `M${cx - 18} ${cy - 2} Q${cx} ${cy + 13} ${cx + 18} ${cy - 2}`,
      );
      this.q['irisN' + s].style.display = f.iris === 'normal' ? '' : 'none';
      this.q['irisS' + s].style.display = f.iris === 'small' ? '' : 'none';
      this.q['irisH' + s].style.display = f.iris === 'heart' ? '' : 'none';
    }
    const brows = f.brows === 'none' ? null : BROWS[f.brows];
    this.q.browL.setAttribute('d', brows ? brows[0] : '');
    this.q.browR.setAttribute('d', brows ? brows[1] : '');
    this.q.blush.style.display = f.blush ? '' : 'none';
    this.q.fxsick.style.display = f.fx.includes('sick') ? '' : 'none';
    for (const k of ['tear', 'drool', 'sweat', 'zz', 'vein', 'hearts', 'sparkle']) {
      this.q['fx_' + k].style.display = f.fx.includes(k) ? '' : 'none';
    }
    this.renderMouth();
    this.updateEyes();
  }

  private renderMouth() {
    const key = this.chewOpen ? 'chew' : this.mouthOpen && this.face.eyes !== 'arcDown' ? 'hungry' : this.face.mouth;
    if (key === this.mouthKey) return;
    this.mouthKey = key;
    this.q.mouth.innerHTML = MOUTHS[key] ?? MOUTHS.smile;
  }

  private updateEyes() {
    const f = this.face;
    const b = this.blink.b;
    const gx = this.sp.gx.value;
    const gy = this.sp.gy.value;
    const irisScale = 1;
    for (const s of ['L', 'R'] as const) {
      const { cx, cy } = s === 'L' ? EYE_L : EYE_R;
      const conv = s === 'L' ? IRIS_IN : -IRIS_IN;
      this.q['iris' + s].setAttribute('transform', `translate(${cx + gx + conv} ${cy + gy}) scale(${irisScale})`);
      const [inner, outer] = s === 'L' ? f.lidL : f.lidR;
      const fi = inner + (1 - inner) * b;
      const fo = outer + (1 - outer) * b;
      // Ojo izquierdo: el interior está a la derecha (+x); en el derecho, a la izquierda.
      const fLeft = s === 'L' ? fo : fi;
      const fRight = s === 'L' ? fi : fo;
      const r = EYE_R_SIZE + 2;
      const top = cy - r;
      const yl = top + fLeft * 2 * r;
      const yr = top + fRight * 2 * r;
      const mid = (yl + yr) / 2;
      this.q['lid' + s].setAttribute('d', `M${cx - r - 4} ${top - 6} L${cx + r + 4} ${top - 6} L${cx + r + 4} ${yr} Q${cx} ${mid} ${cx - r - 4} ${yl} Z`);
      const showEdge = Math.max(fLeft, fRight) > 0.1;
      this.q['lidE' + s].setAttribute('d', showEdge ? `M${cx - r - 4} ${yl} Q${cx} ${mid} ${cx + r + 4} ${yr}` : '');
    }
  }

  // ---------- Bucle ----------
  private later(ms: number, fn: () => void) {
    this.timers.push(window.setTimeout(fn, ms));
  }

  private clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.chewOpen = false;
  }

  private doHop(v: number) {
    if (this.reduced || this.isStatic) return;
    this.sp.sy.velocity -= 1.6;
    this.sp.sx.velocity += 1.0;
    this.later(70, () => {
      this.hop.v = -v;
      this.hop.active = true;
    });
  }

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    if (!this.el.isConnected || document.hidden) {
      this.last = now;
      return;
    }
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    this.t += dt;

    if (this.oneShot && this.t > this.oneShotUntil) this.oneShot = null;
    this.renderFace();
    if (this.grow !== this.growTarget) {
      this.grow += (this.growTarget - this.grow) * Math.min(1, dt * 1.6);
      if (Math.abs(this.grow - this.growTarget) < 0.002) this.grow = this.growTarget;
    }
    if (this.fat !== this.fatTarget) {
      this.fat += (this.fatTarget - this.fat) * Math.min(1, dt * 2.5);
      if (Math.abs(this.fat - this.fatTarget) < 0.002) this.fat = this.fatTarget;
    }

    const anim = this.oneShot ?? this.base;
    const sleeping = this.effectiveMood() === 'sleeping' || anim === 'sleep';

    // Encogimiento por tristeza
    this.sp.sy.target = anim === 'sad' ? 0.93 : 1;
    this.sp.sx.target = anim === 'sad' ? 1.035 : 1;

    // Saltitos ocasionales en idle
    if (anim === 'idle' && this.t > this.nextIdleHop) {
      this.doHop(240 + Math.random() * 120);
      this.nextIdleHop = this.t + 3 + Math.random() * 4;
    }

    // Física del salto
    if (this.hop.active) {
      this.hop.v += 2600 * dt;
      this.hop.y += this.hop.v * dt;
      if (this.hop.y >= 0 && this.hop.v > 0) {
        const impact = Math.min(1, this.hop.v / 900);
        this.hop.y = 0;
        this.hop.active = false;
        this.sp.sy.velocity -= 3.4 * impact;
        this.sp.sx.velocity += 2.6 * impact;
      }
    }

    // Parpadeo
    if (this.face.eyes === 'open' && !sleeping) {
      if (this.blink.t < 0 && this.t > this.blink.next) {
        this.blink.t = 0;
        this.blink.next = this.t + 2.2 + Math.random() * 4;
      }
    }
    if (this.blink.t >= 0) {
      this.blink.t += dt;
      const ph = this.blink.t / 0.17;
      this.blink.b = ph < 0.5 ? ph * 2 : Math.max(0, 2 - ph * 2);
      if (ph >= 1) {
        this.blink.t = -1;
        this.blink.b = 0;
      }
    }

    // Mirada
    const gz = this.face.gaze;
    const pg = sleeping ? [0, 0] : this.pointerGaze;
    this.sp.gx.target = Math.max(-7, Math.min(7, gz[0] + pg[0]));
    this.sp.gy.target = Math.max(-7, Math.min(7, gz[1] + pg[1]));

    // La barriga sigue al cuerpo con retraso: al aplastarse, saltar o respirar, bota.
    const breath = sleeping ? 0 : Math.sin((this.t * 2 * Math.PI) / 3.2) * 0.12;
    this.sp.jig.target = Math.max(-1.6, Math.min(1.6, (1 - this.sp.sy.value) * 9 + this.hop.y / 35 + breath));

    for (const s of Object.values(this.sp)) s.step(dt);
    this.updateEyes();
    this.applyTransforms(anim, sleeping);
  };

  private applyTransforms(anim: PetAnimation = this.base, sleeping = false) {
    let ox = 1;
    let oy = 1;
    if (!this.reduced && !this.isStatic && anim !== 'none') {
      const period = sleeping ? 4.6 : 3.2;
      const amp = sleeping ? 0.035 : 0.022;
      const s = Math.sin((this.t * 2 * Math.PI) / period);
      oy += amp * s;
      ox -= amp * 0.5 * s;
      if (this.hop.active && this.hop.v < 0) {
        const stretch = Math.min(0.12, -this.hop.v / 3200);
        oy += stretch;
        ox -= stretch * 0.5;
      }
    }
    const y = this.hop.y + this.sp.y.value;
    // Gordito: más ancho, un pelín más bajo y algo más pequeño para que quepa.
    const wide = 1 + 0.3 * this.fat;
    const k = 1 / (1 + 0.15 * this.fat);
    // Bebé: más pequeño y algo más redondito; las proporciones cambian abajo.
    const baby = 1 - this.grow;
    const size = 0.56 + 0.44 * Math.pow(this.grow, 0.85);
    const sx0 = this.sp.sx.value * ox * wide * k * size * (1 + 0.06 * baby);
    const sy = this.sp.sy.value * oy * (1 - 0.06 * this.fat) * k * size * (1 - 0.05 * baby);
    this.applyGrowth(baby);
    this.q.chin.setAttribute('opacity', Math.max(0, (this.fat - 0.35) / 0.4).toFixed(2));
    const unwide = `translate(150 0) scale(${(1 / wide).toFixed(4)} 1) translate(-150 0)`;
    this.q.face.setAttribute('transform', unwide);
    this.q.accFace.setAttribute('transform', unwide);
    const belly = 1 + 0.3 * this.fat;
    // Cuanto más gordito, más se mueve la barriga.
    const flab = this.reduced || this.isStatic ? 0 : Math.max(0, Math.min(1, (this.fat - 0.2) / 0.55));
    const j = Math.max(-1.6, Math.min(1.6, this.sp.jig.value)) * flab;
    const bry = (BELLY.ry * belly * (1 + 0.09 * j)).toFixed(1);
    const brx = (BELLY.rx * (1 - 0.035 * j)).toFixed(1);
    const bcy = (BELLY.cy + 7 * j).toFixed(1);
    for (const b of [this.q.bellyA, this.q.bellyB]) {
      b.setAttribute('ry', bry);
      b.setAttribute('rx', brx);
      b.setAttribute('cy', bcy);
    }
    // El cuerpo entero se ensancha un pelín por abajo cuando la barriga cae.
    const bulge = 1 + 0.025 * j;
    const sx = sx0 * bulge;
    const rot = this.sp.rot.value;
    this.q.squash.setAttribute(
      'transform',
      `translate(0 ${y.toFixed(2)}) translate(150 250) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-150 -250)`,
    );
    const sh = Math.max(0.55, 1 + y / 260) * wide * k * size;
    this.q.shadow.setAttribute('transform', `translate(150 254) scale(${sh.toFixed(3)} 1) translate(-150 -254)`);
    const wagging = this.t < this.wagUntil || anim === 'joy';
    const wag = this.reduced || this.isStatic ? 0 : wagging ? Math.sin(this.t * 18) * 14 : Math.sin(this.t * 2.2) * 3;
    const tl = 1 - 0.38 * baby;
    this.q.tail.setAttribute('transform', `rotate(${wag.toFixed(2)} 244 224) translate(244 224) scale(${tl.toFixed(3)}) translate(-244 -224)`);
  }

  private lastBaby = -1;
  /** Proporciones de bebé: ojos y antifaz más grandes, orejas pequeñas y un rizo. */
  private applyGrowth(baby: number) {
    if (Math.abs(baby - this.lastBaby) < 0.001) return;
    this.lastBaby = baby;
    const sc = (cx: number, cy: number, k: number) => `translate(${cx} ${cy}) scale(${k.toFixed(4)}) translate(${-cx} ${-cy})`;
    const e = 1 + 0.2 * baby;
    this.q.eyeL.setAttribute('transform', sc(EYE_L.cx, EYE_L.cy, e));
    this.q.eyeR.setAttribute('transform', sc(EYE_R.cx, EYE_R.cy, e));
    this.q.mask.setAttribute('transform', sc(150, EYE_L.cy, 1 + 0.13 * baby));
    const ea = 1 - 0.34 * baby;
    this.q.earL.setAttribute('transform', sc(104, 96, ea));
    this.q.earR.setAttribute('transform', sc(196, 96, ea));
    this.q.curl.setAttribute('opacity', Math.max(0, Math.min(1, (baby - 0.7) / 0.2)).toFixed(2));
  }
}
