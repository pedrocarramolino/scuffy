import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, circle, clamp, drawScuffy, keyDir, rand } from './common';

interface Item { x: number; y: number; vy: number; rock: boolean; color: string; r: number }
const FRUIT_COLORS = ['#E85A4F', '#F5B82E', '#8E5BD0', '#6BBF59', '#F08A24'];

export default (): MiniGame => {
  let c: GameCtx;
  let px = 180;
  let lives = 3;
  let max = 3;
  let items: Item[] = [];
  let spawn = 0;
  let squash = 1;
  let hurt = 0;
  return {
    init(ctx) {
      c = ctx;
      lives = max = ctx.lives(3);
      ctx.hud(lifeText(lives, max));
    },
    update(dt) {
      const k = keyDir(c.keys).x;
      if (k) px += k * 340 * dt;
      else if (c.pointer.seen) px += (c.pointer.x - px) * Math.min(1, dt * 14);
      px = clamp(px, 40, 320);
      const lvl = 1 + c.time / 25;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.32, 1 / lvl);
        const rock = Math.random() < Math.min(0.35, 0.08 + c.time / 150);
        items.push({ x: rand(30, 330), y: -20, vy: 150 * lvl * rand(0.85, 1.2), rock, color: FRUIT_COLORS[Math.floor(Math.random() * 5)], r: rock ? 17 : 15 });
      }
      squash += (1 - squash) * Math.min(1, dt * 10);
      hurt = Math.max(0, hurt - dt);
      for (const it of items) it.y += it.vy * dt;
      items = items.filter((it) => {
        if (it.y > 540 && it.y < 590 && Math.abs(it.x - px) < 46) {
          if (it.rock) {
            lives--;
            hurt = 0.6;
            c.sfx.bad();
          } else {
            c.addScore(1);
            squash = 0.85;
            c.sfx.pop();
          }
          c.hud(lifeText(lives, max));
          return false;
        }
        if (it.y > 660) {
          if (!it.rock) {
            lives--;
            c.sfx.bad();
            c.hud(lifeText(lives, max));
          }
          return false;
        }
        return true;
      });
      if (lives <= 0) c.end();
    },
    render(g) {
      bg(g, '#BDE8F7', '#F4EDE5');
      g.fillStyle = '#8BCB5C';
      g.fillRect(0, 600, 360, 40);
      for (const it of items) {
        if (it.rock) circle(g, it.x, it.y, it.r, '#8A7A70');
        else {
          circle(g, it.x, it.y, it.r, it.color);
          g.fillStyle = '#6BBF59';
          g.beginPath();
          g.ellipse(it.x + 5, it.y - it.r, 7, 4, -0.5, 0, Math.PI * 2);
          g.fill();
        }
      }
      const tgt = items.filter((it) => !it.rock).sort((a, b) => b.y - a.y)[0];
      drawScuffy(g, px, 604, 96, c.skin, hurt > 0 ? 'sad' : 'happy', { squash, look: tgt ?? null });
    },
    input() {},
  };
};
