import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, drawScuffy, Particles, rand, txt, drawSymbol } from './common';

// Cama elástica: toca justo cuando Scuffy va a caer en la cama para que bote más alto.
const BED = 560;

export default (): MiniGame => {
  let c: GameCtx;
  let y = BED, vy = -800;
  let x = 180;
  let armed = false;
  let lives = 3, max = 3;
  let combo = 0;
  let stretch = 0, squash = 1;
  let face: 'normal' | 'happy' | 'sad' | 'surprised' = 'happy';
  let faceT = 0;
  let stars: { x: number; y: number; got: boolean }[] = [];
  let hint = '';
  let hintT = 0;
  const fx = new Particles();
  let cam = 0;

  function spawnStars() {
    stars = Array.from({ length: 3 }, (_, i) => ({ x: rand(60, 300), y: BED - 180 - i * 120 - rand(0, 80), got: false }));
  }

  return {
    init(ctx) { c = ctx; lives = max = ctx.lives(3); c.hud(lifeText(lives, max)); spawnStars(); },
    update(dt) {
      fx.update(dt);
      faceT = Math.max(0, faceT - dt); hintT = Math.max(0, hintT - dt);
      stretch *= Math.pow(0.002, dt);
      squash += (1 - squash) * Math.min(1, dt * 10);
      vy += 1500 * dt;
      y += vy * dt;
      x += Math.sin(c.time * 1.3) * 20 * dt;
      // cámara que sigue los saltos altos
      const want = Math.min(0, y - 260);
      cam += (want - cam) * Math.min(1, dt * 4);
      for (const s of stars) if (!s.got && Math.hypot(s.x - x, s.y - (y - 40)) < 40) {
        s.got = true; c.addScore(1); c.sfx.coin(); fx.burst(s.x, s.y, '#FFD95A', 10); fx.pop(s.x, s.y - 20, '+1', '#E2A72A');
      }
      if (y >= BED && vy > 0) {
        y = BED;
        stretch = Math.min(40, vy / 30);
        squash = 0.7;
        if (armed) {
          combo++;
          vy = -Math.min(1500, 950 + combo * 30);
          c.addScore(1);
          c.sfx.boing();
          face = 'happy'; faceT = 0.6;
          hint = combo > 2 ? `¡Perfecto ×${combo}!` : '¡Bien!'; hintT = 0.7;
          fx.burst(x, BED, ['#6EC1F0', '#fff', '#F27FA7'], 10, 200);
        } else {
          combo = 0;
          lives--;
          c.hud(lifeText(lives, max));
          c.sfx.bad();
          face = 'sad'; faceT = 0.8;
          hint = '¡Toca cuando vaya a caer!'; hintT = 1;
          vy = -820;
          if (lives <= 0) { c.end(); return; }
        }
        armed = false;
        if (stars.every((s) => s.got) || stars.every((s) => s.y > y)) spawnStars();
      }
    },
    render(g) {
      bg(g, '#BFE6FA', '#E9F7FE');
      g.save();
      g.translate(0, -cam);
      for (const s of stars) if (!s.got) drawSymbol(g, 'star', s.x, s.y, 34, '#FFD95A');
      // cama elástica
      g.fillStyle = '#5DA9E9';
      g.fillRect(40, BED + 30, 12, 60); g.fillRect(308, BED + 30, 12, 60);
      g.strokeStyle = '#291D19'; g.lineWidth = 3;
      g.strokeRect(40, BED + 30, 12, 60); g.strokeRect(308, BED + 30, 12, 60);
      g.beginPath(); g.moveTo(40, BED + 2); g.quadraticCurveTo(180, BED + 2 + stretch * 1.6, 320, BED + 2);
      g.lineWidth = 9; g.stroke(); g.strokeStyle = '#2A2A33'; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#E85A4F'; g.strokeStyle = '#291D19'; g.lineWidth = 3;
      g.beginPath(); g.roundRect(30, BED + 20, 300, 14, 7); g.fill(); g.stroke();
      // ventana de toque
      if (vy > 0 && y > BED - 140) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(40, BED - 140, 280, 140); }
      const f = faceT > 0 ? face : vy < 0 ? 'happy' : y > BED - 140 ? 'surprised' : 'normal';
      drawScuffy(g, x, y + stretch * 0.8, 110, c.skin, f, { squash, look: vy < 0 ? { x, y: y - 300 } : { x: 180, y: BED + 20 } });
      fx.render(g);
      g.restore();
      txt(g, `Combo ${combo}`, 60, 24, 16, '#1F6E96', 'left');
      if (hintT > 0) txt(g, hint, 180, 120, 26, '#E85A4F');
      else if (c.time < 5) txt(g, 'Toca justo antes de que caiga', 180, 120, 17, '#1F6E96');
    },
    input(e) {
      if ((e.type === 'down') || (e.type === 'key' && e.down && e.key === ' ')) {
        if (vy > 0 && y > BED - 140) armed = true;
        else if (vy > 0) { armed = false; }
      }
    },
  };
};
