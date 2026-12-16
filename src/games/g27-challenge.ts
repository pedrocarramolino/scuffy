// Desafío final: tres minijuegos al azar seguidos (Medio o más) con una sola vida.
import type { GameCtx, GameInput, MiniGame } from './framework';
import { bg, shuffle, txt } from './common';
import { GAMES } from './registry';

const POOL = ['clouds', 'sequence', 'park', 'kite', 'tower', 'balance', 'math', 'meteors', 'night'];
const STAGE_TIME = 30;

export default (): MiniGame => {
  let c: GameCtx;
  let factories: { id: string; name: string; par: number; make: () => MiniGame }[] = [];
  let idx = 0;
  let cur: MiniGame | null = null;
  let sub: GameCtx | null = null;
  let stageT = 0;
  let total = 0;
  let between = 0;
  let done = false;
  let hudText = '';

  function start(i: number) {
    idx = i;
    stageT = 0;
    const f = factories[i];
    const keys = c.keys;
    const self = {
      W: c.W, H: c.H, score: 0, time: 0, keys, pointer: c.pointer, sfx: c.sfx, skin: c.skin, petName: c.petName, oneLife: true,
      setScore(n: number) { self.score = n; },
      addScore(n: number) { self.score += n; },
      end() { if (!done) fail(); },
      hud(t: string) { hudText = t; },
      lives() { return 1; },
    } as GameCtx;
    sub = self;
    cur = f.make();
    cur.init(self);
  }

  function stageScore() {
    if (!sub) return 0;
    const f = factories[idx];
    return Math.round(100 * Math.min(1, sub.score / f.par));
  }

  function fail() {
    done = true;
    c.setScore(total + Math.round(stageScore() * 0.5));
    c.end();
  }

  return {
    async prepare(ctx) {
      const ids = shuffle([...POOL]).slice(0, 3);
      factories = await Promise.all(ids.map(async (id) => {
        const meta = GAMES.find((g) => g.id === id)!;
        const mod = await meta.load();
        return { id, name: meta.name, par: meta.par, make: mod.default };
      }));
      void ctx;
    },
    init(ctx) {
      c = ctx;
      start(0);
    },
    update(dt) {
      if (done) return;
      if (between > 0) {
        between -= dt;
        if (between <= 0) start(idx + 1);
        return;
      }
      if (!cur || !sub) return;
      sub.time += dt;
      stageT += dt;
      cur.update(dt);
      if (done) return;
      c.hud(`Juego ${idx + 1}/3 · ⏱ ${Math.max(0, Math.ceil(STAGE_TIME - stageT))}s`);
      c.setScore(total + stageScore());
      if (stageT >= STAGE_TIME) {
        total += stageScore() + 20;
        c.setScore(total);
        c.sfx.levelUp();
        if (idx >= 2) {
          done = true;
          c.end();
        } else between = 1.4;
      }
    },
    render(g) {
      if (between > 0 || !cur) {
        bg(g, '#2A2150', '#8E5BD0');
        txt(g, '¡Superado!', 180, 260, 36, '#FFD95A');
        if (factories[idx + 1]) txt(g, `Siguiente: ${factories[idx + 1].name}`, 180, 320, 20, '#fff');
        return;
      }
      cur.render(g);
      g.fillStyle = 'rgba(41,29,25,.6)';
      g.fillRect(0, 0, 360, 22);
      txt(g, `${factories[idx].name} · ${hudText}`, 180, 11, 12, '#fff', 'center', 700);
      // barra de tiempo de la fase
      g.fillStyle = '#FFD95A';
      g.fillRect(0, 22, 360 * Math.min(1, stageT / STAGE_TIME), 4);
    },
    input(e: GameInput) {
      if (between > 0 || done) return;
      cur?.input(e);
    },
  };
};
