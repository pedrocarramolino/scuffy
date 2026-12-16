import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, button, drawSymbol, inRect, rand, shuffle, txt } from './common';

export default (): MiniGame => {
  let c: GameCtx;
  let n = 0;
  let stars: { x: number; y: number; s: number }[] = [];
  let show = 0;
  let answers: number[] = [];
  let round = 0;
  let lives = 2;
  let max = 2;
  let feedback = 0;
  let fbOk = true;
  const ROUNDS = 10;
  const rects = [0, 1, 2, 3].map((i) => ({ x: 30 + (i % 2) * 155, y: 440 + Math.floor(i / 2) * 90, w: 145, h: 74 }));

  function next() {
    round++;
    if (round > ROUNDS) return c.end();
    n = Math.min(14, 3 + Math.floor(round * 1.1) + Math.floor(Math.random() * 2));
    stars = [];
    let guard = 0;
    while (stars.length < n && guard++ < 500) {
      const p = { x: rand(50, 310), y: rand(110, 380), s: rand(34, 48) };
      if (stars.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 48)) stars.push(p);
    }
    n = stars.length;
    show = Math.max(0.8, 1.6 - round * 0.06);
    const set = new Set([n]);
    while (set.size < 4) set.add(Math.max(1, n + Math.round(rand(-3, 3))));
    answers = shuffle([...set]);
  }

  return {
    init(ctx) {
      c = ctx;
      lives = max = ctx.lives(2);
      ctx.hud(lifeText(lives, max));
      next();
    },
    update(dt) {
      show -= dt;
      feedback = Math.max(0, feedback - dt);
    },
    render(g) {
      bg(g, '#2A2150', '#4A3B86');
      txt(g, `Ronda ${Math.min(round, ROUNDS)}/${ROUNDS}`, 180, 50, 18, '#CFC4F5');
      if (show > 0) for (const s of stars) drawSymbol(g, 'star', s.x, s.y, s.s);
      else {
        txt(g, '¿Cuántas estrellas había?', 180, 250, 22, '#fff');
        answers.forEach((a, i) => button(g, rects[i], String(a), '#FFD95A', 32));
      }
      if (feedback > 0) txt(g, fbOk ? '¡Bien!' : `Eran ${n}`, 180, 380, 28, fbOk ? '#9BE38A' : '#FF9C8F');
    },
    input(e) {
      if (e.type !== 'down' || show > 0) return;
      const i = rects.findIndex((r) => inRect(e.x, e.y, r));
      if (i < 0) return;
      if (answers[i] === n) {
        c.addScore(1);
        c.sfx.ok();
        fbOk = true;
      } else {
        lives--;
        c.sfx.bad();
        fbOk = false;
        c.hud(lifeText(lives, max));
        if (lives <= 0) return c.end();
      }
      feedback = 0.8;
      next();
    },
  };
};
