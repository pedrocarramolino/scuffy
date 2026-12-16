import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, circle, clamp, drawScuffy, drawSymbol, keyDir, rand, txt } from './common';

interface M { x: number; y: number; vx: number; vy: number; r: number }
interface S { x: number; y: number; t: number }

export default (): MiniGame => {
  let c: GameCtx;
  let px = 180, py = 360;
  let ms: M[] = [];
  let stars: S[] = [];
  let spawn = 1;
  let starSpawn = 3;
  let lives = 3, max = 3;
  let inv = 0;
  let got = 0;
  let last: { x: number; y: number } | null = null;
  const bgStars = Array.from({ length: 50 }, () => ({ x: rand(0, 360), y: rand(0, 640), s: rand(1, 2.5) }));

  return {
    init(ctx) {
      c = ctx;
      lives = max = ctx.lives(3);
      ctx.hud(lifeText(lives, max));
    },
    update(dt) {
      const k = keyDir(c.keys);
      px += k.x * 260 * dt;
      py += k.y * 260 * dt;
      px = clamp(px, 24, 336);
      py = clamp(py, 60, 610);
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.22, 0.9 - c.time / 50);
        const side = Math.floor(rand(0, 4));
        const x = side === 0 ? -30 : side === 1 ? 390 : rand(0, 360);
        const y = side === 2 ? -30 : side === 3 ? 670 : rand(0, 640);
        const tx = px + rand(-80, 80), ty = py + rand(-80, 80);
        const d = Math.hypot(tx - x, ty - y) || 1;
        const sp = rand(140, 200) + c.time * 3;
        ms.push({ x, y, vx: ((tx - x) / d) * sp, vy: ((ty - y) / d) * sp, r: rand(12, 24) });
      }
      starSpawn -= dt;
      if (starSpawn <= 0) {
        starSpawn = rand(2.5, 4.5);
        stars.push({ x: rand(40, 320), y: rand(80, 580), t: 5 });
      }
      for (const m of ms) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
      }
      ms = ms.filter((m) => m.x > -60 && m.x < 420 && m.y > -60 && m.y < 700);
      inv = Math.max(0, inv - dt);
      if (inv <= 0) {
        for (const m of ms) {
          if (Math.hypot(m.x - px, m.y - (py - 20)) < m.r + 20) {
            lives--;
            inv = 1.3;
            c.sfx.bad();
            c.hud(lifeText(lives, max));
            if (lives <= 0) return c.end();
            break;
          }
        }
      }
      stars = stars.filter((s) => {
        s.t -= dt;
        if (Math.hypot(s.x - px, s.y - (py - 20)) < 34) {
          got++;
          c.sfx.coin();
          return false;
        }
        return s.t > 0;
      });
      c.setScore(Math.floor(c.time) + got * 5);
    },
    render(g) {
      bg(g, '#0D0A24', '#2A2150');
      for (const s of bgStars) {
        g.fillStyle = 'rgba(255,255,255,.7)';
        g.fillRect(s.x, (s.y + c.time * 20 * s.s) % 640, s.s, s.s);
      }
      for (const s of stars) {
        g.save();
        g.globalAlpha = Math.min(1, s.t);
        drawSymbol(g, 'star', s.x, s.y, 34);
        g.restore();
      }
      for (const m of ms) {
        const d = Math.hypot(m.vx, m.vy) || 1;
        g.strokeStyle = 'rgba(240,138,36,.55)';
        g.lineWidth = m.r;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(m.x, m.y);
        g.lineTo(m.x - (m.vx / d) * m.r * 2.5, m.y - (m.vy / d) * m.r * 2.5);
        g.stroke();
        circle(g, m.x, m.y, m.r, '#8A7A70');
        circle(g, m.x - m.r * 0.3, m.y - m.r * 0.2, m.r * 0.25, '#6E6058', false);
      }
      g.save();
      if (inv > 0 && Math.floor(inv * 10) % 2 === 0) g.globalAlpha = 0.35;
      const near = ms.reduce<M | null>((b, m) => (!b || Math.hypot(m.x - px, m.y - py) < Math.hypot(b.x - px, b.y - py) ? m : b), null);
      drawScuffy(g, px, py, 56, c.skin, inv > 0 ? 'sad' : 'surprised', { look: near });
      g.restore();
      txt(g, `${Math.floor(c.time)} s · ☆ ${got}`, 180, 30, 18, '#fff');
    },
    input(e) {
      if (e.type === 'key') return;
      if (e.type === 'down') last = { x: e.x, y: e.y };
      else if (e.type === 'up') last = null;
      else if (e.type === 'move' && last) {
        // arrastre relativo: respeta dónde pusiste el dedo
        px = clamp(px + (e.x - last.x) * 1.2, 24, 336);
        py = clamp(py + (e.y - last.y) * 1.2, 60, 610);
        last = { x: e.x, y: e.y };
      }
    },
  };
};
