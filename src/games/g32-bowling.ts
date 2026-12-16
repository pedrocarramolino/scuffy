import type { GameCtx, MiniGame } from './framework';
import { bg, drawBall, drawScuffy, Particles, txt } from './common';

// Bolos: desliza la bola por la pista y tira todos los bolos que puedas.
const FRAMES = 6;
const LANE = { l: 92, r: 268 };
const START = { x: 180, y: 560 };
interface Pin { x: number; y: number; vx: number; vy: number; ox: number; oy: number; down: boolean; rot: number }

export default (): MiniGame => {
  let c: GameCtx;
  let frame = 0;
  let pins: Pin[] = [];
  let ball = { x: START.x, y: START.y, vx: 0, vy: 0, rolling: false, spin: 0, rot: 0, gone: false };
  let settle = 0;
  let result: { t: number; text: string; n: number } | null = null;
  let down: { x: number; y: number; t: number } | null = null;
  let aimX = START.x;
  const fx = new Particles();
  const scores: number[] = [];
  let clock = 0;

  function setPins() {
    pins = [];
    const rows = [[0], [-1, 1], [-2, 0, 2], [-3, -1, 1, 3]];
    rows.forEach((r, i) => r.forEach((k) => {
      const x = 180 + k * 15, y = 200 - i * 26;
      pins.push({ x, y, vx: 0, vy: 0, ox: x, oy: y, down: false, rot: 0 });
    }));
  }
  function resetBall() { ball = { x: START.x, y: START.y, vx: 0, vy: 0, rolling: false, spin: 0, rot: 0, gone: false }; settle = 0; aimX = START.x; clock = 0; }

  function collide(a: { x: number; y: number; vx: number; vy: number }, ra: number, ma: number, b: Pin, rb: number) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d === 0 || d > ra + rb) return false;
    const nx = dx / d, ny = dy / d;
    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    const push = (ra + rb - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    if (rel <= 0) return true;
    const mb = 1, j = (1.8 * rel) / (1 / ma + 1 / mb);
    a.vx -= (j / ma) * nx; a.vy -= (j / ma) * ny;
    b.vx += (j / mb) * nx + (Math.random() - 0.5) * 30; b.vy += (j / mb) * ny;
    return true;
  }

  return {
    init(ctx) { c = ctx; setPins(); c.hud(`🎳 1/${FRAMES}`); },
    update(dt) {
      fx.update(dt);
      if (result) {
        result.t -= dt;
        if (result.t <= 0) {
          result = null;
          frame++;
          if (frame >= FRAMES) { c.end(); return; }
          c.hud(`🎳 ${frame + 1}/${FRAMES}`);
          setPins(); resetBall();
        }
        return;
      }
      if (!ball.rolling && !down) {
        clock += dt;
        if (clock > 12) { ball.vx = 0; ball.vy = -420; ball.rolling = true; }
      }
      const steps = 4, h = dt / steps;
      for (let s = 0; s < steps; s++) {
        if (ball.rolling && !ball.gone) {
          ball.vx += ball.spin * h;
          ball.x += ball.vx * h; ball.y += ball.vy * h;
          ball.rot += (Math.hypot(ball.vx, ball.vy) / 16) * h;
          if (ball.x < LANE.l + 8 || ball.x > LANE.r - 8) { ball.vx *= 0.3; ball.x = Math.max(LANE.l + 8, Math.min(LANE.r - 8, ball.x)); ball.spin = 0; }
          for (const p of pins) if (collide(ball, 17, 5, p, 9)) { if (!p.down) c.sfx.click(); }
          if (ball.y < 40 || ball.y > 680 || Math.hypot(ball.vx, ball.vy) < 40) ball.gone = true;
        }
        for (let i = 0; i < pins.length; i++) {
          const p = pins[i];
          p.x += p.vx * h; p.y += p.vy * h;
          const f = Math.pow(0.12, h);
          p.vx *= f; p.vy *= f;
          p.rot += p.vx * h * 0.05;
          for (let j = i + 1; j < pins.length; j++) collide(p, 9, 1, pins[j], 9);
          if (!p.down && Math.hypot(p.x - p.ox, p.y - p.oy) > 7) { p.down = true; fx.burst(p.x, p.y, '#fff', 4, 120); }
        }
      }
      if (ball.rolling) {
        const moving = pins.some((p) => Math.hypot(p.vx, p.vy) > 6);
        if (ball.gone && !moving) settle += dt; else settle = 0;
        if (settle > 0.5) {
          const n = pins.filter((p) => p.down).length;
          const pts = n === 10 ? 15 : n;
          scores.push(pts);
          c.addScore(pts);
          if (n === 10) { c.sfx.levelUp(); fx.burst(180, 160, ['#FFD95A', '#E85A4F', '#6EC1F0', '#fff'], 30, 320); }
          else if (n > 0) c.sfx.ok(); else c.sfx.bad();
          result = { t: 1.3, text: n === 10 ? '¡PLENO! +15' : n === 0 ? 'Ni uno…' : `${n} bolos`, n };
        }
      }
    },
    render(g) {
      bg(g, '#2E2A3D', '#4A3F5E');
      // pista de madera
      const grd = g.createLinearGradient(LANE.l, 0, LANE.r, 0);
      grd.addColorStop(0, '#D9A56A'); grd.addColorStop(0.5, '#EBC08A'); grd.addColorStop(1, '#D9A56A');
      g.fillStyle = grd; g.fillRect(LANE.l, 0, LANE.r - LANE.l, 640);
      g.strokeStyle = 'rgba(120,70,30,.18)'; g.lineWidth = 1;
      for (let x = LANE.l + 14; x < LANE.r; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); }
      g.fillStyle = '#1E1A2A'; g.fillRect(LANE.l - 18, 0, 18, 640); g.fillRect(LANE.r, 0, 18, 640);
      for (let i = 0; i < 7; i++) { g.fillStyle = '#7A4E2C'; g.beginPath(); g.moveTo(180 + (i - 3) * 22, 430); g.lineTo(186 + (i - 3) * 22, 444); g.lineTo(174 + (i - 3) * 22, 444); g.fill(); }
      // bolos
      for (const p of pins) {
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
        g.globalAlpha = p.down ? 0.55 : 1;
        g.beginPath(); g.ellipse(0, 0, 9, 9, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#291D19'; g.stroke();
        g.beginPath(); g.arc(0, 0, 5, 0, 7); g.strokeStyle = '#E85A4F'; g.lineWidth = 2; g.stroke();
        g.restore();
      }
      g.globalAlpha = 1;
      // apuntado
      if (down && !ball.rolling) {
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.setLineDash([6, 8]);
        g.beginPath(); g.moveTo(ball.x, ball.y); g.lineTo(ball.x + (aimX - START.x) * 1.5, 220); g.stroke(); g.setLineDash([]);
      }
      if (!ball.gone) drawBall(g, 'bowl', ball.x, ball.y, 17, ball.rot);
      drawScuffy(g, 316, 636, 84, c.skin, result ? (result.n >= 7 ? 'happy' : result.n === 0 ? 'sad' : 'normal') : ball.rolling ? 'surprised' : 'normal', { look: ball.gone ? { x: 180, y: 160 } : ball });
      // marcador
      for (let i = 0; i < FRAMES; i++) {
        g.fillStyle = i < scores.length ? '#fff' : 'rgba(255,255,255,.25)';
        g.beginPath(); g.roundRect(8, 70 + i * 34, 64, 28, 8); g.fill();
        if (i < scores.length) txt(g, `${scores[i]}`, 40, 84 + i * 34, 15, '#291D19');
      }
      fx.render(g);
      if (result) txt(g, result.text, 180, 300, 34, '#FFD95A');
      else if (!ball.rolling && frame === 0) txt(g, 'Desliza la bola hacia arriba', 180, 500, 16, '#fff', 'center', 700);
    },
    input(e) {
      if (e.type === 'key') return;
      if (ball.rolling || result) { if (e.type === 'up') down = null; return; }
      if (e.type === 'down') { down = { x: e.x, y: e.y, t: performance.now() }; aimX = e.x; }
      else if (e.type === 'move' && down) { aimX = e.x; ball.x = Math.max(LANE.l + 18, Math.min(LANE.r - 18, START.x + (e.x - down.x) * 0.4)); }
      else if (e.type === 'up' && down) {
        const dt = Math.max(60, performance.now() - down.t) / 1000;
        const dx = e.x - down.x, dy = e.y - down.y;
        down = null;
        if (dy > -50) { ball.x = START.x; return; }
        const sp = Math.min(900, Math.max(380, -dy / dt * 0.6));
        const ang = Math.atan2(dx * 0.35, -dy);
        ball.vx = Math.sin(ang) * sp; ball.vy = -Math.cos(ang) * sp;
        ball.spin = -dx * 0.25;
        ball.rolling = true;
        c.sfx.boing();
      }
    },
  };
};
