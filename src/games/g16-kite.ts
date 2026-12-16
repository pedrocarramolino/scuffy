import type { GameCtx, MiniGame } from './framework';
import { bg, circle, drawScuffy, rand, txt } from './common';

interface Tree { x: number; gapY: number; gap: number; passed: boolean }

export default (): MiniGame => {
  let c: GameCtx;
  let y = 300, vy = 0;
  let trees: Tree[] = [];
  let next = 0;
  let wind = 0;
  let windT = 0;
  let windTarget = 0;
  const KX = 110;
  let tail: { x: number; y: number }[] = [];
  let started = false;

  function flap() {
    started = true;
    vy = -330;
    c.sfx.tone(600, 0.06, 'triangle', 0.07, 800);
  }

  return {
    init(ctx) {
      c = ctx;
      tail = Array.from({ length: 8 }, (_, i) => ({ x: KX - i * 8, y: y + i * 6 }));
    },
    update(dt) {
      if (!started) {
        // flota esperando el primer toque
        y = 300 + Math.sin(c.time * 3) * 8;
        for (const p of tail) p.y += (y + 20 - p.y) * Math.min(1, dt * 6);
        return;
      }
      const speed = 150 + c.time * 2;
      windT -= dt;
      if (windT <= 0) {
        windT = rand(2, 4);
        windTarget = rand(-1, 1) * Math.min(260, 60 + c.time * 5);
      }
      wind += (windTarget - wind) * Math.min(1, dt * 1.5);
      vy += (900 + wind) * dt;
      y += vy * dt;
      next -= dt * speed;
      if (next <= 0) {
        const gap = Math.max(150, 200 - c.time * 1.5);
        trees.push({ x: 400, gapY: rand(140, 520 - gap), gap, passed: false });
        next = 230;
      }
      for (const t of trees) {
        t.x -= speed * dt;
        if (!t.passed && t.x < KX - 30) {
          t.passed = true;
          c.addScore(1);
          c.sfx.coin();
        }
        if (Math.abs(t.x - KX) < 40 && (y - 18 < t.gapY || y + 18 > t.gapY + t.gap)) {
          c.sfx.bad();
          c.end();
        }
      }
      trees = trees.filter((t) => t.x > -60);
      if (y > 600 || y < 0) {
        c.sfx.bad();
        c.end();
      }
      // cola de la cometa
      let px = KX - 4, py = y + 22;
      for (const p of tail) {
        p.x += (px - 10 - p.x) * Math.min(1, dt * 12);
        p.y += (py + 4 - p.y) * Math.min(1, dt * 12);
        px = p.x;
        py = p.y;
      }
      c.hud(`Viento ${wind > 40 ? '↓' : wind < -40 ? '↑' : '·'}`);
    },
    render(g) {
      bg(g, '#9FD8F5', '#E7F6FD');
      g.fillStyle = '#8BCB5C';
      g.fillRect(0, 600, 360, 40);
      for (const t of trees) {
        // árbol de arriba (copa colgante) y de abajo
        g.fillStyle = '#8A5A3B';
        g.fillRect(t.x - 10, t.gapY + t.gap + 40, 20, 600 - t.gapY - t.gap);
        circle(g, t.x, t.gapY + t.gap + 34, 36, '#5DAA4A');
        g.fillStyle = '#8A5A3B';
        g.fillRect(t.x - 10, 0, 20, t.gapY - 34);
        circle(g, t.x, t.gapY - 30, 36, '#4E9A3F');
      }
      // hilo y Scuffy abajo
      drawScuffy(g, 50, 622, 56, c.skin, 'happy', { look: { x: KX, y } });
      g.strokeStyle = 'rgba(41,29,25,.5)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(70, 600);
      g.quadraticCurveTo(80, (600 + y) / 2, KX, y + 18);
      g.stroke();
      g.save();
      g.translate(KX, y);
      g.rotate(Math.max(-0.5, Math.min(0.5, vy / 900)));
      g.beginPath();
      g.moveTo(0, -24);
      g.lineTo(18, 0);
      g.lineTo(0, 22);
      g.lineTo(-18, 0);
      g.closePath();
      g.fillStyle = '#E85A4F';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#291D19';
      g.stroke();
      g.beginPath();
      g.moveTo(0, -24);
      g.lineTo(0, 22);
      g.moveTo(-18, 0);
      g.lineTo(18, 0);
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
      tail.forEach((p, i) => circle(g, p.x, p.y, 4, i % 2 ? '#FFD95A' : '#4A90E2', false));
      txt(g, String(c.score), 180, 50, 36, '#fff');
      if (!started) txt(g, 'Toca para hacerla subir', 180, 200, 22, '#291D19');
    },
    input(e) {
      if (e.type === 'down' || (e.type === 'key' && e.down && (e.key === ' ' || e.key === 'ArrowUp'))) flap();
    },
  };
};
