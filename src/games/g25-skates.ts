import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, drawScuffy, rand, txt } from './common';

// Terreno: tramos con altura lineal; "gap" = sin suelo.
interface Seg { x0: number; x1: number; y0: number; y1: number; gap: boolean }
const PX = 110;

export default (): MiniGame => {
  let c: GameCtx;
  let segs: Seg[] = [];
  let wx = 0; // posición en el mundo
  let y = 0, vy = 0, ang = 0, angV = 0;
  let grounded = true;
  let speed = 240;
  let lives = 3, max = 3;
  let flips = 0;
  let spin = 0;
  let msg: { t: number; s: string } | null = null;
  let rotIn = 0;
  let endX = 0;
  let crashT = 0;

  function addChunk() {
    const last = segs[segs.length - 1];
    const x = last ? last.x1 : -200;
    const base = last ? (last.gap ? last.y0 : last.y1) : 480;
    const r = Math.random();
    if (!last || segs.length < 3) {
      segs.push({ x0: x, x1: x + 400, y0: base, y1: base, gap: false });
    } else if (r < 0.35) {
      const h = rand(50, 90);
      segs.push({ x0: x, x1: x + 160, y0: base, y1: base - h, gap: false });
      segs.push({ x0: x + 160, x1: x + 160 + rand(110, 170), y0: base, y1: base, gap: true });
    } else if (r < 0.55) {
      segs.push({ x0: x, x1: x + rand(80, 120), y0: base, y1: base, gap: true });
    } else if (r < 0.75) {
      const ny = Math.max(380, Math.min(540, base + rand(-60, 60)));
      segs.push({ x0: x, x1: x + 200, y0: base, y1: ny, gap: false });
    } else segs.push({ x0: x, x1: x + rand(180, 300), y0: base, y1: base, gap: false });
    endX = segs[segs.length - 1].x1;
  }

  function segAt(x: number) {
    return segs.find((s) => x >= s.x0 && x < s.x1);
  }
  function groundAt(x: number) {
    const s = segAt(x);
    if (!s || s.gap) return null;
    const t = (x - s.x0) / (s.x1 - s.x0);
    return { y: s.y0 + (s.y1 - s.y0) * t, slope: Math.atan2(s.y1 - s.y0, s.x1 - s.x0) };
  }

  function crash() {
    lives--;
    c.sfx.bad();
    c.hud(lifeText(lives, max));
    msg = { t: 1, s: '¡Ay!' };
    crashT = 0.8;
    if (lives <= 0) return c.end();
    // reaparecer en el siguiente tramo con suelo plano
    const s = segs.find((s) => s.x0 > wx + 40 && !s.gap) ?? segs[segs.length - 1];
    wx = s.x0 + 20;
    const gnd = groundAt(wx);
    y = gnd ? gnd.y : 480;
    vy = 0;
    ang = gnd?.slope ?? 0;
    angV = 0;
    grounded = true;
  }

  return {
    init(ctx) {
      c = ctx;
      lives = max = ctx.lives(3);
      ctx.hud(lifeText(lives, max));
      while (endX < 1200) addChunk();
      y = 480;
    },
    update(dt) {
      if (crashT > 0) crashT -= dt;
      speed = 240 + c.time * 3;
      wx += speed * dt;
      while (endX < wx + 900) addChunk();
      segs = segs.filter((s) => s.x1 > wx - 400);
      let ctl = rotIn;
      if (c.keys.has('ArrowLeft') || c.keys.has('a')) ctl = -1;
      if (c.keys.has('ArrowRight') || c.keys.has('d')) ctl = 1;
      const gnd = groundAt(wx);
      if (grounded) {
        if (!gnd) {
          // final de rampa o borde: salimos volando con la pendiente
          const prev = groundAt(wx - 4);
          grounded = false;
          vy = prev ? Math.sin(prev.slope) * speed * 1.2 : 0;
          spin = 0;
        } else {
          y = gnd.y;
          ang = gnd.slope;
        }
      } else {
        vy += 1500 * dt;
        y += vy * dt;
        angV = ctl * 6;
        ang += angV * dt;
        spin += angV * dt;
        if (gnd && y >= gnd.y && vy >= 0) {
          let diff = Math.abs(((ang - gnd.slope) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
          if (diff < 0.6) {
            const n = Math.floor(Math.abs(spin) / (Math.PI * 2) + 0.15);
            if (n > 0) {
              flips += n;
              msg = { t: 1, s: n > 1 ? `¡${n} vueltas!` : '¡Vuelta!' };
              c.sfx.ok();
            } else c.sfx.tap();
            grounded = true;
            y = gnd.y;
            ang = gnd.slope;
          } else crash();
        }
        if (y > 700) crash();
      }
      if (msg && (msg.t -= dt) <= 0) msg = null;
      c.setScore(Math.floor(wx / 40) + flips * 10);
    },
    render(g) {
      bg(g, '#FFD8A8', '#FFF1DC');
      g.save();
      g.translate(PX - wx, 0);
      for (const s of segs) {
        if (s.gap) continue;
        g.beginPath();
        g.moveTo(s.x0, s.y0);
        g.lineTo(s.x1, s.y1);
        g.lineTo(s.x1, 700);
        g.lineTo(s.x0, 700);
        g.closePath();
        g.fillStyle = '#9DB7C9';
        g.fill();
        g.lineWidth = 4;
        g.strokeStyle = '#291D19';
        g.beginPath();
        g.moveTo(s.x0, s.y0);
        g.lineTo(s.x1, s.y1);
        g.stroke();
      }
      g.restore();
      g.save();
      g.translate(PX, y);
      g.rotate(ang);
      // patines
      g.fillStyle = '#E85A4F';
      g.beginPath();
      g.roundRect(-26, -8, 52, 8, 4);
      g.fill();
      g.strokeStyle = '#291D19';
      g.lineWidth = 3;
      g.stroke();
      for (const k of [-16, 16]) {
        g.beginPath();
        g.arc(k, 2, 5, 0, 7);
        g.fillStyle = '#fff';
        g.fill();
        g.stroke();
      }
      drawScuffy(g, 0, -6, 58, c.skin, crashT > 0 ? 'sad' : grounded ? 'happy' : 'surprised');
      g.restore();
      if (msg) txt(g, msg.s, 180, 160 - (1 - msg.t) * 30, 30, '#E85A4F');
      txt(g, `${Math.floor(wx / 40)} m · vueltas ${flips}`, 180, 40, 18);
      txt(g, 'Toca = saltar · En el aire mantén izq./der. para girar', 180, 615, 12, '#7A4E2C', 'center', 700);
    },
    input(e) {
      if (e.type === 'down') {
        if (grounded) {
          vy = -620;
          grounded = false;
          spin = 0;
          c.sfx.boing();
        } else rotIn = e.x < 180 ? -1 : 1;
      } else if (e.type === 'up') rotIn = 0;
      else if (e.type === 'key' && e.down && (e.key === ' ' || e.key === 'ArrowUp') && grounded) {
        vy = -620;
        grounded = false;
        spin = 0;
        c.sfx.boing();
      }
    },
  };
};
