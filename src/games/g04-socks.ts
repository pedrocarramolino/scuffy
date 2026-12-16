import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, pick, rr, txt } from './common';

interface Slot { x: number; y: number; up: number; t: number; color: string; hit: number }
const COLORS = ['#F27FA7', '#6EC1F0', '#FFD95A', '#6BBF59', '#B9A7F0'];

export default (): MiniGame => {
  let c: GameCtx;
  const slots: Slot[] = [];
  let left = 40;
  let spawn = 0.5;
  return {
    init(ctx) {
      c = ctx;
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) slots.push({ x: 30 + k * 105, y: 150 + r * 150, up: 0, t: 0, color: COLORS[0], hit: 0 });
    },
    update(dt) {
      left -= dt;
      c.hud(timeText(left));
      spawn -= dt;
      const stay = Math.max(0.5, 1.1 - c.time / 60);
      if (spawn <= 0) {
        spawn = Math.max(0.35, 0.9 - c.time / 60);
        const free = slots.filter((s) => s.t <= 0);
        if (free.length) {
          const s = pick(free);
          s.t = stay;
          s.hit = 0;
          s.color = pick(COLORS);
        }
      }
      for (const s of slots) {
        if (s.t > 0) s.t -= dt;
        const target = s.t > 0 && s.hit === 0 ? 1 : 0;
        s.up += (target - s.up) * Math.min(1, dt * 16);
        if (s.hit > 0) s.hit -= dt;
      }
      if (left <= 0) c.end();
    },
    render(g) {
      bg(g, '#F6E3C8', '#E9CFA8');
      for (const s of slots) {
        // cajón
        g.save();
        rr(g, s.x, s.y + 40, 90, 60, 10);
        g.fillStyle = '#C98650';
        g.fill();
        g.lineWidth = 3.5;
        g.strokeStyle = '#291D19';
        g.stroke();
        g.beginPath();
        g.rect(s.x - 10, s.y - 80, 110, 120);
        g.clip();
        const off = (1 - s.up) * 90;
        g.translate(s.x + 45, s.y + off);
        g.beginPath();
        g.moveTo(-14, -40);
        g.lineTo(14, -40);
        g.lineTo(14, 4);
        g.quadraticCurveTo(30, 10, 28, 26);
        g.quadraticCurveTo(26, 38, 8, 36);
        g.lineTo(-14, 30);
        g.closePath();
        g.fillStyle = s.color;
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(-14, -30);
        g.lineTo(14, -30);
        g.stroke();
        g.fillStyle = '#291D19';
        g.beginPath();
        g.arc(-4, -12, 3, 0, 7);
        g.arc(6, -12, 3, 0, 7);
        g.fill();
        g.restore();
        rr(g, s.x + 30, s.y + 62, 30, 10, 5);
        g.fillStyle = '#7A4E2C';
        g.fill();
      }
      txt(g, '¡Atrapa los calcetines!', 180, 70, 22);
    },
    input(e) {
      if (e.type !== 'down') return;
      for (const s of slots) {
        if (s.t > 0 && s.hit <= 0 && s.up > 0.4 && e.x > s.x - 10 && e.x < s.x + 100 && e.y > s.y - 70 && e.y < s.y + 100) {
          s.hit = 0.3;
          s.t = 0;
          c.addScore(1);
          c.sfx.pop();
          return;
        }
      }
    },
  };
};
