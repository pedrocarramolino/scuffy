import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, circle, drawScuffy, rr, txt } from './common';

const ING = [
  { id: 'pan', color: '#E9B872' },
  { id: 'queso', color: '#FFD95A' },
  { id: 'tomate', color: '#E85A4F' },
  { id: 'lechuga', color: '#6BBF59' },
  { id: 'huevo', color: '#FFFFFF' },
  { id: 'zanahoria', color: '#F08A24' },
];
const BTN = ING.map((_, i) => ({ x: 24 + (i % 3) * 110, y: 470 + Math.floor(i / 3) * 84, w: 92, h: 74 }));
const BOWL = { x: 180, y: 360 };

function drawIng(g: CanvasRenderingContext2D, i: number, x: number, y: number, s = 1) {
  const it = ING[i];
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineWidth = 3;
  g.strokeStyle = '#291D19';
  g.fillStyle = it.color;
  g.beginPath();
  switch (it.id) {
    case 'pan': g.roundRect(-24, -16, 48, 32, 12); break;
    case 'queso': g.moveTo(-24, 14); g.lineTo(24, 14); g.lineTo(24, -4); g.lineTo(-24, -16); g.closePath(); break;
    case 'tomate': g.arc(0, 2, 20, 0, 7); break;
    case 'lechuga': g.ellipse(0, 0, 24, 15, 0.3, 0, 7); break;
    case 'huevo': g.ellipse(0, 0, 22, 17, 0, 0, 7); break;
    case 'zanahoria': g.moveTo(-24, -6); g.lineTo(24, 0); g.lineTo(-24, 8); g.closePath(); break;
  }
  g.fill();
  g.stroke();
  if (it.id === 'huevo') circle(g, 0, 0, 8, '#F5B82E', false);
  if (it.id === 'queso') { circle(g, -6, 4, 3, '#E9B53A', false); circle(g, 8, 6, 2.5, '#E9B53A', false); }
  g.restore();
}

export default (): MiniGame => {
  let c: GameCtx;
  let order: number[] = [];
  let step = 0;
  let left = 60;
  let shake = 0;
  let drag: { i: number; x: number; y: number; sx: number; sy: number } | null = null;
  let flying: { i: number; t: number; x: number; y: number }[] = [];
  let len = 3;

  function newOrder() {
    order = Array.from({ length: len }, () => Math.floor(Math.random() * ING.length));
    step = 0;
  }

  function add(i: number, fromX: number, fromY: number) {
    flying.push({ i, t: 0, x: fromX, y: fromY });
    if (order[step] === i) {
      step++;
      c.sfx.tap();
      if (step >= order.length) {
        c.addScore(order.length);
        c.sfx.ok();
        len = Math.min(6, 3 + Math.floor(c.score / 12));
        newOrder();
      }
    } else {
      shake = 0.4;
      left -= 2;
      c.sfx.bad();
      step = 0;
    }
  }

  return {
    init(ctx) {
      c = ctx;
      newOrder();
    },
    update(dt) {
      left -= dt;
      shake = Math.max(0, shake - dt);
      c.hud(timeText(left));
      flying = flying.filter((f) => (f.t += dt * 3.5) < 1);
      if (left <= 0) c.end();
    },
    render(g) {
      bg(g, '#FFF1DC', '#F6DDBB');
      // pedido
      rr(g, 20, 70, 320, 110, 20);
      g.fillStyle = '#fff';
      g.fill();
      g.lineWidth = 3.5;
      g.strokeStyle = '#291D19';
      g.stroke();
      txt(g, 'Pedido', 180, 92, 16, '#7A6A62');
      const ox = 180 - (order.length - 1) * 26;
      const sx = shake > 0 ? Math.sin(shake * 60) * 6 : 0;
      order.forEach((i, k) => {
        g.save();
        g.globalAlpha = k < step ? 0.3 : 1;
        drawIng(g, i, ox + k * 52 + sx, 140, 0.85);
        g.restore();
        if (k === step) {
          g.fillStyle = '#291D19';
          g.beginPath();
          g.moveTo(ox + k * 52 - 6, 172);
          g.lineTo(ox + k * 52 + 6, 172);
          g.lineTo(ox + k * 52, 164);
          g.fill();
        }
      });
      drawScuffy(g, 300, 300, 70, c.skin, shake > 0 ? 'sad' : 'happy', { look: drag ? { x: drag.x, y: drag.y } : null });
      // bol
      g.beginPath();
      g.ellipse(BOWL.x, BOWL.y, 90, 22, 0, 0, Math.PI * 2);
      g.fillStyle = '#E9E2DA';
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(90, BOWL.y);
      g.quadraticCurveTo(180, 470, 270, BOWL.y);
      g.fillStyle = '#fff';
      g.fill();
      g.stroke();
      for (const f of flying) {
        const t = f.t;
        drawIng(g, f.i, f.x + (BOWL.x - f.x) * t, f.y + (BOWL.y - f.y) * t - Math.sin(t * Math.PI) * 60, 1 - t * 0.4);
      }
      BTN.forEach((b, i) => {
        rr(g, b.x, b.y, b.w, b.h, 16);
        g.fillStyle = '#fff';
        g.fill();
        g.stroke();
        if (!(drag && drag.i === i)) drawIng(g, i, b.x + b.w / 2, b.y + b.h / 2, 1.1);
      });
      if (drag) drawIng(g, drag.i, drag.x, drag.y, 1.2);
    },
    input(e) {
      if (e.type === 'key') return;
      if (e.type === 'down') {
        const i = BTN.findIndex((b) => e.x >= b.x && e.x <= b.x + b.w && e.y >= b.y && e.y <= b.y + b.h);
        if (i >= 0) drag = { i, x: e.x, y: e.y, sx: e.x, sy: e.y };
      } else if (e.type === 'move' && drag) {
        drag.x = e.x;
        drag.y = e.y;
      } else if (e.type === 'up' && drag) {
        const moved = Math.hypot(e.x - drag.sx, e.y - drag.sy);
        const inBowl = Math.abs(e.x - BOWL.x) < 110 && Math.abs(e.y - BOWL.y) < 70;
        if (moved < 10 || inBowl) add(drag.i, drag.x, drag.y);
        drag = null;
      }
    },
  };
};

