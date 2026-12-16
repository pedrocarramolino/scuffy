import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, button, inRect, randInt, rr, shuffle, txt } from './common';

export default (): MiniGame => {
  let c: GameCtx;
  let q = '';
  let ans = 0;
  let opts: number[] = [];
  let tLeft = 6, tMax = 6;
  let lives = 3, max = 3;
  let fb = 0, fbOk = true;
  const rects = [0, 1, 2, 3].map((i) => ({ x: 30 + (i % 2) * 155, y: 400 + Math.floor(i / 2) * 100, w: 145, h: 84 }));

  function next() {
    const s = c.score;
    let a: number, b: number;
    const kind = s < 5 ? 0 : s < 10 ? randInt(0, 1) : s < 16 ? randInt(0, 2) : randInt(1, 3);
    if (kind === 0) { a = randInt(2, 9 + s); b = randInt(2, 9 + s); q = `${a} + ${b}`; ans = a + b; }
    else if (kind === 1) { a = randInt(10, 30 + s); b = randInt(2, a - 1); q = `${a} − ${b}`; ans = a - b; }
    else if (kind === 2) { a = randInt(2, 9); b = randInt(2, 9); q = `${a} × ${b}`; ans = a * b; }
    else { a = randInt(2, 9); b = randInt(2, 9); const d = randInt(2, 20); q = `${a} × ${b} + ${d}`; ans = a * b + d; }
    const set = new Set([ans]);
    while (set.size < 4) set.add(Math.max(0, ans + randInt(-6, 6) || ans + set.size));
    opts = shuffle([...set]);
    tMax = tLeft = Math.max(2.5, 6 - s * 0.12);
  }

  function wrong() {
    lives--;
    fb = 0.5;
    fbOk = false;
    c.sfx.bad();
    c.hud(lifeText(lives, max));
    if (lives <= 0) c.end();
    else next();
  }

  return {
    init(ctx) {
      c = ctx;
      lives = max = ctx.lives(3);
      ctx.hud(lifeText(lives, max));
      next();
    },
    update(dt) {
      tLeft -= dt;
      fb = Math.max(0, fb - dt);
      if (tLeft <= 0) wrong();
    },
    render(g) {
      bg(g, fb > 0 ? (fbOk ? '#E3F5DA' : '#FBE0DD') : '#EAF4FF', '#F4EDE5');
      rr(g, 30, 120, 300, 160, 26);
      g.fillStyle = '#fff';
      g.fill();
      g.lineWidth = 3.5;
      g.strokeStyle = '#291D19';
      g.stroke();
      txt(g, q, 180, 200, 46);
      rr(g, 30, 310, 300, 14, 7);
      g.fillStyle = '#E3DCD4';
      g.fill();
      rr(g, 30, 310, 300 * Math.max(0, tLeft / tMax), 14, 7);
      g.fillStyle = tLeft < 1.5 ? '#E85A4F' : '#F5B82E';
      g.fill();
      opts.forEach((o, i) => button(g, rects[i], String(o), '#FFD95A', 32));
      txt(g, `Aciertos: ${c.score}`, 180, 70, 20);
    },
    input(e) {
      let i = -1;
      if (e.type === 'down') i = rects.findIndex((r) => inRect(e.x, e.y, r));
      else if (e.type === 'key' && e.down) i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i < 0) return;
      if (opts[i] === ans) {
        c.addScore(1);
        c.sfx.ok();
        fb = 0.3;
        fbOk = true;
        next();
      } else wrong();
    },
  };
};
