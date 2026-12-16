import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, drawScuffy, mouthOf, Particles, txt } from './common';

// Boca abierta: lanza galletas a la boca de Scuffy, que se mueve de lado a lado.
const REST = { x: 180, y: 585 };
const R = 15;

export default (): MiniGame => {
  let c: GameCtx;
  let left = 40;
  let px = 180, py = 330;
  const PW = 130;
  let cookie = { x: REST.x, y: REST.y, vx: 0, vy: 0, flying: false, rot: 0 };
  let drag: { x: number; y: number; hist: { x: number; y: number; t: number }[] } | null = null;
  let joy = 0, miss = 0, streak = 0;
  const fx = new Particles();

  const reset = () => (cookie = { x: REST.x, y: REST.y, vx: 0, vy: 0, flying: false, rot: 0 });

  function drawCookie(g: CanvasRenderingContext2D, x: number, y: number, rot: number) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#D9A15B'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#291D19'; g.stroke();
    g.fillStyle = '#5B3319';
    for (const [a, b] of [[-5, -4], [5, -6], [0, 5], [-7, 5], [7, 3]]) { g.beginPath(); g.arc(a, b, 2.2, 0, 7); g.fill(); }
    g.restore();
  }

  return {
    init(ctx) { c = ctx; },
    update(dt) {
      left -= dt;
      c.hud(timeText(left));
      fx.update(dt);
      joy = Math.max(0, joy - dt); miss = Math.max(0, miss - dt);
      const sp = 0.8 + Math.min(1.2, c.time / 30);
      px = 180 + Math.sin(c.time * sp) * 115;
      py = 330 + Math.sin(c.time * sp * 1.7) * 30;
      if (cookie.flying) {
        cookie.vy += 1100 * dt;
        cookie.x += cookie.vx * dt; cookie.y += cookie.vy * dt; cookie.rot += dt * 8;
        const m = mouthOf(px, py, PW);
        if (Math.hypot(cookie.x - m.x, cookie.y - m.y) < 22) {
          streak++;
          const pts = streak >= 3 ? 2 : 1;
          c.addScore(pts);
          c.sfx.eat();
          joy = 0.8;
          fx.burst(m.x, m.y, ['#D9A15B', '#FFD95A', '#fff'], 14);
          fx.pop(m.x, m.y - 50, pts > 1 ? '¡Racha! +2' : '¡Ñam!', '#E85A4F');
          reset();
        } else if (cookie.y > 700 || cookie.x < -40 || cookie.x > 400 || cookie.y < -200) {
          streak = 0; miss = 0.6; reset();
        }
      }
      if (left <= 0 && !cookie.flying) c.end();
    },
    render(g) {
      bg(g, '#FFF4E4', '#FBE2C4');
      g.fillStyle = '#F2CFA4'; g.fillRect(0, 430, 360, 210);
      g.fillStyle = 'rgba(41,29,25,.08)'; g.beginPath(); g.ellipse(px, py + 4, 58, 9, 0, 0, 7); g.fill();
      const m = mouthOf(px, py, PW);
      const near = cookie.flying && Math.hypot(cookie.x - m.x, cookie.y - m.y) < 140;
      drawScuffy(g, px, py, PW, c.skin, joy > 0 ? 'happy' : miss > 0 ? 'sad' : near ? 'surprised' : 'normal', { look: cookie });
      if (drag) {
        g.strokeStyle = 'rgba(41,29,25,.25)'; g.lineWidth = 3; g.setLineDash([6, 8]);
        g.beginPath(); g.moveTo(REST.x, REST.y); g.lineTo(drag.x, drag.y); g.stroke(); g.setLineDash([]);
      }
      drawCookie(g, cookie.x, cookie.y, cookie.rot);
      fx.render(g);
      if (!cookie.flying && !drag && c.time < 6) txt(g, 'Desliza la galleta hacia arriba para lanzarla', 180, 625, 13, '#7A4E2C', 'center', 700);
    },
    input(e) {
      if (e.type === 'key') return;
      const now = performance.now();
      if (e.type === 'down' && !cookie.flying && Math.hypot(e.x - cookie.x, e.y - cookie.y) < 70) {
        drag = { x: e.x, y: e.y, hist: [{ x: e.x, y: e.y, t: now }] };
      } else if (e.type === 'move' && drag) {
        drag.x = e.x; drag.y = e.y; drag.hist.push({ x: e.x, y: e.y, t: now });
        if (drag.hist.length > 6) drag.hist.shift();
        cookie.x = REST.x + (e.x - REST.x) * 0.25; cookie.y = REST.y + (e.y - REST.y) * 0.25;
      } else if (e.type === 'up' && drag) {
        const h = drag.hist, a = h[0], b = h[h.length - 1];
        const dt = Math.max(16, b.t - a.t) / 1000;
        let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
        const sp = Math.hypot(vx, vy);
        if (sp > 1500) { vx *= 1500 / sp; vy *= 1500 / sp; }
        drag = null;
        if (vy < -250) { cookie.vx = vx * 0.9; cookie.vy = vy * 0.95; cookie.flying = true; c.sfx.click(); }
        else reset();
      }
    },
  };
};
