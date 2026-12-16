import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, drawScuffy, pick, rand, txt } from './common';

interface Fish { x: number; y: number; vx: number; value: number; color: string; caught: boolean }

export default (): MiniGame => {
  let c: GameCtx;
  let fish: Fish[] = [];
  let left = 45;
  let hookY = 150;
  let state: 'idle' | 'down' | 'up' = 'idle';
  let hooked: Fish | null = null;
  let popup: { t: number; v: number } | null = null;
  const HX = 180;

  function spawnFish() {
    const value = pick([1, 1, 1, 2, 2, 3]);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const speed = value === 1 ? rand(50, 80) : value === 2 ? rand(100, 140) : rand(170, 220);
    fish.push({ x: dir > 0 ? -40 : 400, y: rand(250, 590), vx: dir * speed, value, color: value === 1 ? '#6EC1F0' : value === 2 ? '#F08A24' : '#E84A72', caught: false });
  }

  return {
    init(ctx) {
      c = ctx;
      for (let i = 0; i < 5; i++) {
        spawnFish();
        fish[i].x = rand(20, 340);
      }
    },
    update(dt) {
      left -= dt;
      c.hud(timeText(left));
      if (fish.length < 7 && Math.random() < dt * 1.5) spawnFish();
      for (const f of fish) if (!f.caught) f.x += f.vx * dt;
      fish = fish.filter((f) => f.caught || (f.x > -60 && f.x < 420));
      if (state === 'down') {
        hookY += 460 * dt;
        const f = fish.find((f) => !f.caught && Math.abs(f.x - HX) < 26 && Math.abs(f.y - hookY) < 18);
        if (f) {
          f.caught = true;
          hooked = f;
          state = 'up';
          c.sfx.tap();
        }
        if (hookY > 620) state = 'up';
      } else if (state === 'up') {
        hookY -= 520 * dt;
        if (hooked) {
          hooked.x = HX;
          hooked.y = hookY + 16;
        }
        if (hookY <= 150) {
          hookY = 150;
          state = 'idle';
          if (hooked) {
            c.addScore(hooked.value);
            c.sfx.coin();
            popup = { t: 0.8, v: hooked.value };
            fish = fish.filter((f) => f !== hooked);
            hooked = null;
          }
        }
      }
      if (popup && (popup.t -= dt) <= 0) popup = null;
      if (left <= 0 && state === 'idle') c.end();
    },
    render(g) {
      bg(g, '#BDE8F7', '#BDE8F7');
      const w = g.createLinearGradient(0, 200, 0, 640);
      w.addColorStop(0, '#4FB3D9');
      w.addColorStop(1, '#1F6E99');
      g.fillStyle = w;
      g.fillRect(0, 200, 360, 440);
      // barca
      g.fillStyle = '#C98650';
      g.beginPath();
      g.moveTo(110, 170);
      g.lineTo(250, 170);
      g.lineTo(230, 205);
      g.lineTo(130, 205);
      g.closePath();
      g.fill();
      g.lineWidth = 3.5;
      g.strokeStyle = '#291D19';
      g.stroke();
      drawScuffy(g, 150, 176, 70, c.skin, state === 'idle' ? 'normal' : 'surprised', { look: { x: HX, y: hookY + 40 } });
      // caña
      g.beginPath();
      g.moveTo(170, 150);
      g.lineTo(HX, 110);
      g.lineWidth = 4;
      g.stroke();
      g.beginPath();
      g.moveTo(HX, 110);
      g.lineTo(HX, hookY);
      g.lineWidth = 1.5;
      g.stroke();
      g.beginPath();
      g.arc(HX - 5, hookY, 6, 0, Math.PI);
      g.lineWidth = 3;
      g.stroke();
      for (const f of fish) {
        g.save();
        g.translate(f.x, f.y);
        if (f.vx < 0) g.scale(-1, 1);
        if (f.caught) g.rotate(-Math.PI / 2);
        g.beginPath();
        g.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2);
        g.moveTo(-20, 0);
        g.lineTo(-36, -12);
        g.lineTo(-36, 12);
        g.closePath();
        g.fillStyle = f.color;
        g.fill();
        g.lineWidth = 3;
        g.stroke();
        g.fillStyle = '#291D19';
        g.beginPath();
        g.arc(12, -3, 3, 0, 7);
        g.fill();
        g.restore();
      }
      if (popup) txt(g, `+${popup.v}`, HX + 40, 130 - (0.8 - popup.t) * 40, 26, '#F5B82E');
      if (state === 'idle') txt(g, 'Toca para soltar el anzuelo', 180, 40, 16, '#2B5E78', 'center', 700);
    },
    input(e) {
      if ((e.type === 'down' || (e.type === 'key' && e.down && e.key === ' ')) && state === 'idle' && left > 0) {
        state = 'down';
        c.sfx.click();
      }
    },
  };
};
