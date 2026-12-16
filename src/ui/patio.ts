// Patio: escena apaisada a pantalla completa con canasta (nivel 3) y portería
// (nivel 5). En vertical la escena se gira 90° para jugar con el móvil de lado.
import { drawBall, drawScuffy, Particles, txt, type PetFace } from '../games/common';
import type { SkinColors } from '../pet/skins';
import type { SkyMix } from '../sky';
import type { sfx as Sfx } from '../audio';
import { h } from './dom';
import { ICON } from './icons';

export const PATIO_UNLOCK = { hoop: 3, goal: 5 } as const;
type BallKind = 'beach' | 'basket' | 'soccer';
const BALLS: { id: BallKind; level: number; label: string }[] = [
  { id: 'beach', level: 1, label: 'Pelota' },
  { id: 'basket', level: PATIO_UNLOCK.hoop, label: 'Balón de baloncesto' },
  { id: 'soccer', level: PATIO_UNLOCK.goal, label: 'Balón de fútbol' },
];
const BOUNCE: Record<BallKind, number> = { beach: 0.74, basket: 0.68, soccer: 0.6 };

export interface PatioOpts {
  level: number;
  skin: SkinColors;
  growth: number;
  sky: () => SkyMix | null;
  sfx: typeof Sfx;
  onScore: (what: 'basket' | 'goal') => void;
  onClose: () => void;
}

const INK = '#291D19';
const LH = 360; // alto lógico
const G = 1500;
const R = 17;

function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

export function openPatio(o: PatioOpts) {
  const hoopOn = o.level >= PATIO_UNLOCK.hoop;
  const goalOn = o.level >= PATIO_UNLOCK.goal;
  let kind: BallKind = (localStorage.getItem('scuffy.patioBall') as BallKind) || 'beach';
  if (!BALLS.some((b) => b.id === kind && b.level <= o.level)) kind = 'beach';

  // ---------- DOM ----------
  const canvas = h('canvas', { class: 'patio-canvas', 'aria-label': 'Patio: arrastra la pelota y lánzala' }) as HTMLCanvasElement;
  const back = h('button', { class: 'patio-btn-round', 'aria-label': 'Volver a la sala de juegos', html: ICON.left });
  const scoreEl = h('div', { class: 'patio-score', 'aria-live': 'polite' });
  const picker = h('div', { class: 'patio-picker', role: 'radiogroup', 'aria-label': 'Pelota' });
  const rot = h('div', { class: 'patio-rot' }, canvas, h('div', { class: 'patio-hud' }, back, scoreEl, picker));
  const turn = h('div', { class: 'patio-turn', 'aria-hidden': 'true', html: `<svg viewBox="0 0 64 64"><rect x="22" y="8" width="20" height="36" rx="5" fill="#fff" stroke="#fff" stroke-width="3"/><path d="M14 48 a22 22 0 0 0 36 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M46 44 l4 4 -5 3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>` });
  const overlay = h('div', { class: 'patio-overlay', role: 'dialog', 'aria-label': 'Patio' }, rot, turn);
  document.body.append(overlay);
  document.body.classList.add('in-game');
  const g = canvas.getContext('2d')!;

  const renderPicker = () => {
    picker.innerHTML = '';
    for (const b of BALLS) {
      const locked = b.level > o.level;
      const btn = h('button', {
        class: `patio-ball${kind === b.id ? ' on' : ''}${locked ? ' locked' : ''}`,
        role: 'radio', 'aria-checked': String(kind === b.id), 'aria-label': locked ? `${b.label}: nivel ${b.level}` : b.label,
      });
      const c = h('canvas', { width: '64', height: '64' }) as HTMLCanvasElement;
      const cg = c.getContext('2d');
      if (cg) drawBall(cg, b.id, 32, 32, 26, -0.4);
      btn.append(c);
      if (locked) btn.append(h('b', {}, String(b.level)));
      btn.addEventListener('click', () => {
        if (locked) { o.sfx.bad(); hint = { text: `Se desbloquea en el nivel ${b.level}`, t: 2 }; return; }
        kind = b.id;
        localStorage.setItem('scuffy.patioBall', kind);
        o.sfx.pop();
        renderPicker();
      });
      picker.append(btn);
    }
  };
  renderPicker();

  // ---------- tamaño y giro ----------
  let W = 640, portrait = false, dpr = 1, cw = 0, ch = 0;
  const fit = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    portrait = vh > vw;
    cw = portrait ? vh : vw;
    ch = portrait ? vw : vh;
    rot.style.width = `${cw}px`;
    rot.style.height = `${ch}px`;
    rot.style.transform = portrait ? `translate(${vw}px, 0) rotate(90deg)` : 'none';
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    W = Math.max(520, (LH * cw) / ch);
    layout();
  };

  // ---------- geometría ----------
  let ground = LH - 62;
  const hoop = { board: 46, top: 0, bot: 0, rim: 140, x1: 0, x2: 0 };
  const goal = { x: 0, bar: 0, right: 0 };
  const layout = () => {
    ground = LH - 62;
    hoop.board = 48; hoop.rim = 132; hoop.top = hoop.rim - 70; hoop.bot = hoop.rim + 16;
    hoop.x1 = hoop.board + 6; hoop.x2 = hoop.x1 + 66;
    goal.right = W - 14; goal.x = W - 118; goal.bar = ground - 104;
  };

  // ---------- estado ----------
  const fx = new Particles();
  const ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0 };
  const pet = {
    x: 0, hop: 0, hopV: 0, flip: false, squash: 1, face: 'normal' as PetFace, faceT: 0, cool: 0,
    think: 1.2, // pausa antes de ir a por la pelota (deja jugar al usuario)
    aim: null as null | 'pass' | 'hoop' | 'goal',
    dir: 1, // hacia dónde chutará
    party: 0, // celebración
    kickT: 0, // inclinación al chutar
    fuss: 0, // saltitos de impaciencia mientras sujetas la pelota
    onHead: 0, // la pelota se le ha quedado encima
    stall: 0, // tiempo intentando llegar sin conseguir chutar
  };
  type Who = 'user' | 'pet';
  let lastTouch: Who | null = null;
  let you = 0, him = 0;
  let drag: { dx: number; dy: number; hist: { x: number; y: number; t: number }[] } | null = null;
  let thrown = false, scored = false, streak = 0;
  let baskets = 0, goals = 0;
  let inGoal = false, goalBack = 0;
  let swish = 0, netPush = 0;
  let hint: { text: string; t: number } | null = { text: 'Lánzale la pelota: ¡Scuffy juega contigo!', t: 4.5 };
  let prevY = 0;
  let t0 = performance.now();
  let raf = 0;
  const clouds = Array.from({ length: 5 }, (_, i) => ({ x: i * 170 + Math.random() * 80, y: 30 + Math.random() * 70, s: 0.7 + Math.random() * 0.6, v: 4 + Math.random() * 6 }));
  const flowers = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), c: ['#F27FA7', '#FFD95A', '#fff', '#B9A7F0'][Math.floor(Math.random() * 4)] }));
  const stars = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: Math.random() * 1.4 + 0.4 }));

  if (import.meta.env.DEV) (window as unknown as { __patio: unknown }).__patio = { ball, pet, get W() { return W; }, get ground() { return ground; } };
  fit();
  ball.x = W * 0.68; ball.y = ground - R;
  pet.x = W * 0.42;

  const updateScore = () => {
    if (!hoopOn && !goalOn) { scoreEl.hidden = true; return; }
    scoreEl.hidden = false;
    scoreEl.innerHTML = `<span class="side">Tú <b>${you}</b></span><i>–</i><span class="side"><b>${him}</b> Scuffy</span>${streak > 1 ? `<span class="streak">×${streak}</span>` : ''}`;
    scoreEl.setAttribute('aria-label', `Tú ${you}, Scuffy ${him}`);
  };
  updateScore();

  // ---------- física ----------
  const PS = 0.6 + 0.4 * o.growth;
  const petOval = () => ({ cx: pet.x + 6 * PS, cy: ground - 64 * PS - pet.hop, rx: 72 * PS, ry: 60 * PS });

  const bouncePoint = (px: number, py: number, pr: number, e = 0.5) => {
    const dx = ball.x - px, dy = ball.y - py;
    const d = Math.hypot(dx, dy), min = R + pr;
    if (d >= min || d === 0) return;
    const nx = dx / d, ny = dy / d;
    ball.x = px + nx * min; ball.y = py + ny * min;
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      ball.vx -= (1 + e) * vn * nx; ball.vy -= (1 + e) * vn * ny;
      if (-vn > 120) o.sfx.bounce(Math.min(0.6, -vn / 1400));
    }
  };

  const score = (what: 'basket' | 'goal') => {
    const isB = what === 'basket';
    if (isB) swish = 1; else { netPush = 1; goalBack = 1.3; }
    const px = isB ? (hoop.x1 + hoop.x2) / 2 : goal.x + 60;
    const py = isB ? hoop.rim : goal.bar + 40;
    fx.burst(px, py, ['#FFD95A', '#E85A4F', '#6EC1F0', '#7DBB6A', '#F27FA7'], 26, 330);
    pet.aim = null;
    if (lastTouch === 'pet') {
      // ¡ha marcado Scuffy!
      him++;
      fx.pop(px, py - 34, isB ? '¡Canasta de Scuffy!' : '¡Gol de Scuffy!', '#8E5BD0');
      o.sfx.giggle(); o.sfx.trumpet();
      pet.party = 1.8; pet.face = 'happy'; pet.faceT = 1.8;
      lastTouch = null;
    } else if (lastTouch !== 'user') {
      o.sfx.pop();
    } else {
      scored = true;
      streak++;
      if (isB) baskets++; else goals++;
      you++;
      fx.pop(px, py - 34, `${isB ? '¡Canasta!' : '¡Gol!'}${streak > 1 ? ` ×${streak}` : ''}`, streak > 2 ? '#E8A400' : INK);
      o.sfx.coin();
      if (streak > 2) o.sfx.trumpet();
      // Scuffy lo celebra contigo
      pet.party = 1.1; pet.face = 'happy'; pet.faceT = 1.1;
      o.onScore(what);
    }
    pet.think = 1.6;
    updateScore();
  };
  void baskets; void goals;

  // ---------- Scuffy juega ----------
  const minX = 70;
  const maxX = () => (goalOn ? goal.x - 60 * PS - 12 : W - 70);
  const reach = () => 80 * PS + R; // distancia del centro de Scuffy a la pelota al chutar
  /** Velocidad para que la pelota pase por (tx, ty) bajando, con un arco de `lift` px. */
  const lob = (tx: number, ty: number, lift: number) => {
    const x0 = ball.x, y0 = ball.y;
    const apex = Math.min(y0, ty) - lift;
    const vy = -Math.sqrt(2 * G * Math.max(1, y0 - apex));
    const t = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * (y0 - ty)))) / G;
    let vx = (tx - x0) / Math.max(0.2, t);
    vx = Math.max(-1150, Math.min(1150, vx));
    return { vx, vy };
  };
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const planAim = () => {
    const r = Math.random();
    if (goalOn && r < 0.34) pet.aim = 'goal';
    else if (hoopOn && r < (goalOn ? 0.62 : 0.45)) pet.aim = 'hoop';
    else pet.aim = 'pass';
    pet.dir = pet.aim === 'goal' ? 1 : pet.aim === 'hoop' ? -1 : ball.x < W / 2 ? 1 : -1;
  };
  const kick = () => {
    let v: { vx: number; vy: number };
    if (pet.aim === 'hoop') {
      v = lob((hoop.x1 + hoop.x2) / 2 + rnd(-34, 34), hoop.rim, rnd(45, 85));
    } else if (pet.aim === 'goal') {
      v = lob(goal.x + 20, goal.bar + rnd(-36, 70), rnd(20, 70));
    } else {
      // pase: te la devuelve por el aire hacia el centro
      v = lob(rnd(W * 0.32, W * 0.62), ground - rnd(110, 170), rnd(30, 90));
    }
    ball.vx = v.vx; ball.vy = v.vy;
    lastTouch = 'pet';
    thrown = false;
    pet.stall = 0;
    pet.cool = 0.9; pet.think = pet.aim === 'pass' ? 2.2 : 1.4;
    pet.kickT = 0.28; pet.squash = 0.84;
    pet.flip = pet.dir < 0;
    pet.face = pet.aim === 'pass' ? 'happy' : 'surprised'; pet.faceT = 0.5;
    if (pet.aim !== 'pass') fx.pop(pet.x, ground - 150 * PS, pet.aim === 'goal' ? '¡Chut!' : '¡Tiro!', '#8E5BD0');
    pet.aim = null;
    o.sfx.kick();
  };
  const petLive = (dt: number) => {
    pet.cool -= dt;
    pet.kickT = Math.max(0, pet.kickT - dt);
    pet.squash += (1 - pet.squash) * Math.min(1, dt * 10);
    pet.hopV -= 1300 * dt;
    pet.hop = Math.max(0, pet.hop + pet.hopV * dt);
    const grounded = pet.hop === 0;
    if (grounded && pet.hopV < 0) { if (pet.hopV < -200) pet.squash = 0.88; pet.hopV = 0; }
    if (pet.faceT > 0) { pet.faceT -= dt; if (pet.faceT <= 0) pet.face = 'normal'; }

    // celebración: saltos de alegría
    if (pet.party > 0) {
      pet.party -= dt;
      if (grounded) { pet.hopV = 360; pet.flip = !pet.flip; }
      return;
    }
    // sujetas la pelota: te mira y da saltitos de impaciencia
    if (drag) {
      pet.flip = ball.x < pet.x;
      pet.fuss -= dt;
      if (grounded && pet.fuss <= 0) { pet.hopV = 190 + Math.random() * 90; pet.fuss = 0.55 + Math.random() * 0.5; }
      pet.think = Math.min(pet.think, 0.55);
      return;
    }
    // pelota en la portería o sobre el larguero: se aparta y espera
    if (inGoal || goalBack > 0 || (goalOn && ball.x > goal.x - R && ball.y < goal.bar)) {
      const away = Math.min(maxX() - 70, goal.x - 300);
      if (pet.x > away) { pet.x -= Math.min(pet.x - away, 200 * dt); if (grounded) pet.hopV = 180; }
      pet.flip = false; pet.stall = 0;
      return;
    }
    const speed = Math.hypot(ball.vx, ball.vy);
    if (pet.face === 'normal' && speed > 500 && Math.abs(ball.x - pet.x) < 160) { pet.face = 'surprised'; pet.faceT = 0.3; }

    // se le ha quedado la pelota encima: salto y cabezazo
    if (pet.onHead > 0.3 && grounded) { pet.hopV = 430; pet.onHead = 0; pet.cool = 0; if (!pet.aim) planAim(); return; }
    // cabezazo: la pelota cae cerca de su cabeza → salta a por ella
    const ov = petOval();
    const headY = ov.cy - ov.ry;
    if (grounded && pet.cool <= 0 && ball.vy > 0 && Math.abs(ball.x - ov.cx) < 60 && ball.y < headY - 20 && ball.y > headY - 190) {
      pet.hopV = 470; pet.cool = 0.5; pet.face = 'surprised'; pet.faceT = 0.4;
      if (!pet.aim) planAim();
      return;
    }
    if (pet.think > 0) { pet.think -= dt; pet.stall = 0; pet.flip = ball.x < pet.x; return; }

    // dónde va a caer la pelota
    let bx = ball.x;
    if (ball.y < ground - R - 2) {
      const h0 = ground - R - ball.y;
      const t = (ball.vy + Math.sqrt(ball.vy * ball.vy + 2 * G * h0)) / G;
      bx = Math.max(R, Math.min(W - R, ball.x + ball.vx * t * 0.85));
    }
    if (!pet.aim) planAim();
    let spot = bx - pet.dir * reach();
    if (spot < minX || spot > maxX()) {
      // desde ese lado no llega: se la pasa hacia el otro lado
      pet.aim = 'pass'; pet.dir = -pet.dir;
      spot = bx - pet.dir * reach();
    }
    const reachable = spot >= minX && spot <= maxX();
    spot = Math.max(minX, Math.min(maxX(), spot));
    const dist = spot - pet.x;
    // plan B: si lleva rato sin poder chutar, la empuja hacia el centro como pueda
    pet.stall += dt;
    if (pet.stall > 3.2 && grounded && Math.abs(ball.x - pet.x) < reach() + 60 && ball.y > ground - R - 60) {
      pet.hopV = 300; ball.vx = (ball.x < W / 2 ? 1 : -1) * rnd(300, 420); ball.vy = -rnd(380, 520);
      pet.flip = ball.x < pet.x; lastTouch = 'pet'; pet.cool = 0.8; pet.think = 1.2; pet.aim = null; pet.stall = 0; pet.squash = 0.85;
      o.sfx.kick();
      return;
    }
    const run = 170 + 120 * o.growth;
    if (Math.abs(dist) > 10) {
      // corre dando saltitos; si la pelota está en medio, la salta
      const between = Math.sign(bx - pet.x) === Math.sign(dist) && Math.abs(bx - pet.x) < Math.abs(dist);
      if (grounded) pet.hopV = between && Math.abs(bx - pet.x) < reach() + 30 ? 520 : 200;
      pet.x += Math.sign(dist) * Math.min(Math.abs(dist), run * dt * (grounded ? 0.6 : 1));
      pet.flip = dist < 0;
    } else {
      pet.flip = pet.dir < 0;
      const low = ball.y > ground - R - 34 && Math.abs(ball.vy) < 380;
      const near = Math.abs(ball.x - (pet.x + pet.dir * reach())) < 34;
      if (grounded && pet.cool <= 0 && low && near && reachable) kick();
      else if (grounded && pet.cool <= 0 && low && !reachable && Math.abs(ball.x - pet.x) < reach() + 30) {
        // pegada a la pared o a la portería: un empujoncito hacia el centro
        pet.hopV = 260; ball.vx = (ball.x < W / 2 ? 1 : -1) * rnd(260, 380); ball.vy = -380;
        lastTouch = 'pet'; pet.cool = 0.8; pet.think = 1.2; pet.aim = null; o.sfx.kick();
      }
    }
  };
  const tapPet = () => {
    if (pet.hop === 0) pet.hopV = 400;
    pet.squash = 0.8; pet.face = 'happy'; pet.faceT = 0.8;
    const ov = petOval();
    fx.burst(ov.cx, ov.cy - ov.ry, ['#F27FA7', '#FFD95A', '#fff'], 10, 200);
    o.sfx.giggle();
  };

  const step = (dt: number) => {
    const now = performance.now() / 1000;
    prevY = ball.y;
    // --- pelota ---
    if (!drag) {
      ball.vy += G * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.y > ground - R) {
        ball.y = ground - R;
        if (thrown && !scored && ball.vy > 150) { streak = 0; updateScore(); }
        thrown = false;
        if (ball.vy > 120) o.sfx.bounce(Math.min(1, ball.vy / 1200));
        ball.vy = ball.vy > 70 ? -ball.vy * BOUNCE[kind] : 0;
        ball.vx *= 0.9;
      }
      if (ball.y < R - 200) ball.vy = Math.abs(ball.vy) * 0.3;
      if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx) * 0.7; }
      if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx) * 0.7; }
      if (ball.y >= ground - R - 0.5 && ball.vy === 0) {
        ball.vx *= Math.pow(0.4, dt);
        if (Math.abs(ball.vx) < 5) ball.vx = 0;
      }
      // canasta
      if (hoopOn) {
        if (ball.y > hoop.top - R * 0.5 && ball.y < hoop.bot + R * 0.5 && ball.x - R < hoop.board + 3) {
          ball.x = hoop.board + 3 + R;
          if (ball.vx < 0) { ball.vx = -ball.vx * 0.6; o.sfx.bounce(0.4); }
        }
        bouncePoint(hoop.board, hoop.top, 3);
        bouncePoint(hoop.x1, hoop.rim, 2.5, 0.45);
        bouncePoint(hoop.x2, hoop.rim, 2.5, 0.45);
        if (ball.vy > 0 && prevY < hoop.rim && ball.y >= hoop.rim && ball.x > hoop.x1 + 3 && ball.x < hoop.x2 - 3) {
          ball.vx *= 0.4; ball.vy *= 0.6;
          score('basket');
        }
      }
      // portería
      if (goalOn) {
        if (ball.x > goal.x - 4 && prevY + R <= goal.bar + 1 && ball.y + R > goal.bar && ball.vy > 0) {
          ball.y = goal.bar - R; ball.vy = -ball.vy * 0.5;
          if (Math.abs(ball.vy) > 90) o.sfx.bounce(0.4);
        }
        bouncePoint(goal.x, goal.bar, 4);
        // sobre el larguero no se queda: rueda y cae por delante
        if (ball.x > goal.x - 4 && Math.abs(ball.y - (goal.bar - R)) < 6 && Math.abs(ball.vy) < 90) {
          ball.vx = Math.min(ball.vx - 600 * dt, -40);
        }
        const was = inGoal;
        inGoal = ball.x - R * 0.5 > goal.x && ball.y - R * 0.3 > goal.bar;
        if (!was && inGoal && ball.vx > 0) score('goal');
        if (!inGoal) goalBack = 0;
        if (inGoal) {
          if (ball.x + R > goal.right - 4) { ball.x = goal.right - 4 - R; ball.vx = -Math.abs(ball.vx) * 0.1; netPush = Math.max(netPush, 0.6); }
          if (ball.y - R < goal.bar + 4) { ball.y = goal.bar + 4 + R; ball.vy = Math.abs(ball.vy) * 0.3; }
          if (goalBack > 0) {
            goalBack -= dt;
            if (goalBack <= 0) { ball.vx = -460; ball.vy = -180; lastTouch = null; }
          }
        }
      }
      // Scuffy
      const ov = petOval();
      const A = ov.rx + R * 0.8, B = ov.ry + R * 0.8;
      const dx = ball.x - ov.cx, dy = ball.y - ov.cy;
      const d = (dx * dx) / (A * A) + (dy * dy) / (B * B);
      if (d < 1) {
        const k = 1 / Math.sqrt(Math.max(d, 1e-4));
        ball.x = ov.cx + dx * k;
        ball.y = Math.min(ground - R, ov.cy + dy * k);
        let nx = dx / (A * A), ny = dy / (B * B);
        const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        const vn = ball.vx * nx + ball.vy * ny;
        const sp = Math.hypot(ball.vx, ball.vy);
        if (vn < 0) { ball.vx -= 1.7 * vn * nx; ball.vy -= 1.7 * vn * ny; }
        if ((sp > 240 || pet.hop > 20) && pet.cool <= 0.3) {
          pet.cool = 0.45;
          pet.squash = 0.82;
          if (ny < -0.3 && pet.hop > 20) {
            // cabezazo dirigido: a canasta, a portería o de vuelta al centro
            if (!pet.aim) planAim();
            const v = pet.aim === 'hoop' ? lob((hoop.x1 + hoop.x2) / 2 + rnd(-40, 40), hoop.rim, rnd(30, 70))
              : pet.aim === 'goal' ? lob(goal.x + 20, goal.bar + rnd(-30, 70), rnd(10, 50))
              : { vx: (ball.x < W / 2 ? 1 : -1) * rnd(120, 260), vy: -520 - Math.random() * 120 };
            ball.vx = v.vx; ball.vy = Math.min(v.vy, -260);
            lastTouch = 'pet'; thrown = false; pet.aim = null; pet.think = 1.2;
            fx.pop(ball.x, ball.y - 30, '¡Cabezazo!', '#8E5BD0');
          } else if (ny < -0.3) ball.vy = Math.min(ball.vy, -420 - Math.random() * 120);
          pet.face = 'surprised'; pet.faceT = 0.5;
          o.sfx.boing();
        } else if (ny < -0.6 && Math.abs(ball.vy) < 70) {
          ball.vx += (nx >= 0 ? 1 : -1) * 110;
        }
        if (ny < -0.3 && sp < 240) pet.onHead += dt; else pet.onHead = 0;
      } else {
        pet.onHead = 0;
      }
      ball.a += (ball.vx * dt) / R;
    }

    petLive(dt);
    if (swish > 0) swish = Math.max(0, swish - dt * 2.2);
    if (netPush > 0) netPush = Math.max(0, netPush - dt * 2.5);
    if (hint) { hint.t -= dt; if (hint.t <= 0) hint = null; }
    for (const c of clouds) { c.x += c.v * dt; if (c.x > W + 120) c.x = -140; }
    fx.update(dt);
    void now;
  };

  // ---------- dibujo ----------
  const draw = () => {
    const sky = o.sky();
    const night = sky?.night ?? 0, dusk = sky?.dusk ?? 0, golden = sky?.golden ?? 0;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const k = canvas.height / LH;
    g.setTransform(k, 0, 0, k, 0, 0);
    // cielo
    let top = '#6FC0EE', bot = '#D4F0FB';
    if (golden) { top = mix(top, '#F5A76D', golden); bot = mix(bot, '#FFE3A8', golden); }
    if (dusk) { top = mix(top, '#3E3C7E', dusk); bot = mix(bot, '#F29C7C', dusk); }
    if (night) { top = mix(top, '#0E1233', night); bot = mix(bot, '#2B3470', night); }
    const sg = g.createLinearGradient(0, 0, 0, ground);
    sg.addColorStop(0, top); sg.addColorStop(1, bot);
    g.fillStyle = sg; g.fillRect(0, 0, W, ground);
    if (night > 0.05) {
      g.fillStyle = `rgba(255,255,255,${0.8 * night})`;
      for (const s of stars) { g.beginPath(); g.arc(s.x * W, s.y * ground, s.r, 0, 7); g.fill(); }
    }
    // sol / luna
    if (sky?.sun.visible) {
      const sx = sky.sun.x * W, sy = 30 + sky.sun.y * (ground - 120);
      const halo = g.createRadialGradient(sx, sy, 10, sx, sy, 70);
      halo.addColorStop(0, 'rgba(255,236,150,.55)'); halo.addColorStop(1, 'rgba(255,236,150,0)');
      g.fillStyle = halo; g.beginPath(); g.arc(sx, sy, 70, 0, 7); g.fill();
      g.fillStyle = '#FFE36E'; g.beginPath(); g.arc(sx, sy, 22, 0, 7); g.fill();
    } else if (sky?.moon.visible) {
      const mx = sky.moon.x * W, my = 30 + sky.moon.y * (ground - 120);
      g.fillStyle = '#F4F1DE'; g.beginPath(); g.arc(mx, my, 16, 0, 7); g.fill();
      g.fillStyle = top; g.beginPath(); g.arc(mx + 7, my - 4, 14, 0, 7); g.fill();
    }
    // nubes
    g.fillStyle = `rgba(255,255,255,${0.9 - night * 0.7})`;
    for (const c of clouds) {
      g.beginPath();
      g.ellipse(c.x, c.y, 46 * c.s, 15 * c.s, 0, 0, 7);
      g.ellipse(c.x - 18 * c.s, c.y - 9 * c.s, 22 * c.s, 16 * c.s, 0, 0, 7);
      g.ellipse(c.x + 14 * c.s, c.y - 13 * c.s, 26 * c.s, 19 * c.s, 0, 0, 7);
      g.fill();
    }
    // colinas
    const hill = (y: number, amp: number, col: string, ph: number) => {
      g.fillStyle = col;
      g.beginPath(); g.moveTo(0, ground);
      for (let x = 0; x <= W; x += 16) g.lineTo(x, y - Math.sin(x / 120 + ph) * amp - Math.sin(x / 47 + ph * 2) * amp * 0.25);
      g.lineTo(W, ground); g.closePath(); g.fill();
    };
    hill(ground - 92, 16, mix('#A9D99A', '#2E3B5E', night * 0.8), 1);
    hill(ground - 66, 12, mix('#8DC97E', '#28344F', night * 0.8), 3);
    // árboles tras la valla
    const tree = (x: number, s: number) => {
      g.save(); g.translate(x, ground - 52);
      g.fillStyle = '#8B5E3C'; g.strokeStyle = INK; g.lineWidth = 2.5;
      g.beginPath(); g.rect(-5 * s, -40 * s, 10 * s, 40 * s); g.fill(); g.stroke();
      const blobs: [number, number, number][] = [[0, -62, 30], [-22, -46, 20], [22, -46, 22]];
      g.lineWidth = 5;
      for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(bx * s, by * s, br * s, 0, 7); g.stroke(); }
      g.fillStyle = mix('#6DB25C', '#2D4A3A', night * 0.7);
      for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(bx * s, by * s, br * s, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.18)';
      g.beginPath(); g.arc(-8 * s, -72 * s, 12 * s, 0, 7); g.fill();
      g.restore();
    };
    tree(W * 0.22, 1); tree(W * 0.31, 1.25); tree(W * 0.7, 0.95); tree(W * 0.78, 0.8);
    // valla
    const fy = ground - 50;
    g.fillStyle = '#F2E7D8'; g.strokeStyle = INK; g.lineWidth = 2;
    g.fillRect(0, fy + 14, W, 7); g.strokeRect(-2, fy + 14, W + 4, 7);
    g.fillRect(0, fy + 38, W, 7); g.strokeRect(-2, fy + 38, W + 4, 7);
    for (let x = 4; x < W; x += 24) {
      g.fillStyle = mix('#FFF8EE', '#8C8FA8', night * 0.6);
      g.beginPath(); g.moveTo(x, ground); g.lineTo(x, fy + 8); g.lineTo(x + 8, fy); g.lineTo(x + 16, fy + 8); g.lineTo(x + 16, ground); g.closePath(); g.fill(); g.stroke();
    }
    // césped con franjas
    for (let i = 0; i * 60 < W; i++) {
      g.fillStyle = mix(i % 2 ? '#86C673' : '#7CBD68', '#2C4A3A', night * 0.7);
      g.fillRect(i * 60, ground, 60, LH - ground);
    }
    g.fillStyle = mix('#5E9E4E', '#203A2E', night * 0.7); g.fillRect(0, ground - 2, W, 4);
    for (const f of flowers) { g.fillStyle = f.c; g.globalAlpha = 1 - night * 0.6; g.beginPath(); g.arc(f.x * W, ground + 10 + f.y * (LH - ground - 16), 2.4, 0, 7); g.fill(); }
    g.globalAlpha = 1;

    // ---- canasta (detrás) ----
    g.save();
    if (!hoopOn) { g.globalAlpha = 0.33; g.setLineDash([6, 6]); }
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = '#5C6B7A'; g.strokeStyle = INK; g.lineWidth = 3;
    g.beginPath(); g.rect(hoop.board - 16, hoop.bot - 6, 8, ground - hoop.bot + 6); g.fill(); g.stroke();
    g.beginPath(); g.rect(hoop.board - 22, ground - 6, 20, 9); g.fill(); g.stroke();
    g.fillStyle = '#fff';
    g.beginPath(); g.rect(hoop.board - 8, hoop.top, 10, hoop.bot - hoop.top); g.fill(); g.stroke();
    g.strokeStyle = '#E85A4F'; g.beginPath(); g.moveTo(hoop.board - 3, hoop.rim - 28); g.lineTo(hoop.board - 3, hoop.rim - 6); g.stroke();
    g.strokeStyle = '#B8402F'; g.lineWidth = 3.5;
    g.beginPath(); g.ellipse((hoop.x1 + hoop.x2) / 2, hoop.rim, (hoop.x2 - hoop.x1) / 2, 5, 0, Math.PI, Math.PI * 2); g.stroke();
    g.restore();
    // ---- portería (detrás) ----
    g.save();
    if (!goalOn) { g.globalAlpha = 0.33; g.setLineDash([6, 6]); }
    const push = netPush * 14;
    g.fillStyle = 'rgba(255,255,255,.18)';
    g.beginPath(); g.moveTo(goal.x, goal.bar); g.lineTo(goal.right + push, goal.bar + 6); g.lineTo(goal.right + push, ground); g.lineTo(goal.x + 24, ground); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2;
    g.save(); g.clip();
    for (let i = -20; i < 30; i++) {
      g.beginPath(); g.moveTo(goal.x + i * 10, goal.bar); g.lineTo(goal.x + i * 10 + 130 + push, ground); g.stroke();
      g.beginPath(); g.moveTo(goal.x + i * 10, ground); g.lineTo(goal.x + i * 10 + 130 + push, goal.bar); g.stroke();
    }
    g.restore();
    g.strokeStyle = '#D9D9D9'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(goal.x + 24, ground); g.lineTo(goal.right + push, goal.bar + 8); g.stroke();
    g.restore();

    // ---- Scuffy ----
    g.fillStyle = 'rgba(41,29,25,.16)';
    g.beginPath(); g.ellipse(pet.x + 6 * PS, ground + 2, 64 * PS * (1 - pet.hop / 300), 8, 0, 0, 7); g.fill();
    const lookP = { x: ball.x, y: ball.y };
    const lean = pet.kickT > 0 ? (pet.flip ? -1 : 1) * 0.22 * (pet.kickT / 0.28) : 0;
    drawScuffy(g, pet.x, ground - pet.hop, 170 * PS, o.skin, pet.face, { look: lookP, flip: pet.flip, rot: lean || undefined, squash: Math.abs(pet.squash - 1) > 0.005 ? pet.squash : undefined });

    // ---- pelota ----
    const air = Math.max(0, ground - R - ball.y);
    g.fillStyle = `rgba(41,29,25,${0.22 * Math.max(0.3, 1 - air / 260)})`;
    g.beginPath(); g.ellipse(ball.x, ground + 1, R * Math.max(0.4, 1 - air / 300), 4, 0, 0, 7); g.fill();
    drawBall(g, kind, ball.x, ball.y, R, ball.a);

    // ---- canasta (delante: aro y red) ----
    g.save();
    if (!hoopOn) { g.globalAlpha = 0.33; g.setLineDash([6, 6]); }
    const w = hoop.x2 - hoop.x1, st = 1 + swish * 0.35, nb = 13 - swish * 4;
    const ny = hoop.rim + 40 * st;
    g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= 4; i++) { const t = i / 4; g.moveTo(hoop.x1 + w * t, hoop.rim + 2); g.lineTo(hoop.x1 + nb + (w - nb * 2) * t + Math.sin(i + swish * 9) * swish * 3, ny); }
    for (let j = 1; j <= 3; j++) { const t = j / 3; const y = hoop.rim + 40 * st * t; g.moveTo(hoop.x1 + nb * t, y); g.lineTo(hoop.x2 - nb * t, y); }
    g.stroke();
    g.strokeStyle = '#E85A4F'; g.lineWidth = 4.5;
    g.beginPath(); g.ellipse((hoop.x1 + hoop.x2) / 2, hoop.rim, w / 2, 5, 0, 0, Math.PI); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(hoop.board + 2, hoop.rim + 1); g.lineTo(hoop.x1, hoop.rim + 1); g.stroke();
    g.restore();
    // ---- portería (delante: postes) ----
    g.save();
    if (!goalOn) { g.globalAlpha = 0.33; g.setLineDash([6, 6]); }
    g.lineJoin = 'round';
    g.strokeStyle = INK; g.lineWidth = 9;
    g.beginPath(); g.moveTo(goal.x, ground + 2); g.lineTo(goal.x, goal.bar); g.lineTo(goal.right + push * 0.3, goal.bar); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(goal.x, ground + 2); g.lineTo(goal.x, goal.bar); g.lineTo(goal.right + push * 0.3, goal.bar); g.stroke();
    g.restore();
    // candados
    const lockPill = (x: number, y: number, lv: number) => {
      g.fillStyle = 'rgba(255,255,255,.9)';
      g.beginPath(); g.roundRect(x - 30, y - 13, 60, 26, 13); g.fill();
      txt(g, `🔒 Nv ${lv}`, x, y + 5, 13, '#5D4A40', 'center', 800);
    };
    if (!hoopOn) lockPill((hoop.x1 + hoop.x2) / 2, hoop.rim - 30, PATIO_UNLOCK.hoop);
    if (!goalOn) lockPill(goal.x + 52, goal.bar + 44, PATIO_UNLOCK.goal);

    fx.render(g);
    if (hint) {
      g.globalAlpha = Math.min(1, hint.t * 2);
      g.fillStyle = 'rgba(41,29,25,.6)';
      g.font = '800 15px ui-rounded, Nunito, system-ui, sans-serif';
      const tw = g.measureText(hint.text).width + 28;
      g.beginPath(); g.roundRect(W / 2 - tw / 2, LH - 38, tw, 28, 14); g.fill();
      txt(g, hint.text, W / 2, LH - 19, 15, '#fff', 'center', 800);
      g.globalAlpha = 1;
    }
    // atardecer / noche sobre todo
    if (night > 0.05) { g.fillStyle = `rgba(10,12,40,${night * 0.28})`; g.fillRect(0, 0, W, LH); }
  };

  const loop = (now: number) => {
    const dt = Math.min(0.033, (now - t0) / 1000);
    t0 = now;
    // dos subpasos: la pelota rápida no atraviesa el aro
    step(dt / 2); step(dt / 2);
    draw();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame((n) => { t0 = n; loop(n); });

  // ---------- entrada ----------
  const toLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const k = LH / ch;
    if (portrait) return { x: (e.clientY - r.top) * k, y: (r.right - e.clientX) * k };
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = toLocal(e);
    if (Math.hypot(p.x - ball.x, p.y - ball.y) > R + 26) {
      const ov = petOval();
      if (((p.x - ov.cx) / (ov.rx + 10)) ** 2 + ((p.y - ov.cy) / (ov.ry + 16)) ** 2 < 1) tapPet();
      return;
    }
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag = { dx: ball.x - p.x, dy: ball.y - p.y, hist: [{ x: p.x, y: p.y, t: performance.now() }] };
    ball.vx = ball.vy = 0;
    goalBack = 0;
    hint = null;
    o.sfx.tap();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = toLocal(e);
    const nx = Math.max(R, Math.min(W - R, p.x + drag.dx));
    const ny = Math.max(R, Math.min(ground - R, p.y + drag.dy));
    ball.a += (nx - ball.x) / R;
    ball.x = nx; ball.y = ny;
    drag.hist.push({ x: p.x, y: p.y, t: performance.now() });
    if (drag.hist.length > 6) drag.hist.shift();
  });
  const up = () => {
    if (!drag) return;
    const hs = drag.hist, a = hs[0], b = hs[hs.length - 1];
    const dt = Math.max(16, b.t - a.t) / 1000;
    let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
    const sp = Math.hypot(vx, vy);
    if (sp > 1500) { vx *= 1500 / sp; vy *= 1500 / sp; }
    ball.vx = vx; ball.vy = vy;
    drag = null;
    lastTouch = 'user';
    pet.aim = null;
    pet.think = 0.45 + Math.random() * 0.35;
    if (sp > 150) { thrown = true; scored = false; o.sfx.click(); }
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  // ---------- girar / salir ----------
  const onResize = () => fit();
  window.addEventListener('resize', onResize);
  const rootEl = document.documentElement as HTMLElement & { requestFullscreen?: () => Promise<void> };
  const orient = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  if (window.innerHeight > window.innerWidth) {
    overlay.classList.add('show-turn');
    window.setTimeout(() => overlay.classList.remove('show-turn'), 1500);
    // en Android se puede girar de verdad la pantalla
    rootEl.requestFullscreen?.().then(() => orient?.lock?.('landscape')).catch(() => {});
  }
  const close = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKey);
    try { orient?.unlock?.(); } catch { /* sin bloqueo */ }
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    overlay.classList.add('closing');
    window.setTimeout(() => overlay.remove(), 220);
    document.body.classList.remove('in-game');
    o.sfx.tap();
    o.onClose();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  window.addEventListener('keydown', onKey);
  back.addEventListener('click', close);
  return { close };
}
