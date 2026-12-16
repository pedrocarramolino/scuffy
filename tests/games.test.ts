// Juega cada minijuego con entradas aleatorias (sin navegador) para comprobar que
// no lanza errores, que la puntuación es válida y que la partida termina.
import { describe, expect, it } from 'vitest';
import { GAMES } from '../src/games/registry';
import { H, W, type GameCtx, type GameInput } from '../src/games/framework';
import { getSkin } from '../src/pet/skins';

// Contexto 2D falso: acepta cualquier llamada o propiedad.
function fakeCtx(): CanvasRenderingContext2D {
  const target: Record<string | symbol, unknown> = {};
  return new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({ addColorStop() {} });
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return () => {};
    },
    set(t, k, v) {
      t[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

const g = globalThis as Record<string, unknown>;
g.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => fakeCtx() }) };
g.Path2D ??= class {};

const noop = () => {};
const silentSfx = new Proxy({}, { get: () => noop }) as GameCtx['sfx'];

export async function simulate(id: string, seconds = 360, seed = 1) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const meta = GAMES.find((m) => m.id === id)!;
  const game = (await meta.load()).default();
  let ended = false;
  let hud = '';
  const ctx: GameCtx = {
    W, H, score: 0, time: 0, keys: new Set(), pointer: { x: W / 2, y: H / 2, down: false, seen: false },
    sfx: silentSfx, skin: getSkin('skin-original'), petName: 'Scuffy', oneLife: false,
    setScore(n) { ctx.score = Math.max(0, Math.floor(n)); },
    addScore(n) { ctx.setScore(ctx.score + n); },
    end() { ended = true; },
    hud(t) { hud = t; },
    lives(n) { return ctx.oneLife ? 1 : n; },
  };
  if (game.prepare) await game.prepare(ctx);
  game.init(ctx);
  const c2d = fakeCtx();
  const dt = 1 / 60;
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '];
  let nextInput = 0;
  const send = (e: GameInput) => {
    if (e.type !== 'key') {
      ctx.pointer.x = e.x;
      ctx.pointer.y = e.y;
      ctx.pointer.seen = true;
      ctx.pointer.down = e.type !== 'up';
    } else if (e.down) ctx.keys.add(e.key);
    else ctx.keys.delete(e.key);
    game.input(e);
  };
  for (let f = 0; f < seconds * 60 && !ended; f++) {
    ctx.time += dt;
    if (ctx.time > nextInput) {
      nextInput = ctx.time + 0.05 + rnd() * 0.25;
      const x = rnd() * W;
      const y = rnd() * H;
      const r = rnd();
      if (r < 0.45) { send({ type: 'down', x, y }); send({ type: 'up', x, y }); }
      else if (r < 0.75) { send({ type: 'down', x, y }); send({ type: 'move', x: x + (rnd() - 0.5) * 120, y: y + (rnd() - 0.5) * 120 }); send({ type: 'up', x, y }); }
      else { const k = keys[Math.floor(rnd() * keys.length)]; send({ type: 'key', key: k, down: true }); send({ type: 'key', key: k, down: false }); }
    }
    game.update(dt);
    if (f % 10 === 0) game.render(c2d);
  }
  if (ended) game.onEnd?.(ctx.score);
  return { ended, score: ctx.score, time: ctx.time, hud };
}

describe('minijuegos', () => {
  it('hay 33 minijuegos', () => expect(GAMES.length).toBe(33));
  for (const meta of GAMES) {
    it(`${meta.name} se juega y termina`, async () => {
      const r = await simulate(meta.id);
      expect(Number.isFinite(r.score)).toBe(true);
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.hud).not.toMatch(/NaN|undefined/);
      expect(r.ended, `${meta.id} no terminó en ${r.time.toFixed(0)} s`).toBe(true);
    }, 30_000);
  }
});
