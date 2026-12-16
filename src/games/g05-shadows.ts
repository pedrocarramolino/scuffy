import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, drawSymbol, pick, rr, shuffle, SYMBOLS, txt, type Sym } from './common';

interface Opt { sym: Sym; rot: number; mirror: boolean; ok: boolean }

export default (): MiniGame => {
  let c: GameCtx;
  let target: Opt;
  let opts: Opt[] = [];
  let round = 0;
  let lives = 3;
  let max = 3;
  let tLeft = 6;
  let flash = 0;
  let flashOk = true;
  const ROUNDS = 15;

  function next() {
    round++;
    if (round > ROUNDS) return c.end();
    const sym = pick(SYMBOLS);
    const rot = round > 5 ? pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]) : 0;
    target = { sym, rot, mirror: false, ok: true };
    const others = shuffle(SYMBOLS.filter((s) => s !== sym)).slice(0, 2);
    const decoys: Opt[] = others.map((s) => ({ sym: s, rot, mirror: false, ok: false }));
    // en rondas avanzadas, un señuelo es la misma forma girada
    if (round > 8 && ['heart', 'drop', 'mushroom', 'bolt', 'note', 'leaf', 'moon'].includes(sym)) decoys[0] = { sym, rot: rot + Math.PI, mirror: true, ok: false };
    opts = shuffle([{ ...target }, ...decoys]);
    tLeft = Math.max(3, 6.5 - round * 0.25);
  }

  function fail() {
    lives--;
    flash = 0.4;
    flashOk = false;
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
      flash = Math.max(0, flash - dt);
      if (tLeft <= 0) fail();
    },
    render(g) {
      bg(g, flash > 0 ? (flashOk ? '#E3F5DA' : '#FBE0DD') : '#FFF4DE', '#F4EDE5');
      txt(g, `Ronda ${Math.min(round, ROUNDS)}/${ROUNDS}`, 180, 50, 18, '#7A6A62');
      rr(g, 80, 80, 200, 200, 24);
      g.fillStyle = '#fff';
      g.fill();
      g.lineWidth = 3.5;
      g.strokeStyle = '#291D19';
      g.stroke();
      drawSymbol(g, target.sym, 180, 180, 130, undefined, '#291D19', target.rot);
      // barra de tiempo
      rr(g, 60, 300, 240, 12, 6);
      g.fillStyle = '#eee';
      g.fill();
      rr(g, 60, 300, 240 * Math.max(0, tLeft / Math.max(3, 6.5 - round * 0.25)), 12, 6);
      g.fillStyle = '#F08A24';
      g.fill();
      txt(g, '¿Cuál es su sombra?', 180, 350, 20);
      opts.forEach((o, i) => {
        const x = 20 + i * 110;
        rr(g, x, 390, 100, 120, 18);
        g.fillStyle = '#E9E2DA';
        g.fill();
        g.stroke();
        drawSymbol(g, o.sym, x + 50, 450, 78, '#3A3330', null, o.rot, o.mirror);
      });
    },
    input(e) {
      if (e.type !== 'down' || e.y < 390 || e.y > 510) return;
      const i = Math.floor((e.x - 20) / 110);
      const o = opts[i];
      if (!o) return;
      if (o.ok) {
        c.addScore(1);
        c.sfx.ok();
        flash = 0.3;
        flashOk = true;
        next();
      } else fail();
    },
  };
};
