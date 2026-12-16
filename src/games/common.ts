// Utilidades de dibujo compartidas por los minijuegos.
import { BELLY, BODY, EAR_IN, EAR_OUT, EYE_L, EYE_R, EYE_R_SIZE, IRIS_IN, IRIS_R, MASK_L, MUZZLE, PUPIL_R, TAIL } from '../pet/paths';
import { IRIS, IRIS_BOTTOM, IRIS_TOP, OUTLINE, type SkinColors } from '../pet/skins';

const paths = typeof Path2D !== 'undefined'
  ? { body: new Path2D(BODY), earOut: new Path2D(EAR_OUT), earIn: new Path2D(EAR_IN), tail: new Path2D(TAIL), muzzle: new Path2D(MUZZLE) }
  : null;

export const C = {
  outline: OUTLINE,
  cream: '#F4EDE5',
  ink: '#291D19',
  sky: '#BDE8F7',
  grass: '#8BCB5C',
  red: '#E85A4F',
  yellow: '#FFD95A',
  blue: '#6EC1F0',
  green: '#6BBF59',
  purple: '#8E5BD0',
  orange: '#F08A24',
  pink: '#F27FA7',
};

export type PetFace = 'normal' | 'happy' | 'sad' | 'surprised' | 'closed';

/**
 * Dibuja a Scuffy en Canvas con la misma geometría que el SVG.
 * (x, y) = centro de la base; w = ancho del cuerpo en px.
 */
export function drawScuffy(g: CanvasRenderingContext2D, x: number, y: number, w: number, skin: SkinColors, face: PetFace = 'normal', opts: { flip?: boolean; rot?: number; squash?: number; look?: { x: number; y: number } | null; still?: boolean } = {}) {
  if (!paths) return;
  const s = w / 260;
  // Vida propia: respira, parpadea y mira (a lo que le digas o a su alrededor).
  const now = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
  const seed = (x * 0.013 + w * 0.07) % 7;
  const alive = !opts.still && !reducedMotion();
  const blinking = alive && face !== 'closed' && ((now + seed) % 3.9) < 0.13;
  const base = g.getTransform();
  g.save();
  g.translate(x, y);
  if (opts.rot) g.rotate(opts.rot);
  const sq = (opts.squash ?? 1) * (alive && opts.squash === undefined ? 1 + Math.sin(now * 2.4 + seed) * 0.022 : 1);
  g.scale((opts.flip ? -s : s) / Math.sqrt(sq), s * sq);
  g.translate(-150, -250);
  // Mirada: el punto a mirar pasa a coordenadas del personaje.
  let gaze = { x: 0, y: 0 };
  const cur = opts.look && typeof (base as DOMMatrix | undefined)?.transformPoint === 'function' && typeof DOMPoint !== 'undefined' ? g.getTransform() : null;
  if (opts.look && cur) {
    const dev = base.transformPoint(new DOMPoint(opts.look.x, opts.look.y));
    const p = cur.inverse().transformPoint(dev);
    const dx = p.x - 150, dy = p.y - 128;
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 120);
    gaze = { x: (dx / d) * 7 * k, y: (dy / d) * 6 * k };
  } else if (alive) {
    gaze = { x: Math.sin(now * 0.7 + seed) * 3, y: Math.sin(now * 0.43 + seed * 2) * 1.5 };
  }
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = OUTLINE;
  g.lineWidth = 6;
  // cola
  g.fillStyle = skin.fur;
  g.fill(paths.tail);
  g.save();
  g.clip(paths.tail);
  g.strokeStyle = skin.stripe;
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(262, 202); g.lineTo(262, 246);
  g.moveTo(270, 194); g.lineTo(300, 222);
  g.moveTo(274, 176); g.lineTo(310, 176);
  g.stroke();
  g.restore();
  g.strokeStyle = OUTLINE;
  g.lineWidth = 6;
  g.stroke(paths.tail);
  // orejas
  for (const m of [false, true]) {
    g.save();
    if (m) { g.translate(300, 0); g.scale(-1, 1); }
    g.fillStyle = skin.shade;
    g.fill(paths.earOut);
    g.stroke(paths.earOut);
    g.fillStyle = skin.earIn;
    g.fill(paths.earIn);
    g.restore();
  }
  // cuerpo
  g.fillStyle = skin.fur;
  g.fill(paths.body);
  g.save();
  g.clip(paths.body);
  g.fillStyle = skin.belly;
  g.beginPath();
  g.ellipse(BELLY.cx, BELLY.cy, BELLY.rx, BELLY.ry, 0, 0, Math.PI * 2);
  g.fill();

  g.restore();
  g.stroke(paths.body);
  // antifaz
  g.fillStyle = skin.mask;
  g.beginPath();
  g.ellipse(MASK_L.cx, MASK_L.cy, MASK_L.rx, MASK_L.ry, (MASK_L.rot * Math.PI) / 180, 0, Math.PI * 2);
  g.ellipse(300 - MASK_L.cx, MASK_L.cy, MASK_L.rx, MASK_L.ry, (-MASK_L.rot * Math.PI) / 180, 0, Math.PI * 2);
  g.fill();
  // morro claro por encima del antifaz
  g.fillStyle = skin.fur;
  g.fill(paths.muzzle);
  g.globalAlpha = 0.8;
  g.fillStyle = skin.belly;
  g.fill(paths.muzzle);
  g.globalAlpha = 1;
  g.save();
  g.clip(paths.body);
  g.beginPath();
  g.ellipse(BELLY.cx, BELLY.cy, BELLY.rx, BELLY.ry, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // ojos
  for (const e of [EYE_L, EYE_R]) {
    if (blinking && face !== 'surprised') {
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(e.cx - 20, e.cy + 2); g.quadraticCurveTo(e.cx, e.cy + 7, e.cx + 20, e.cy + 2);
      g.stroke();
      continue;
    }
    if (face === 'closed') {
      g.lineWidth = 7;
      g.beginPath();
      { g.moveTo(e.cx - 18, e.cy - 2); g.quadraticCurveTo(e.cx, e.cy + 13, e.cx + 18, e.cy - 2); }
      g.stroke();
      continue;
    }
    const big = face === 'surprised';
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(e.cx, e.cy, EYE_R_SIZE, 0, Math.PI * 2); g.fill();
    g.lineWidth = 5.5; g.stroke();
    const dy = face === 'sad' ? 4 : 0;
    const ir = big ? 14 : IRIS_R;
    const ix = e.cx + (e === EYE_L ? IRIS_IN : -IRIS_IN) * (opts.look ? 0.4 : 1) + gaze.x;
    const iy0 = e.cy + gaze.y;
    const grd = g.createLinearGradient(0, iy0 + dy - ir, 0, iy0 + dy + ir);
    grd.addColorStop(0, IRIS_TOP);
    grd.addColorStop(0.45, IRIS);
    grd.addColorStop(1, IRIS_BOTTOM);
    g.fillStyle = grd;
    g.save();
    g.beginPath(); g.arc(e.cx, e.cy, EYE_R_SIZE - 2.5, 0, Math.PI * 2); g.clip();
    if (!big) { g.beginPath(); g.arc(ix, iy0 + dy, ir, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#0B0B0D';
    g.beginPath(); g.arc(ix, iy0 + dy, big ? 14 : PUPIL_R, 0, Math.PI * 2); g.fill();
    g.restore();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(ix - (big ? 5 : 4.5), iy0 + dy - (big ? 6 : 10), big ? 2.2 : 5, 0, Math.PI * 2); g.fill();
    if (!big) { g.beginPath(); g.arc(ix + 6, iy0 + dy + 7, 2.2, 0, Math.PI * 2); g.fill(); }
  }
  // boca (sin nariz, como en el dibujo de referencia)
  g.lineWidth = 4.2;
  g.beginPath();
  if (face === 'sad') { g.moveTo(143, 168); g.bezierCurveTo(144, 163.5, 156, 163.5, 157, 168); g.stroke(); }
  else if (face === 'surprised') { g.fillStyle = '#1E1412'; g.ellipse(150, 166, 5.5, 7.5, 0, 0, Math.PI * 2); g.fill(); }
  else if (face === 'happy') {
    // sonrisa abierta con lengüita
    g.moveTo(137, 158); g.bezierCurveTo(138, 172, 162, 172, 163, 158); g.closePath();
    g.fillStyle = '#5A2320'; g.fill(); g.stroke();
    g.save(); g.clip();
    g.fillStyle = '#E8737A'; g.beginPath(); g.ellipse(150, 170, 9, 6, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  else { g.moveTo(138.5, 160); g.bezierCurveTo(139.5, 166.5, 144.5, 169.5, 150, 169.5); g.bezierCurveTo(155.5, 169.5, 160.5, 166.5, 161.5, 160); g.stroke(); }
  g.restore();
}

function reducedMotion() {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

export function txt(g: CanvasRenderingContext2D, s: string, x: number, y: number, size = 20, color = C.ink, align: CanvasTextAlign = 'center', weight = 800) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
}

export function bg(g: CanvasRenderingContext2D, top: string, bottom: string, w = 360, h = 640) {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, top);
  grd.addColorStop(1, bottom);
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
}

export function circle(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, stroke = true, lw = 3) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.lineWidth = lw;
    g.strokeStyle = C.outline;
    g.stroke();
  }
}

export const SYMBOLS = ['heart', 'star', 'moon', 'drop', 'leaf', 'paw', 'bolt', 'flower', 'cloud', 'diamond', 'note', 'mushroom'] as const;
export type Sym = (typeof SYMBOLS)[number];
export const SYMBOL_COLORS: Record<Sym, string> = {
  heart: '#E84A72', star: '#FFD95A', moon: '#B9A7F0', drop: '#6EC1F0', leaf: '#6BBF59', paw: '#A98778',
  bolt: '#F5B82E', flower: '#F27FA7', cloud: '#E7F2FA', diamond: '#59D0C4', note: '#8E5BD0', mushroom: '#E85A4F',
};

/** Dibuja un símbolo centrado en (x, y) de tamaño s (≈ diámetro). */
export function drawSymbol(g: CanvasRenderingContext2D, sym: Sym, x: number, y: number, s: number, fill?: string, stroke: string | null = C.outline, rot = 0, mirror = false) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale((mirror ? -1 : 1) * (s / 100), s / 100);
  g.beginPath();
  switch (sym) {
    case 'heart':
      g.moveTo(0, 38); g.bezierCurveTo(-60, 0, -48, -46, -18, -46); g.bezierCurveTo(-6, -46, 0, -36, 0, -30);
      g.bezierCurveTo(0, -36, 6, -46, 18, -46); g.bezierCurveTo(48, -46, 60, 0, 0, 38); break;
    case 'star':
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 48; const a = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); break;
    case 'moon':
      g.arc(0, 0, 44, Math.PI * 0.3, Math.PI * 1.7); g.bezierCurveTo(-10, -30, -10, 30, 26, 34); g.closePath(); break;
    case 'drop':
      g.moveTo(0, -48); g.bezierCurveTo(20, -18, 38, 4, 38, 18); g.arc(0, 18, 38, 0, Math.PI); g.bezierCurveTo(-38, 4, -20, -18, 0, -48); break;
    case 'leaf':
      g.moveTo(-40, 40); g.bezierCurveTo(-40, -20, 0, -46, 44, -44); g.bezierCurveTo(46, 0, 20, 40, -40, 40); break;
    case 'paw':
      g.ellipse(0, 16, 28, 24, 0, 0, Math.PI * 2);
      for (const [px, py] of [[-34, -14], [-12, -36], [12, -36], [34, -14]]) { g.moveTo(px + 12, py); g.ellipse(px, py, 12, 14, 0, 0, Math.PI * 2); }
      break;
    case 'bolt':
      g.moveTo(10, -48); g.lineTo(-30, 6); g.lineTo(-2, 6); g.lineTo(-12, 48); g.lineTo(32, -10); g.lineTo(4, -10); g.closePath(); break;
    case 'flower':
      for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; g.moveTo(Math.cos(a) * 26 + 20, Math.sin(a) * 26); g.arc(Math.cos(a) * 26, Math.sin(a) * 26, 20, 0, Math.PI * 2); }
      break;
    case 'cloud':
      g.moveTo(-40, 24); g.arc(-26, 6, 20, Math.PI * 0.6, Math.PI * 1.6); g.arc(4, -10, 28, Math.PI * 1.1, Math.PI * 1.95);
      g.arc(32, 8, 18, Math.PI * 1.4, Math.PI * 0.4); g.closePath(); break;
    case 'diamond':
      g.moveTo(0, -46); g.lineTo(38, -10); g.lineTo(0, 46); g.lineTo(-38, -10); g.closePath(); break;
    case 'note':
      g.ellipse(-14, 30, 18, 13, -0.4, 0, Math.PI * 2); g.moveTo(2, 28); g.lineTo(2, -44); g.lineTo(34, -32); g.lineTo(34, -18); g.lineTo(6, -28); break;
    case 'mushroom':
      g.moveTo(-46, 0); g.bezierCurveTo(-46, -50, 46, -50, 46, 0); g.closePath();
      g.rect(-16, 0, 32, 40); break;
  }
  g.fillStyle = fill ?? SYMBOL_COLORS[sym];
  g.fill();
  if (stroke) {
    g.lineWidth = 7;
    g.strokeStyle = stroke;
    g.lineJoin = 'round';
    g.stroke();
  }
  g.restore();
}

export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const randInt = (a: number, b: number) => Math.floor(rand(a, b + 1));
export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const inRect = (x: number, y: number, r: { x: number; y: number; w: number; h: number }) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** Botón dibujado en canvas. */
export function button(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, label: string, fill = '#fff', size = 22, pressed = false) {
  g.save();
  rr(g, r.x, r.y + (pressed ? 3 : 0), r.w, r.h, 16);
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 3.5;
  g.strokeStyle = C.outline;
  g.stroke();
  txt(g, label, r.x + r.w / 2, r.y + r.h / 2 + (pressed ? 3 : 0), size);
  g.restore();
}

export function keyDir(keys: Set<string>) {
  let x = 0;
  let y = 0;
  if (keys.has('ArrowLeft') || keys.has('a')) x -= 1;
  if (keys.has('ArrowRight') || keys.has('d')) x += 1;
  if (keys.has('ArrowUp') || keys.has('w')) y -= 1;
  if (keys.has('ArrowDown') || keys.has('s')) y += 1;
  return { x, y };
}

/** Chispas y confeti: pequeño sistema de partículas compartido. */
export class Particles {
  private ps: { x: number; y: number; vx: number; vy: number; t: number; life: number; c: string; r: number }[] = [];
  private texts: { x: number; y: number; t: number; s: string; c: string }[] = [];
  burst(x: number, y: number, color: string | string[], n = 12, speed = 260) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
      const c = Array.isArray(color) ? color[i % color.length] : color;
      this.ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, life: 0.5 + Math.random() * 0.4, c, r: 2.5 + Math.random() * 3 });
    }
  }
  pop(x: number, y: number, s: string, c: string = C.ink) {
    this.texts.push({ x, y, t: 0, s, c });
  }
  update(dt: number) {
    for (const p of this.ps) { p.t += dt; p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.ps = this.ps.filter((p) => p.t < p.life);
    for (const t of this.texts) t.t += dt;
    this.texts = this.texts.filter((t) => t.t < 0.9);
  }
  render(g: CanvasRenderingContext2D) {
    for (const p of this.ps) {
      g.globalAlpha = 1 - p.t / p.life;
      g.fillStyle = p.c;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    for (const t of this.texts) {
      g.globalAlpha = Math.min(1, 2 * (1 - t.t / 0.9));
      txt(g, t.s, t.x, t.y - t.t * 50, 22, t.c);
    }
    g.globalAlpha = 1;
  }
}

/** Punto de la boca de Scuffy dibujado con drawScuffy(x, y, w). */
export const mouthOf = (x: number, y: number, w: number) => ({ x, y: y - 85 * (w / 260) });

/** Pelota de fútbol / baloncesto / bolos. */
export function drawBall(g: CanvasRenderingContext2D, kind: 'soccer' | 'basket' | 'bowl' | 'beach', x: number, y: number, r: number, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
  g.fillStyle = kind === 'basket' ? '#F08A24' : kind === 'bowl' ? '#3B5BA9' : '#fff';
  g.fill();
  g.save(); g.clip();
  g.lineWidth = Math.max(1.5, r * 0.1); g.strokeStyle = C.outline;
  if (kind === 'basket') {
    g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
    g.beginPath(); g.arc(-r * 1.25, 0, r * 0.9, -1, 1); g.arc(r * 1.25, 0, r * 0.9, Math.PI - 1, Math.PI + 1); g.stroke();
  } else if (kind === 'soccer') {
    g.fillStyle = C.outline;
    const pent = (cx: number, cy: number, s: number) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; g.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); } g.closePath(); g.fill(); };
    pent(0, 0, r * 0.36);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; pent(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.3); }
  } else if (kind === 'bowl') {
    g.fillStyle = '#1E2E5C';
    for (const [dx, dy] of [[-0.25, -0.35], [0.1, -0.42], [-0.05, -0.1]]) { g.beginPath(); g.arc(dx * r, dy * r, r * 0.12, 0, 7); g.fill(); }
  } else {
    const cols = ['#E85A4F', '#FFD95A', '#6EC1F0'];
    for (let i = 0; i < 3; i++) { g.fillStyle = cols[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * 2.09, i * 2.09 + 1.05); g.fill(); }
  }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.beginPath(); g.ellipse(-r * 0.35, -r * 0.4, r * 0.28, r * 0.17, -0.6, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
  g.lineWidth = Math.max(2, r * 0.14); g.strokeStyle = C.outline; g.stroke();
  g.restore();
}
