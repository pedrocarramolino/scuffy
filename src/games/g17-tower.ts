import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, drawScuffy, rr, txt } from './common';

interface Box { x: number; y: number; w: number; color: string }
const BH = 40;
const COLORS = ['#C98650', '#DDAE45', '#E2574C', '#4A90E2', '#6BBF59', '#8E5BD0'];

export default (): MiniGame => {
  let c: GameCtx;
  let stack: Box[] = [];
  let swing = 0;
  let hang = { x: 180, w: 110 };
  let falling: { x: number; y: number; vy: number; w: number; color: string } | null = null;
  let lost: { x: number; y: number; vy: number; rot: number; w: number; color: string }[] = [];
  let cam = 0;
  let lives = 3, max = 3;
  let sway = 0;

  const topY = () => (stack.length ? stack[stack.length - 1].y - BH : 560);

  return {
    init(ctx) {
      c = ctx;
      lives = max = ctx.lives(3);
      ctx.hud(lifeText(lives, max));
      stack.push({ x: 180, y: 560, w: 130, color: '#9A6B44' });
    },
    update(dt) {
      const speed = 1.6 + stack.length * 0.08;
      swing += dt * speed;
      hang.x = 180 + Math.sin(swing) * 120;
      sway += dt;
      const camTarget = Math.max(0, 400 - topY() - 0) > 0 ? Math.max(0, 330 - topY()) : 0;
      cam += (camTarget - cam) * Math.min(1, dt * 4);
      if (falling) {
        falling.vy += 1800 * dt;
        falling.y += falling.vy * dt;
        const top = stack[stack.length - 1];
        if (falling.y + BH >= top.y) {
          const dx = falling.x - top.x;
          if (Math.abs(dx) > top.w * 0.55) {
            lost.push({ x: falling.x, y: falling.y, vy: 0, rot: 0, w: falling.w, color: falling.color });
            lives--;
            c.sfx.bad();
            c.hud(lifeText(lives, max));
            if (lives <= 0) c.end();
          } else {
            stack.push({ x: falling.x, y: top.y - BH, w: falling.w, color: falling.color });
            c.addScore(1);
            c.sfx.pop();
            if (Math.abs(dx) < 6) c.sfx.coin();
          }
          falling = null;
          hang = { x: hang.x, w: Math.max(70, 110 - stack.length * 1.5) };
        }
      }
      for (const l of lost) {
        l.vy += 1800 * dt;
        l.y += l.vy * dt;
        l.rot += dt * 3;
      }
      lost = lost.filter((l) => l.y < 1200);
    },
    render(g) {
      bg(g, '#FCE7D6', '#BDE8F7');
      const swayAmt = Math.min(6, stack.length * 0.25) * Math.sin(sway * 2);
      g.save();
      g.translate(0, cam);
      g.fillStyle = '#8BCB5C';
      g.fillRect(0, 600, 360, 400);
      drawScuffy(g, 60, 604, 70, c.skin, lives < max ? 'surprised' : 'happy');
      stack.forEach((b, i) => {
        const k = i / Math.max(1, stack.length);
        rr(g, b.x - b.w / 2 + swayAmt * k, b.y, b.w, BH, 6);
        g.fillStyle = b.color;
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#291D19';
        g.stroke();
      });
      for (const l of lost) {
        g.save();
        g.translate(l.x, l.y + BH / 2);
        g.rotate(l.rot);
        rr(g, -l.w / 2, -BH / 2, l.w, BH, 6);
        g.fillStyle = l.color;
        g.fill();
        g.stroke();
        g.restore();
      }
      if (falling) {
        rr(g, falling.x - falling.w / 2, falling.y, falling.w, BH, 6);
        g.fillStyle = falling.color;
        g.fill();
        g.stroke();
      }
      g.restore();
      // grúa
      g.strokeStyle = '#291D19';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(180, 0);
      g.lineTo(hang.x, 90);
      g.stroke();
      if (!falling) {
        rr(g, hang.x - hang.w / 2, 90, hang.w, BH, 6);
        g.fillStyle = COLORS[stack.length % COLORS.length];
        g.fill();
        g.lineWidth = 3;
        g.stroke();
      }
      txt(g, String(c.score), 320, 40, 30);
    },
    input(e) {
      if (falling) return;
      if (e.type === 'down' || (e.type === 'key' && e.down && e.key === ' ')) {
        falling = { x: hang.x, y: 90 - cam, vy: 0, w: hang.w, color: COLORS[stack.length % COLORS.length] };
        c.sfx.click();
      }
    },
  };
};
