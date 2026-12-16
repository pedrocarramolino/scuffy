// Pantalla de minijuego: canvas, cuenta atrás, pausa, resultado y recompensa.
import { H, W, type GameCtx, type GameInput, type GameMeta, type MiniGame } from '../games/framework';
import { computeReward, TIERS, type Reward } from '../economy';
import { sfx } from '../audio';
import { getSkin } from '../pet/skins';
import { store } from '../store';
import { levelFromXp, playsToday, registerPlay } from '../state';
import { h } from './dom';
import { ICON } from './icons';
import { prefersReducedMotion } from '../spring';

export interface RunnerHooks {
  onLevelUp(from: number, to: number): void;
  onClose(): void;
}

export async function runGame(meta: GameMeta, hooks: RunnerHooks) {
  const s = store.state;
  const tier = TIERS[meta.tier];

  const canvas = h('canvas', { class: 'game-canvas', 'aria-label': meta.name });
  const scoreEl = h('div', { class: 'game-score', 'aria-live': 'polite' }, '0');
  const hudEl = h('div', { class: 'game-hud' });
  const layer = h('div', { class: 'game-layer' });
  const pauseBtn = h('button', { class: 'icon-btn', 'aria-label': 'Pausa', html: ICON.pause });
  const overlay = h(
    'div',
    { class: 'game-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': meta.name },
    h('header', { class: 'game-bar' },
      pauseBtn,
      h('div', { class: 'game-title' }, h('span', { class: 'tier-dot', style: `background:${tier.color}` }), meta.name),
      h('div', { class: 'game-stats' }, scoreEl, hudEl),
    ),
    h('div', { class: 'game-stage' }, canvas, layer),
  );
  document.body.appendChild(overlay);
  document.body.classList.add('in-game');

  const g = canvas.getContext('2d')!;
  let scale = 1;
  let offX = 0;
  let offY = 0;
  function resize() {
    const stage = canvas.parentElement!;
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    scale = Math.min(r.width / W, r.height / H);
    const cw = W * scale;
    const ch = H * scale;
    offX = (r.width - cw) / 2;
    offY = (r.height - ch) / 2;
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    canvas.style.left = `${offX}px`;
    canvas.style.top = `${offY}px`;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }

  let state: 'loading' | 'countdown' | 'playing' | 'paused' | 'over' = 'loading';
  let count = 3;
  let ended = false;
  const keys = new Set<string>();
  const pointer = { x: W / 2, y: H / 2, down: false, seen: false };

  const ctx: GameCtx = {
    W, H, score: 0, time: 0, keys, pointer, sfx,
    skin: getSkin(s.equipped.skin),
    petName: s.petName,
    oneLife: false,
    setScore(n) { ctx.score = Math.max(0, Math.floor(n)); scoreEl.textContent = String(ctx.score); },
    addScore(n) { ctx.setScore(ctx.score + n); },
    end() { if (!ended) { ended = true; finish(); } },
    hud(t) { hudEl.textContent = t; },
    lives(n) { return ctx.oneLife ? 1 : n; },
  };

  let game: MiniGame;
  function freshGame() {
    ended = false;
    ctx.score = 0;
    ctx.time = 0;
    scoreEl.textContent = '0';
    hudEl.textContent = '';
  }

  layer.replaceChildren(h('div', { class: 'game-panel' }, h('p', {}, 'Cargando…')));
  resize();
  const mod = await meta.load();
  game = mod.default();
  if (game.prepare) await game.prepare(ctx);
  freshGame();
  game.init(ctx);
  startCountdown();

  function startCountdown() {
    state = 'countdown';
    count = 3;
    showCount();
  }
  function showCount() {
    if (state !== 'countdown') return;
    if (count === 0) {
      layer.replaceChildren();
      state = 'playing';
      sfx.ok();
      return;
    }
    layer.replaceChildren(h('div', { class: 'countdown', key: String(count) }, String(count)));
    sfx.click();
    count--;
    window.setTimeout(showCount, 600);
  }

  // ---- bucle ----
  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state === 'playing') {
      ctx.time += dt;
      game.update(dt);
    }
    g.save();
    game.render(g);
    g.restore();
  };
  raf = requestAnimationFrame(loop);

  // ---- entrada ----
  const toLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const send = (ev: GameInput) => {
    if (state === 'playing') game.input(ev);
  };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = toLocal(e);
    Object.assign(pointer, p, { down: true, seen: true });
    send({ type: 'down', ...p });
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toLocal(e);
    if (e.pointerType === 'mouse' || pointer.down) Object.assign(pointer, p, { seen: true });
    send({ type: 'move', ...p });
  });
  const up = (e: PointerEvent) => {
    const p = toLocal(e);
    pointer.down = false;
    send({ type: 'up', ...p });
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  const GAME_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ']);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (e.type === 'keydown') {
        if (state === 'playing') pause();
        else if (state === 'paused') resume();
      }
      return;
    }
    if (state !== 'playing') return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (GAME_KEYS.has(e.key)) e.preventDefault();
    if (e.type === 'keydown') {
      if (keys.has(k)) return;
      keys.add(k);
      send({ type: 'key', key: k, down: true });
    } else {
      keys.delete(k);
      send({ type: 'key', key: k, down: false });
    }
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  window.addEventListener('resize', resize);
  const onVis = () => {
    if (document.hidden && state === 'playing') pause();
  };
  document.addEventListener('visibilitychange', onVis);
  pauseBtn.addEventListener('click', () => (state === 'playing' ? pause() : state === 'paused' ? resume() : undefined));

  function pause() {
    state = 'paused';
    keys.clear();
    const resumeBtn = h('button', { class: 'btn primary', onclick: resume }, 'Seguir');
    layer.replaceChildren(
      h('div', { class: 'game-panel', role: 'dialog', 'aria-label': 'Pausa' },
        h('h2', {}, 'Pausa'),
        h('p', { class: 'muted' }, meta.controls),
        resumeBtn,
        h('button', { class: 'btn', onclick: () => ctx.end() }, 'Terminar partida'),
      ),
    );
    resumeBtn.focus();
  }
  function resume() {
    if (state !== 'paused') return;
    last = performance.now();
    startCountdown();
  }

  // ---- final y recompensa ----
  function finish() {
    state = 'over';
    keys.clear();
    game.onEnd?.(ctx.score);
    const st = store.state;
    const prev = st.records[meta.id];
    const reward: Reward = computeReward({
      tier: meta.tier,
      score: ctx.score,
      par: meta.par,
      previousRecord: prev,
      playsToday: playsToday(st, meta.id),
    });
    const lvlBefore = levelFromXp(st.xp);
    store.update((s) => {
      registerPlay(s, meta.id);
      s.coins += reward.coins;
      s.stats.coinsEarned += reward.coins;
      s.xp += reward.xp;
      if (reward.isRecord) s.records[meta.id] = ctx.score;
      s.needs.fun = Math.min(100, s.needs.fun + 8 + reward.normalized * 12);
      s.needs.hunger = Math.max(0, s.needs.hunger - 2);
      s.needs.hygiene = Math.max(0, s.needs.hygiene - 1);
    });
    store.persist();
    const lvlAfter = levelFromXp(store.state.xp);
    sfx.coin();

    const coinsEl = h('span', { class: 'coin-count' }, '0');
    const again = h('button', { class: 'btn primary', onclick: replay }, 'Otra vez');
    const record = store.state.records[meta.id] ?? 0;
    layer.replaceChildren(
      h('div', { class: 'game-panel result', role: 'dialog', 'aria-label': 'Resultado' },
        h('h2', {}, ctx.score > 0 ? '¡Bien jugado!' : '¡Casi!'),
        h('div', { class: 'result-score' }, String(ctx.score)),
        h('p', { class: 'muted' }, reward.isRecord ? '¡Nuevo récord!' : `Récord: ${record}`),
        h('div', { class: 'result-coins' }, h('span', { html: ICON.coin }), '+', coinsEl, h('span', { class: 'muted' }, `  ·  +${reward.xp} XP`)),
        reward.reduced ? h('p', { class: 'small muted' }, 'Recompensa a la mitad: ya llevas más de 5 partidas a este juego hoy.') : null,
        h('div', { class: 'row' }, again, h('button', { class: 'btn', onclick: close }, 'Salir')),
      ),
    );
    again.focus();
    animateCount(coinsEl, reward.coins);
    if (lvlAfter > lvlBefore) window.setTimeout(() => hooks.onLevelUp(lvlBefore, lvlAfter), 900);
  }

  function animateCount(el: HTMLElement, to: number) {
    if (prefersReducedMotion() || to === 0) {
      el.textContent = String(to);
      return;
    }
    const t0 = performance.now();
    const dur = Math.min(1200, 300 + to * 15);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(to * e));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  async function replay() {
    const need = TIERS[meta.tier].energy;
    if (store.state.needs.energy < need) {
      layer.querySelector('.result')?.append(h('p', { class: 'warn' }, `${store.state.petName} está demasiado cansado/a (necesita ${need} de energía).`));
      return;
    }
    store.update((s) => (s.needs.energy -= need));
    game = (await meta.load()).default();
    ctx.skin = getSkin(store.state.equipped.skin);
    if (game.prepare) await game.prepare(ctx);
    freshGame();
    game.init(ctx);
    startCountdown();
  }

  function close() {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVis);
    overlay.remove();
    document.body.classList.remove('in-game');
    hooks.onClose();
  }
}
