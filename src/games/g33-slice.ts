import type { GameCtx, MiniGame } from './framework';
import { lifeText, timeText } from './framework';
import { bg, drawScuffy, Particles, rand, txt } from './common';

// Corta fruta: desliza el dedo para cortar la fruta que salta. ¡Cuidado con las bombas!
interface Fruit { x: number; y: number; vx: number; vy: number; r: number; kind: number; bomb: boolean; rot: number; vr: number }
interface Half { x: number; y: number; vx: number; vy: number; r: number; kind: number; rot: number; vr: number; side: number; t: number }
const FRUITS = [
  { skin: '#E85A4F', flesh: '#FFE3D6' }, // manzana
  { skin: '#6BBF59', flesh: '#F25C5C' }, // sandía
  { skin: '#F5B82E', flesh: '#FFF3B0' }, // limón
  { skin: '#8E5BD0', flesh: '#E7D6FA' }, // ciruela
  { skin: '#F08A24', flesh: '#FFD49A' }, // naranja
];

export default (): MiniGame => {
  let c: GameCtx;
  let left = 60;
  let fruits: Fruit[] = [];
  let halves: Half[] = [];
  let trail: { x: number; y: number; t: number }[] = [];
  let spawn = 0.6;
  let lives = 3, max = 3;
  let combo = 0, comboT = 0;
  let shake = 0, joy = 0;
  const fx = new Particles();

  function toss() {
    const n = Math.random() < Math.min(0.5, c.time / 80) ? 3 : Math.random() < 0.5 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const bomb = Math.random() < Math.min(0.22, 0.08 + c.time / 300);
      const x = rand(60, 300);
      fruits.push({ x, y: 680, vx: (180 - x) * rand(0.3, 0.9), vy: -rand(820, 1000), r: bomb ? 22 : rand(22, 30), kind: Math.floor(rand(0, FRUITS.length)), bomb, rot: 0, vr: rand(-3, 3) });
    }
  }

  function segHit(ax: number, ay: number, bx: number, by: number, f: Fruit) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((f.x - ax) * dx + (f.y - ay) * dy) / l2));
    return Math.hypot(ax + dx * t - f.x, ay + dy * t - f.y) < f.r + 4;
  }

  return {
    init(ctx) { c = ctx; lives = max = ctx.lives(3); },
    update(dt) {
      left -= dt;
      c.hud(`${timeText(left)}  ${lifeText(lives, max)}`);
      fx.update(dt);
      shake = Math.max(0, shake - dt); joy = Math.max(0, joy - dt);
      comboT -= dt;
      if (comboT <= 0 && combo >= 3) { c.addScore(combo); fx.pop(180, 200, `¡Combo ×${combo}! +${combo}`, '#E85A4F'); c.sfx.levelUp(); }
      if (comboT <= 0) combo = 0;
      spawn -= dt;
      if (spawn <= 0 && left > 1) { toss(); spawn = Math.max(0.7, 1.5 - c.time / 60); }
      for (const f of fruits) { f.vy += 1200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; }
      fruits = fruits.filter((f) => f.y < 720);
      for (const h of halves) { h.vy += 1200 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; h.t += dt; }
      halves = halves.filter((h) => h.y < 760);
      const now = c.time;
      trail = trail.filter((p) => now - p.t < 0.15);
      if (left <= 0 && fruits.length === 0) c.end();
    },
    render(g) {
      g.save();
      if (shake > 0) g.translate(Math.sin(shake * 80) * 8, 0);
      bg(g, '#6B4425', '#4E2F18');
      g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 2;
      for (let y = 40; y < 640; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(360, y + 10); g.stroke(); }
      const near = fruits.filter((f) => !f.bomb).sort((a, b) => a.y - b.y)[0];
      drawScuffy(g, 300, 640, 92, c.skin, shake > 0 ? 'sad' : joy > 0 ? 'happy' : 'normal', { look: near ?? null });
      for (const h of halves) {
        const k = FRUITS[h.kind];
        g.save(); g.translate(h.x, h.y); g.rotate(h.rot);
        g.beginPath(); g.arc(0, 0, h.r, h.side ? 0 : Math.PI, h.side ? Math.PI : Math.PI * 2); g.closePath();
        g.fillStyle = k.skin; g.fill(); g.lineWidth = 3; g.strokeStyle = '#291D19'; g.stroke();
        g.beginPath(); g.arc(0, 0, h.r - 5, h.side ? 0 : Math.PI, h.side ? Math.PI : Math.PI * 2); g.closePath(); g.fillStyle = k.flesh; g.fill();
        g.restore();
      }
      for (const f of fruits) {
        g.save(); g.translate(f.x, f.y); g.rotate(f.rot);
        if (f.bomb) {
          g.beginPath(); g.arc(0, 0, f.r, 0, 7); g.fillStyle = '#2B2B33'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#111'; g.stroke();
          g.beginPath(); g.moveTo(0, -f.r); g.quadraticCurveTo(8, -f.r - 12, 14, -f.r - 8); g.strokeStyle = '#C9A15B'; g.lineWidth = 3; g.stroke();
          g.fillStyle = (c.time * 10) % 2 < 1 ? '#FFD95A' : '#F08A24'; g.beginPath(); g.arc(14, -f.r - 8, 4, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(-7, -7, 6, 0, 7); g.fill();
        } else {
          const k = FRUITS[f.kind];
          g.beginPath(); g.arc(0, 0, f.r, 0, 7); g.fillStyle = k.skin; g.fill(); g.lineWidth = 3; g.strokeStyle = '#291D19'; g.stroke();
          if (f.kind === 1) { g.strokeStyle = '#3E8A3A'; g.lineWidth = 3; for (const a of [-0.5, 0, 0.5]) { g.beginPath(); g.ellipse(0, 0, f.r * Math.abs(a) + 2, f.r - 1, 0, 0, 7); g.stroke(); } }
          g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-f.r * 0.35, -f.r * 0.4, f.r * 0.25, f.r * 0.15, -0.6, 0, 7); g.fill();
          g.fillStyle = '#6BBF59'; g.beginPath(); g.ellipse(3, -f.r - 2, 7, 3.5, -0.4, 0, 7); g.fill();
        }
        g.restore();
      }
      // estela del corte
      if (trail.length > 1) {
        g.lineCap = 'round'; g.lineJoin = 'round';
        for (const [w, col] of [[10, 'rgba(255,255,255,.35)'], [4, '#fff']] as const) {
          g.beginPath(); g.moveTo(trail[0].x, trail[0].y);
          for (const p of trail) g.lineTo(p.x, p.y);
          g.lineWidth = w; g.strokeStyle = col; g.stroke();
        }
      }
      fx.render(g);
      g.restore();
      if (c.time < 4) txt(g, 'Desliza para cortar la fruta', 180, 300, 18, '#FFF3B0');
    },
    input(e) {
      if (e.type === 'key') return;
      if (e.type === 'up') { trail = []; return; }
      if (e.type === 'down') { trail = [{ x: e.x, y: e.y, t: c.time }]; return; }
      if (e.type === 'move' && c.pointer.down) {
        const last = trail[trail.length - 1];
        trail.push({ x: e.x, y: e.y, t: c.time });
        if (!last) return;
        for (const f of [...fruits]) {
          if (!segHit(last.x, last.y, e.x, e.y, f)) continue;
          fruits.splice(fruits.indexOf(f), 1);
          if (f.bomb) {
            lives--; shake = 0.4; c.sfx.bad();
            fx.burst(f.x, f.y, ['#2B2B33', '#F08A24', '#FFD95A'], 24, 360);
            if (lives <= 0) { c.end(); return; }
          } else {
            const ang = Math.atan2(e.y - last.y, e.x - last.x);
            for (const side of [0, 1]) halves.push({ x: f.x, y: f.y, vx: f.vx + (side ? 1 : -1) * 90 * Math.sin(ang), vy: f.vy * 0.4 - 100, r: f.r, kind: f.kind, rot: ang, vr: (side ? 1 : -1) * 4, side, t: 0 });
            fx.burst(f.x, f.y, FRUITS[f.kind].flesh, 10, 220);
            c.addScore(1); c.sfx.pop(); joy = 0.4;
            combo++; comboT = 0.25;
          }
        }
      }
    },
  };
};
