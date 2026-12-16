import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, rand, txt } from './common';

interface B { x: number; y: number; r: number; vy: number; ph: number; pop: number }

export default (): MiniGame => {
  let c: GameCtx;
  let bs: B[] = [];
  let spawn = 0;
  let left = 45;
  let escaped = 0;
  let maxEsc = 10;
  return {
    init(ctx) {
      c = ctx;
      maxEsc = ctx.oneLife ? 1 : 10;
    },
    update(dt) {
      left -= dt;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.28, 0.8 - c.time / 70);
        const r = rand(16, 34);
        bs.push({ x: rand(40, 320), y: 680, r, vy: rand(70, 120) + c.time * 2.5, ph: rand(0, 6), pop: 0 });
      }
      for (const b of bs) {
        if (b.pop > 0) b.pop += dt * 4;
        else {
          b.y -= b.vy * dt;
          b.x += Math.sin(c.time * 2 + b.ph) * 20 * dt;
        }
      }
      bs = bs.filter((b) => {
        if (b.pop >= 1) return false;
        if (b.y < -40 && b.pop === 0) {
          escaped++;
          return false;
        }
        return true;
      });
      c.hud(`${timeText(left)} · se escapan ${escaped}/${maxEsc}`);
      if (left <= 0 || escaped >= maxEsc) c.end();
    },
    render(g) {
      bg(g, '#CDEBFA', '#E9F6FD');
      for (const b of bs) {
        g.save();
        g.globalAlpha = 1 - b.pop;
        const r = b.r * (1 + b.pop * 0.6);
        g.beginPath();
        g.arc(b.x, b.y, r, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,.45)';
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#7FB9D8';
        g.stroke();
        g.beginPath();
        g.arc(b.x - r * 0.35, b.y - r * 0.35, r * 0.22, 0, Math.PI * 2);
        g.fillStyle = '#fff';
        g.fill();
        g.restore();
      }
      txt(g, 'Las pequeñas valen 2', 180, 620, 15, '#5C7A8A', 'center', 700);
    },
    input(e) {
      if (e.type !== 'down') return;
      for (let i = bs.length - 1; i >= 0; i--) {
        const b = bs[i];
        if (b.pop === 0 && Math.hypot(e.x - b.x, e.y - b.y) < b.r + 10) {
          b.pop = 0.01;
          c.addScore(b.r < 22 ? 2 : 1);
          c.sfx.pop();
          return;
        }
      }
    },
  };
};
