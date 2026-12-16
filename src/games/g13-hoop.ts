import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, circle, drawScuffy, txt } from './common';

const REST = { x: 180, y: 540 };
const R = 16;

export default (): MiniGame => {
  let c: GameCtx;
  let left = 45;
  let bx = REST.x, by = REST.y, vx = 0, vy = 0;
  let flying = false;
  let aiming = false;
  let aim = { x: 0, y: 0 };
  let hoopX = 180;
  const hoopY = 200;
  let scoredThisShot = false;
  let airTime = 0;
  let popup = 0;

  function reset() {
    bx = REST.x;
    by = REST.y;
    vx = vy = 0;
    flying = false;
    scoredThisShot = false;
    airTime = 0;
  }

  return {
    init(ctx) {
      c = ctx;
    },
    update(dt) {
      left -= dt;
      c.hud(timeText(left));
      const amp = Math.min(130, 30 + c.time * 3);
      hoopX = 180 + Math.sin(c.time * (0.8 + c.time / 60)) * amp;
      popup = Math.max(0, popup - dt);
      if (flying) {
        airTime += dt;
        const prevY = by;
        vy += 1400 * dt;
        bx += vx * dt;
        by += vy * dt;
        if (bx < R || bx > 360 - R) {
          vx *= -0.7;
          bx = Math.max(R, Math.min(360 - R, bx));
        }
        // aros del borde de la canasta
        for (const ex of [hoopX - 34, hoopX + 34]) {
          const dx = bx - ex, dy = by - hoopY;
          const d = Math.hypot(dx, dy);
          if (d < R + 4) {
            const nx = dx / d, ny = dy / d;
            const dot = vx * nx + vy * ny;
            if (dot < 0) {
              vx -= 1.6 * dot * nx;
              vy -= 1.6 * dot * ny;
            }
            bx = ex + nx * (R + 4);
            by = hoopY + ny * (R + 4);
          }
        }
        if (!scoredThisShot && vy > 0 && prevY < hoopY && by >= hoopY && Math.abs(bx - hoopX) < 28) {
          scoredThisShot = true;
          c.addScore(1);
          c.sfx.ok();
          popup = 0.8;
        }
        if (by > 700 || airTime > 3) {
          reset();
          if (left <= 0) c.end();
        }
      } else if (left <= 0) c.end();
    },
    render(g) {
      bg(g, '#FCE7D6', '#F2D3B5');
      g.fillStyle = '#C98650';
      g.fillRect(0, 590, 360, 50);
      // tablero
      g.fillStyle = '#fff';
      g.lineWidth = 3.5;
      g.strokeStyle = '#291D19';
      g.beginPath();
      g.roundRect(hoopX - 50, hoopY - 80, 100, 70, 10);
      g.fill();
      g.stroke();
      g.strokeRect(hoopX - 20, hoopY - 52, 40, 34);
      // red
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      for (let i = 0; i <= 4; i++) {
        g.beginPath();
        g.moveTo(hoopX - 32 + i * 16, hoopY);
        g.lineTo(hoopX - 20 + i * 10, hoopY + 40);
        g.stroke();
      }
      g.strokeStyle = '#E85A4F';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(hoopX - 34, hoopY);
      g.lineTo(hoopX + 34, hoopY);
      g.stroke();
      drawScuffy(g, 80, 600, 80, c.skin, popup > 0 ? 'happy' : 'normal', { look: { x: bx, y: by } });
      if (aiming) {
        const ax = (REST.x - aim.x) * 5.5, ay = (REST.y - aim.y) * 5.5;
        g.fillStyle = 'rgba(41,29,25,.35)';
        let px = REST.x, py = REST.y, pvx = ax, pvy = ay;
        for (let i = 0; i < 12; i++) {
          for (let k = 0; k < 4; k++) {
            pvy += 1400 / 120;
            px += pvx / 120;
            py += pvy / 120;
          }
          g.beginPath();
          g.arc(px, py, 4, 0, 7);
          g.fill();
        }
      }
      circle(g, bx, by, R, '#F08A24');
      g.beginPath();
      g.moveTo(bx - R, by);
      g.lineTo(bx + R, by);
      g.moveTo(bx, by - R);
      g.lineTo(bx, by + R);
      g.lineWidth = 2;
      g.stroke();
      if (popup > 0) txt(g, '¡Canasta!', 180, 300, 30, '#E85A4F');
      if (!flying && !aiming) txt(g, 'Arrastra la pelota hacia atrás y suelta', 180, 620, 13, '#7A4E2C', 'center', 700);
    },
    input(e) {
      if (e.type === 'key') return;
      if (e.type === 'down' && !flying && Math.hypot(e.x - bx, e.y - by) < 60) {
        aiming = true;
        aim = { x: e.x, y: e.y };
      } else if (e.type === 'move' && aiming) aim = { x: e.x, y: e.y };
      else if (e.type === 'up' && aiming) {
        aiming = false;
        vx = (REST.x - aim.x) * 5.5;
        vy = (REST.y - aim.y) * 5.5;
        if (Math.hypot(vx, vy) > 200) {
          flying = true;
          c.sfx.click();
        }
      }
    },
  };
};
