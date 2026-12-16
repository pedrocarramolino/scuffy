import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, circle, drawScuffy, rand, txt } from './common';

interface Spot { x: number; y: number; r: number; dirt: number }

export default (): MiniGame => {
  let c: GameCtx;
  let spots: Spot[] = [];
  let left = 40;
  let spawn = 0;
  let last: { x: number; y: number } | null = null;
  let sparkles: { x: number; y: number; t: number }[] = [];
  const PX = 180, PY = 470, PW = 280;
  return {
    init(ctx) {
      c = ctx;
    },
    update(dt) {
      left -= dt;
      c.hud(timeText(left));
      spawn -= dt;
      if (spawn <= 0 && spots.length < 3 + Math.floor(c.time / 10)) {
        spawn = Math.max(0.5, 1.3 - c.time / 40);
        const a = rand(0, Math.PI * 2);
        const rr = Math.sqrt(Math.random());
        spots.push({ x: PX + Math.cos(a) * rr * 100, y: PY - 110 + Math.sin(a) * rr * 70, r: rand(16, 26), dirt: 1 });
      }
      sparkles = sparkles.filter((s) => (s.t -= dt) > 0);
      if (left <= 0) c.end();
    },
    render(g) {
      bg(g, '#D7EEF7', '#BFE1EF');
      drawScuffy(g, PX, PY, PW, c.skin, spots.length > 4 ? 'sad' : spots.length === 0 ? 'happy' : 'normal', { look: c.pointer.down ? c.pointer : null });
      for (const s of spots) {
        g.save();
        g.globalAlpha = 0.25 + 0.6 * s.dirt;
        g.fillStyle = '#6B4A2B';
        g.beginPath();
        g.ellipse(s.x, s.y, s.r, s.r * 0.75, 0.3, 0, Math.PI * 2);
        g.ellipse(s.x + s.r * 0.6, s.y + 4, s.r * 0.4, s.r * 0.35, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      for (const s of sparkles) circle(g, s.x, s.y - (0.6 - s.t) * 40, 6 * s.t + 2, '#fff', false);
      if (c.pointer.down) {
        g.save();
        g.translate(c.pointer.x, c.pointer.y);
        g.rotate(-0.2);
        g.beginPath();
        g.roundRect(-26, -16, 52, 32, 10);
        g.fillStyle = '#FFD95A';
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#291D19';
        g.stroke();
        g.restore();
      }
      txt(g, '¡Frota las manchas!', 180, 80, 22);
    },
    input(e) {
      if (e.type === 'key') return;
      if (e.type === 'down') last = { x: e.x, y: e.y };
      if (e.type === 'up') last = null;
      if (e.type === 'move' && last) {
        const d = Math.hypot(e.x - last.x, e.y - last.y);
        last = { x: e.x, y: e.y };
        for (const s of spots) {
          if (Math.hypot(e.x - s.x, e.y - s.y) < s.r + 24) {
            s.dirt -= d * 0.012;
            if (s.dirt <= 0) {
              c.addScore(1);
              c.sfx.pop();
              sparkles.push({ x: s.x, y: s.y, t: 0.6 });
            }
          }
        }
        spots = spots.filter((s) => s.dirt > 0);
      }
    },
  };
};
