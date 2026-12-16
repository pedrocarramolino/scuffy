import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, drawSymbol, rr, shuffle, SYMBOLS, txt, type Sym } from './common';

interface Card { sym: Sym; x: number; y: number; open: boolean; done: boolean; flip: number }
const CW = 96, CH = 118, GAP = 12;

export default (): MiniGame => {
  let c: GameCtx;
  let cards: Card[] = [];
  let first: Card | null = null;
  let second: Card | null = null;
  let wait = 0;
  let left = 60;
  let pairs = 0;
  return {
    init(ctx) {
      c = ctx;
      const syms = shuffle([...SYMBOLS]).slice(0, 6);
      const deck = shuffle([...syms, ...syms]);
      const ox = (360 - (3 * CW + 2 * GAP)) / 2;
      cards = deck.map((sym, i) => ({ sym, x: ox + (i % 3) * (CW + GAP), y: 90 + Math.floor(i / 3) * (CH + GAP), open: false, done: false, flip: 0 }));
    },
    update(dt) {
      left -= dt;
      c.hud(timeText(left));
      for (const k of cards) k.flip += ((k.open || k.done ? 1 : 0) - k.flip) * Math.min(1, dt * 14);
      if (wait > 0) {
        wait -= dt;
        if (wait <= 0 && first && second) {
          first.open = second.open = false;
          first = second = null;
        }
      }
      if (left <= 0) c.end();
    },
    render(g) {
      bg(g, '#FCE7D6', '#F4EDE5');
      for (const k of cards) {
        const sx = Math.abs(Math.cos(k.flip * Math.PI));
        const face = k.flip > 0.5;
        g.save();
        g.translate(k.x + CW / 2, k.y + CH / 2);
        g.scale(Math.max(0.04, sx), 1);
        rr(g, -CW / 2, -CH / 2, CW, CH, 14);
        g.fillStyle = face ? (k.done ? '#E7F6DF' : '#fff') : '#4A90E2';
        g.fill();
        g.lineWidth = 3.5;
        g.strokeStyle = '#291D19';
        g.stroke();
        if (face) drawSymbol(g, k.sym, 0, 0, 58);
        else txt(g, '?', 0, 2, 40, '#fff');
        g.restore();
      }
      txt(g, `Parejas: ${pairs}/6`, 180, 60, 20);
    },
    input(e) {
      if (e.type !== 'down' || wait > 0) return;
      const k = cards.find((k) => !k.open && !k.done && e.x >= k.x && e.x <= k.x + CW && e.y >= k.y && e.y <= k.y + CH);
      if (!k) return;
      k.open = true;
      c.sfx.tap();
      if (!first) first = k;
      else {
        second = k;
        if (first.sym === second.sym) {
          first.done = second.done = true;
          first = second = null;
          pairs++;
          c.addScore(10);
          c.sfx.ok();
          if (pairs === 6) {
            c.addScore(Math.ceil(left / 2));
            c.end();
          }
        } else wait = 0.7;
      }
    },
  };
};
