import './styles.css';
import { PetCharacter, type Mood, type PetAnimation } from './pet/PetCharacter';
import { store } from './store';
import { addWeight, claimDaily, fatness, isSick, levelFromXp, levelProgress, weightStage, WEIGHT_STAGES, type GameState } from './state';
import { BACKGROUNDS, ITEM_BY_ID, ITEMS } from './catalog';
import { GAMES } from './games/registry';
import { TIERS } from './economy';
import { music, sfx } from './audio';
import { approxPlace, skyMix, sunPosition, type SkyMix } from './sky';
import { unlockAchievements } from './achievements';
import { project, rubberband, SpringValue, VelocityTracker } from './spring';
import { h } from './ui/dom';
import { FOOD_ICON, ICON } from './ui/icons';
import { shake, Sheet, toast } from './ui/sheet';
import { openAchievements, openDaily, openGameRoom, openSettings, openShop, openWardrobe } from './ui/panels';
import { runTutorial } from './ui/tutorial';
import { runGame } from './ui/gameRunner';
import { BALL_SVG, BALLS, patioBack, patioFront, patioGeom, patioScenery, PATIO_UNLOCK, type BallKind } from './ui/patio';

type RoomId = 'kitchen' | 'bath' | 'bedroom' | 'games' | 'shop';
const ROOMS: { id: RoomId; name: string; short: string; icon: string }[] = [
  { id: 'kitchen', name: 'Cocina', short: 'Cocina', icon: ICON.food },
  { id: 'bath', name: 'Baño', short: 'Baño', icon: ICON.bath },
  { id: 'bedroom', name: 'Dormitorio', short: 'Dormir', icon: ICON.energy },
  { id: 'games', name: 'Patio de juegos', short: 'Patio', icon: ICON.games },
  { id: 'shop', name: 'Tienda', short: 'Tienda', icon: ICON.cart },
];

const NEEDS: { key: keyof GameState['needs'] | 'health'; label: string; color: string; icon: string }[] = [
  { key: 'hunger', label: 'Hambre', color: '#7CC35A', icon: ICON.apple },
  { key: 'hygiene', label: 'Higiene', color: '#4FC2AE', icon: ICON.bath },
  { key: 'fun', label: 'Diversión', color: '#F2B630', icon: ICON.smile },
  { key: 'health', label: 'Salud', color: '#E85A4F', icon: ICON.heart },
  { key: 'energy', label: 'Energía', color: '#4FA8E0', icon: ICON.energy },
];

sfx.enabled = store.state.sound;
sfx.setVolumes(store.state.sfxVolume, store.state.musicVolume);
// Al abrir: simula el tiempo que la app ha estado cerrada.
store.tick();

const app = document.getElementById('app')!;
app.innerHTML = '';

// ---------------- Cabecera ----------------
const nameEl = h('div', { class: 'brand' });
const levelEl = h('div', { class: 'level' });
const coinsEl = h('div', { class: 'pill coins', 'aria-label': 'Monedas' });
const gearBtn = h('button', { class: 'icon-btn', 'aria-label': 'Ajustes', html: ICON.gear });
const trophyBtn = h('button', { class: 'icon-btn', 'aria-label': 'Logros', html: ICON.trophy });
const bars = h('div', { class: 'needs' });
const barEls: Record<string, HTMLElement> = {};
const RING = 2 * Math.PI * 19;
for (const n of NEEDS) {
  const bar = h('div', {
    class: 'ring', role: 'meter', 'aria-label': n.label, 'aria-valuemin': '0', 'aria-valuemax': '100', style: `--c:${n.color}`,
    html: `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="ring-track"/><circle cx="22" cy="22" r="19" class="ring-fill" stroke-dasharray="${RING.toFixed(2)}" stroke-dashoffset="0"/></svg><span class="ring-icon">${n.icon}</span>`,
  });
  barEls[n.key] = bar;
  bars.append(h('div', { class: 'need' }, bar, h('span', { class: 'need-label' }, n.label)));
}
const header = h('header', { class: 'hud' },
  h('div', { class: 'hud-row' }, h('div', { class: 'who' }, nameEl, levelEl), coinsEl, trophyBtn, gearBtn),
  bars,
);

// ---------------- Escenario ----------------
const track = h('div', { class: 'room-track' });
const roomEls: Record<RoomId, HTMLElement> = {} as Record<RoomId, HTMLElement>;
for (const r of ROOMS) {
  const el = h('div', { class: `room room-${r.id}` }, windowEl(r.id), h('div', { class: 'room-decor', html: decor(r.id) }));
  roomEls[r.id] = el;
  track.append(el);
}
const night = h('div', { class: 'night', 'aria-hidden': 'true' });
const ambient = h('div', { class: 'ambient', 'aria-hidden': 'true' }, h('i', { class: 'amb golden' }), h('i', { class: 'amb dusk' }), h('i', { class: 'amb dark' }), h('i', { class: 'lamp' }));
const pet = new PetCharacter({ animation: 'idle', equipped: store.state.equipped, label: store.state.petName });
const petWrap = h('div', { class: 'pet-wrap' }, pet.el);
const roomTitle = h('h1', { class: 'room-title', 'aria-live': 'polite' });
const prevBtn = h('button', { class: 'icon-btn nav prev', 'aria-label': 'Habitación anterior', html: ICON.left });
const nextBtn = h('button', { class: 'icon-btn nav next', 'aria-label': 'Habitación siguiente', html: ICON.right });
const stage = h('main', { class: 'stage' }, track, ambient, night, roomTitle, prevBtn, nextBtn, petWrap);
const controls = h('section', { class: 'controls', 'aria-label': 'Acciones' });
let fridgeOpen = false;
let lastFoodSig = '';
const fridgePanel = h('div', { class: 'fridge-panel', role: 'dialog', 'aria-label': 'Nevera' });
const dock = h('nav', { class: 'dock', 'aria-label': 'Habitaciones' });
const dockBtns = ROOMS.map((r, i) => {
  const b = h('button', { class: 'dock-btn', 'aria-label': r.name, onclick: () => goTo(i) }, h('span', { class: 'dock-ico', html: r.icon }), h('span', { class: 'dock-label' }, r.short));
  dock.append(b);
  return b;
});
app.append(header, stage, controls, dock);

// ---------------- Navegación entre habitaciones (swipe con muelle) ----------------
let room = 0;
// la pelota se crea más abajo; aquí solo guardamos cómo seguir el deslizamiento
let ballFollow: ((p: number) => void) | null = null;
const pos = new SpringValue(0, (v) => {
  track.style.transform = `translateX(${(-v * 100).toFixed(3)}%)`;
  ballFollow?.(v);
}, 0.38, 1);

function goTo(i: number, velocity = 0) {
  const target = Math.max(0, Math.min(ROOMS.length - 1, i));
  const changed = target !== room;
  room = target;
  pos.to(target, { velocity, damping: velocity ? 0.85 : 1, response: 0.38 });
  if (changed) {
    sfx.tap();
    if (ROOMS[room].id !== 'bedroom' && store.state.sleeping) setSleeping(false);
    if (ROOMS[room].id !== 'bath' && pet.foamCount) pet.clearFoam();
    renderControls();
    if (ROOMS[room].id === 'games') ball.refresh();
  }
  renderRoomChrome();
}

{
  const vt = new VelocityTracker();
  let start: { x: number; y: number; p: number } | null = null;
  let mode: 'none' | 'swipe' | 'pet' = 'none';
  let petPath = 0;
  let last = { x: 0, y: 0 };
  let strokes = 0;
  let strokeWindow = 0;

  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button')) return;
    sfx.unlock();
    start = { x: e.clientX, y: e.clientY, p: pos.value };
    last = { x: e.clientX, y: e.clientY };
    mode = pet.hitBody(e.clientX, e.clientY) ? 'pet' : 'none';
    petPath = 0;
    vt.reset();
    vt.add(e.clientX, e.clientY);
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!start) return;
    vt.add(e.clientX, e.clientY);
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (mode === 'none' && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      mode = 'swipe';
      pos.stop();
    }
    if (mode === 'swipe') {
      const w = stage.clientWidth;
      let p = start.p - dx / w;
      const maxP = ROOMS.length - 1;
      if (p < 0) p = -rubberband(-p * w, w) / w;
      if (p > maxP) p = maxP + rubberband((p - maxP) * w, w) / w;
      pos.set(p);
    } else if (mode === 'pet') {
      const d = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      if (!pet.hitBody(e.clientX, e.clientY, 20)) return;
      petPath += d;
      if (ROOMS[room].id === 'bath') return; // en el baño se frota con el jabón
      if (petPath > 70) {
        petPath = 0;
        stroke(pet.toLocal(e.clientX, e.clientY).y > 186);
      }
    }
  });
  const end = () => {
    if (!start) return;
    if (mode === 'swipe') {
      const w = stage.clientWidth;
      const v = -vt.velocity().x / w; // habitaciones por segundo
      const projected = pos.value + project(v * w) / w;
      const target = Math.max(room - 1, Math.min(room + 1, Math.round(projected)));
      goTo(target, v);
    } else if (mode === 'pet' && petPath < 12) tapPet();
    start = null;
    mode = 'none';
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  let lastTickle = 0;
  function stroke(belly: boolean) {
    const now = performance.now();
    strokes = now - strokeWindow < 2500 ? strokes + 1 : 1;
    strokeWindow = now;
    store.update((s) => {
      s.needs.fun = Math.min(100, s.needs.fun + 1.5);
      s.stats.petted++;
    });
    if (belly) pet.jiggle(0.7);
    if (store.state.sleeping) return;
    // Frotar rápido la barriga = cosquillas
    if (belly && strokes >= 3) {
      if (now - lastTickle > 1200) {
        lastTickle = now;
        pet.play('tickle');
        sfx.giggle();
        store.update((s) => {
          s.stats.tickles++;
          s.needs.fun = Math.min(100, s.needs.fun + 2);
        });
      }
      return;
    }
    if (strokes > 8) pet.react('love', 1800);
    pet.play('pet');
    sfx.purr();
  }
}

window.addEventListener('keydown', (e) => {
  if (document.body.classList.contains('in-game') || document.querySelector('.sheet-root')) return;
  if ((e.target as Element).closest('input')) return;
  if (e.key === 'Escape' && fridgeOpen) return closeFridge();
  if (e.key === 'ArrowRight') goTo(room + 1);
  if (e.key === 'ArrowLeft') goTo(room - 1);
});
prevBtn.addEventListener('click', () => goTo(room - 1));
nextBtn.addEventListener('click', () => goTo(room + 1));
trophyBtn.addEventListener('click', () => openAchievements());
gearBtn.addEventListener('click', () => openSettings(refresh, { onTutorial: () => runTutorial(tutorialSteps(), finishTutorial), onSky: updateSky }));

function tapPet() {
  if (store.state.sleeping) {
    pet.react('angry', 1200);
    sfx.bad();
    return;
  }
  pet.jiggle(1);
  const hand = store.state.equipped.hand;
  if (hand === 'hand-trompeta') {
    sfx.trumpet();
    pet.play('joy');
    store.update((s) => { s.stats.trumpet++; s.needs.fun = Math.min(100, s.needs.fun + 1); });
    return;
  }
  if (hand === 'hand-libro') {
    sfx.page();
    pet.react('surprised', 500);
    window.setTimeout(() => pet.react('happy', 1600), 500);
    toast(ARTICLES[Math.floor(Math.random() * ARTICLES.length)]);
    store.update((s) => { s.stats.reads++; s.needs.fun = Math.min(100, s.needs.fun + 1); });
    return;
  }
  const opts: [PetAnimation, Mood][] = [['jump', 'veryHappy'], ['joy', 'happy'], ['surprise', 'surprised'], ['jump', 'mischievous']];
  const [a, m] = opts[Math.floor(Math.random() * opts.length)];
  pet.play(a);
  window.setTimeout(() => pet.react(m, 1000), 60);
  sfx.boing();
  store.update((s) => (s.needs.fun = Math.min(100, s.needs.fun + 0.5)));
}

// ---------------- Controles por habitación ----------------
function renderControls() {
  const id = ROOMS[room].id;
  controls.replaceChildren();
  if (id === 'kitchen') controls.append(fridge());
  else if (id === 'bath') controls.append(bathTools());
  else if (id === 'bedroom') controls.append(bedTools());
  else if (id === 'games') controls.append(gameTools());
  else controls.append(shopTools());
  if (id !== 'kitchen') closeFridge();
  else if (fridgeOpen) renderFridgePanel();
  lastFoodSig = foodSig();
}

// ---------------- Nevera ----------------

function foodSig() {
  return Object.entries(store.state.food).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(',');
}

/** Alimentos comprados, en el orden de la tienda (primero lo sano). */
function ownedFoods(): [string, number][] {
  const s = store.state;
  return ITEMS.filter((it) => it.category === 'food' && (s.food[it.id] ?? 0) > 0).map((it) => [it.id, s.food[it.id]]);
}

function foodTile(id: string, n: number, inFridge = false) {
  const it = ITEM_BY_ID[id];
  const card = h('button', { class: 'food', role: 'listitem', 'aria-label': `${it.name}, quedan ${n}. Arrástrala hasta ${store.state.petName}.` },
    h('span', { class: 'food-icon', html: FOOD_ICON[id] ?? '' }),
    h('span', { class: 'food-count' }, `${n}`),
  );
  draggable(card, FOOD_ICON[id] ?? '', {
    near: (x, y) => {
      if (inFridge) fridgePanel.classList.add('dragging');
      const m = pet.mouthPoint();
      pet.setMouthOpen(Math.hypot(x - m.x, y - m.y) < 150);
    },
    drop: (x, y) => {
      const m = pet.mouthPoint();
      pet.setMouthOpen(false);
      return Math.hypot(x - m.x, y - m.y) < 110 || pet.hitBody(x, y) ? m : null;
    },
    end: () => fridgePanel.classList.remove('dragging'),
    done: () => feed(id),
    onTap: () => {
      fridgePanel.classList.remove('dragging');
      shake(card);
      hintOnce('feed', `Arrastra la comida hasta ${store.state.petName}`);
    },
  });
  return card;
}

function fridge() {
  const foods = ownedFoods();
  const total = foods.reduce((a, [, n]) => a + n, 0);
  const strip = h('div', { class: 'fridge', role: 'list', 'aria-label': 'Comida a mano' });
  const door = h('button', { class: 'fridge-door', 'aria-label': `Abrir la nevera (${total} alimentos)`, onclick: () => (fridgeOpen ? closeFridge() : openFridge()) },
    h('span', { html: ICON.fridge }), h('b', {}, `${total}`));
  if (!foods.length) {
    strip.append(h('p', { class: 'muted small fridge-empty' }, 'La nevera está vacía'), h('button', { class: 'food add', 'aria-label': 'Comprar comida', html: ICON.cart, onclick: () => openShop('food', refresh) }));
    return h('div', { class: 'kitchen' }, door, strip);
  }
  for (const [id, n] of foods) strip.append(foodTile(id, n));
  strip.append(h('button', { class: 'food add', 'aria-label': 'Comprar comida', html: ICON.cart, onclick: () => openShop('food', refresh) }));
  return h('div', { class: 'kitchen' }, door, strip);
}

function renderFridgePanel() {
  const foods = ownedFoods();
  const shelves: HTMLElement[] = [];
  for (let i = 0; i < Math.max(2, Math.ceil(foods.length / 4)); i++) {
    shelves.push(h('div', { class: 'shelf', role: 'list' }, ...foods.slice(i * 4, i * 4 + 4).map(([id, n]) => foodTile(id, n, true))));
  }
  fridgePanel.replaceChildren(
    h('div', { class: 'fridge-head' },
      h('div', {}, h('h2', {}, 'Nevera'), h('p', {}, foods.length ? 'Arrastra la comida hasta la boca' : 'Aún no hay nada dentro')),
      h('button', { class: 'fridge-buy', onclick: () => openShop('food', refresh) }, h('span', { html: ICON.cart }), 'Comprar'),
      h('button', { class: 'sheet-close', 'aria-label': 'Cerrar nevera', html: ICON.close, onclick: () => closeFridge() }),
    ),
    h('div', { class: 'fridge-inside' }, ...shelves),
  );
}

function openFridge() {
  if (ROOMS[room].id !== 'kitchen') return;
  fridgeOpen = true;
  renderFridgePanel();
  if (!fridgePanel.isConnected) app.append(fridgePanel);
  fridgePanel.style.bottom = `${dock.offsetHeight}px`;
  requestAnimationFrame(() => fridgePanel.classList.add('open'));
  sfx.tap();
}

function closeFridge() {
  if (!fridgeOpen) return;
  fridgeOpen = false;
  fridgePanel.classList.remove('open', 'dragging');
}

function feed(id: string) {
  const it = ITEM_BY_ID[id];
  const s = store.state;
  const e = it.effect ?? {};
  if (e.hunger && !e.health && s.needs.hunger >= 97) {
    pet.react('angry', 1000);
    toast(`${s.petName} no tiene hambre`, 'warn');
    return;
  }
  store.update((st) => {
    st.stats.fed++;
    st.food[id] = (st.food[id] ?? 1) - 1;
    if (st.food[id] <= 0) delete st.food[id];
    if (e.hunger) st.needs.hunger = Math.min(100, st.needs.hunger + e.hunger);
    if (e.fun) st.needs.fun = Math.min(100, st.needs.fun + e.fun);
    if (e.health) st.health = Math.min(100, st.health + e.health);
    if (e.weight) addWeight(st, e.weight);
    st.xp += 1;
  });
  const before = weightStage(s.weight - (e.weight ?? 0));
  const after = weightStage(store.state.weight);
  if (after !== before) {
    const name = store.state.petName;
    window.setTimeout(() => toast(after > before ? `${name} está ${WEIGHT_STAGES[after].name.toLowerCase()}… ¡menos comida basura!` : `¡${name} vuelve a estar ${WEIGHT_STAGES[after].name.toLowerCase()}!`, after > before ? 'warn' : 'ok'), 1500);
  }
  store.persist();
  pet.play('eat');
  sfx.eat();
  if (e.health && e.health >= 50) toast('¡Medicina tomada!', 'ok');
  renderControls();
}

function bathTools() {
  const name = store.state.petName;
  // Jabón: como la comida, se arrastra y se frota tú mismo sobre la mascota.
  const soap = h('button', { class: 'tool', 'aria-label': `Jabón: arrástralo y frota a ${name}` }, h('span', { html: ICON.soap }), 'Jabón');
  let foamed = 0;
  let last = { x: 0, y: 0 };
  draggable(soap, ICON.soap, {
    near: (x, y) => {
      if (!pet.hitBody(x, y)) return;
      if (Math.hypot(x - last.x, y - last.y) < 9) return; // hay que frotar, no dejarlo quieto
      last = { x, y };
      const p = pet.toLocal(x, y);
      pet.addFoam(p.x, p.y);
      foamed++;
      if (foamed % 4 === 0) {
        store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + 1)));
        sfx.pop();
      }
      if (foamed % 25 === 0) pet.react('happy', 900);
    },
    drop: () => null,
    onTap: () => {
      shake(soap);
      hintOnce('soap', `Arrastra el jabón y frota a ${name}`);
    },
    onKey: () => {
      for (let i = 0; i < 8; i++) pet.addFoam(80 + Math.random() * 140, 90 + Math.random() * 130);
      store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + 4)));
    },
  });
  // Ducha de mano: el agua cae solo donde la pongas y aclara la espuma.
  const shower = h('button', { class: 'tool', 'aria-label': `Ducha: arrástrala por encima de ${name} para aclararle` }, h('span', { html: ICON.shower }), 'Ducha');
  let rinsed = 0;
  let wet = 0;
  let lastSplash = 0;
  draggable(shower, ICON.showerHand, {
    ghostClass: 'showerhead',
    ghostExtra: () => h('div', { class: 'shower-water', html: SHOWER_WATER }),
    start: () => { rinsed = 0; wet = 0; },
    near: (x, y) => {
      const p = pet.toLocal(x, y + 30);
      if (p.x < 10 || p.x > 300 || p.y > 250) return;
      const n = pet.rinseAt(p.x, p.y);
      rinsed += n;
      wet++;
      const now = performance.now();
      if (now - lastSplash > 260) { sfx.splash(); lastSplash = now; }
      if (n) store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + n * 0.6)));
      else if (wet % 12 === 0) store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + 1)));
    },
    drop: () => null,
    end: () => finishRinse(rinsed),
    onTap: () => {
      shake(shower);
      hintOnce('shower', `Arrastra la ducha por encima de ${name}`);
    },
    onKey: () => {
      const n = pet.foamCount;
      pet.clearFoam();
      store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + Math.min(18, 4 + n * 0.5))));
      finishRinse(n);
    },
  });
  return h('div', { class: 'tool-row' }, soap, shower);
}

// Chorros que salen de los agujeros de la alcachofa y se abren un poco al caer.
const SHOWER_WATER = `<svg viewBox="0 0 64 230" preserveAspectRatio="none">${[0, 1, 2, 3, 4, 5, 6]
  .map((i) => {
    const x0 = 14 + i * 6;
    const x1 = 3 + i * 9.7;
    return `<path d="M${x0} 0 L${x1} 230" style="animation-delay:${(-i * 0.07).toFixed(2)}s"/>`;
  })
  .join('')}</svg>`;

function finishRinse(rinsed: number) {
  if (rinsed > 0 && pet.foamCount === 0) {
    store.update((s) => s.stats.baths++);
    window.setTimeout(() => {
      pet.play('joy');
      sfx.ok();
    }, 250);
  }
  store.persist();
}

function bedTools() {
  const s = store.state;
  const lamp = h('button', { class: `tool ${s.sleeping ? 'on' : ''}`, 'aria-pressed': String(s.sleeping), onclick: () => setSleeping(!store.state.sleeping) },
    h('span', { html: ICON.lamp }), s.sleeping ? 'Encender luz' : 'Apagar luz');
  return h('div', { class: 'tool-row' }, lamp, h('p', { class: 'muted small' }, s.sleeping ? 'Durmiendo… la energía sube.' : 'Apaga la luz para que duerma.'));
}

function setSleeping(v: boolean) {
  store.update((s) => {
    s.sleeping = v;
    if (v) s.stats.sleeps++;
  });
  store.persist();
  sfx.click();
  renderControls();
  refresh();
}

function gameTools() {
  const lv = levelFromXp(store.state.xp);
  const balls = h('div', { class: 'ball-picker', role: 'radiogroup', 'aria-label': 'Pelota' },
    ...BALLS.map((b) => {
      const locked = b.level > lv;
      const on = ball.kind() === b.id;
      return h('button', {
        class: `ball-pick${on ? ' on' : ''}${locked ? ' locked' : ''}`,
        role: 'radio', 'aria-checked': String(on),
        'aria-label': locked ? `${b.name} (nivel ${b.level})` : b.name,
        html: locked ? `${BALL_SVG[b.id]}<b>${b.level}</b>` : BALL_SVG[b.id],
        onclick: () => {
          if (locked) return toast(`${b.name}: se desbloquea en el nivel ${b.level}`, 'warn');
          ball.setKind(b.id);
          sfx.pop();
          renderControls();
        },
      });
    }),
  );
  const shots: HTMLElement[] = [];
  if (ball.hoopOn()) shots.push(h('button', { class: 'chip', onclick: () => ball.shoot('basket') }, 'Tirar a canasta'));
  if (ball.goalOn()) shots.push(h('button', { class: 'chip', onclick: () => ball.shoot('goal') }, 'Chutar a puerta'));
  if (!shots.length) shots.push(h('button', { class: 'chip', onclick: () => ball.kick() }, 'Lanzar pelota'));
  return h('div', { class: 'tool-row games-tools' },
    h('button', { class: 'btn primary big', onclick: () => openGameRoom(play) }, h('span', { html: ICON.games }), 'Minijuegos'),
    balls,
    ...shots,
  );
}

function tryPlay(g: (typeof GAMES)[number]) {
  const t = TIERS[g.tier];
  if (levelFromXp(store.state.xp) < t.unlock) return toast(`Se desbloquea en el nivel ${t.unlock}`, 'warn');
  if (store.state.needs.energy < t.energy) return toast(`Necesita ${t.energy} de energía`, 'warn');
  play(g);
}

function play(g: (typeof GAMES)[number]) {
  store.update((s) => (s.needs.energy = Math.max(0, s.needs.energy - TIERS[g.tier].energy)));
  music.stop();
  void runGame(g, {
    onLevelUp: levelUp,
    onClose: () => {
      refresh();
      renderControls();
      syncMusic();
    },
  });
}

function shopTools() {
  return h('div', { class: 'tool-row' },
    h('button', { class: 'btn primary big', onclick: () => openShop('skin', refresh) }, h('span', { html: ICON.cart }), 'Tienda'),
    h('button', { class: 'btn big', onclick: () => openWardrobe(refresh) }, h('span', { html: ICON.shirt }), 'Armario'),
  );
}

// ---------------- Arrastrar (comida, jabón y ducha) ----------------
function draggable(btn: HTMLElement, iconHtml: string, o: {
  near: (x: number, y: number) => void;
  drop: (x: number, y: number) => { x: number; y: number } | null;
  done?: () => void;
  onTap?: () => void;
  onKey?: () => void;
  start?: () => void;
  end?: () => void;
  ghostClass?: string;
  ghostExtra?: () => HTMLElement;
}) {
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      o.onKey ? o.onKey() : o.done?.();
    }
  });
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.unlock();
    const r = btn.getBoundingClientRect();
    const grab = { x: e.clientX - r.left, y: e.clientY - r.top };
    const ghost = h('div', { class: `drag-ghost ${o.ghostClass ?? ''}`, html: iconHtml, style: `width:${r.width}px;height:${r.height}px` });
    let extra: HTMLElement | null = null;
    document.body.appendChild(ghost);
    o.start?.();
    const vt = new VelocityTracker();
    let cx = r.left, cy = r.top, k = 1;
    let moved = 0;
    // translate y scale en la misma transformación: con la propiedad `scale`
    // aparte, el encogimiento también encogía el desplazamiento y la comida
    // salía volando hacia la esquina de arriba (donde está la barra de hambre).
    const place = () => (ghost.style.transform = `translate(${cx}px, ${cy}px) scale(${k})`);
    place();
    btn.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      moved += Math.abs(ev.movementX) + Math.abs(ev.movementY);
      if (!extra && moved >= 8 && o.ghostExtra) ghost.append((extra = o.ghostExtra()));
      cx = ev.clientX - grab.x;
      cy = ev.clientY - grab.y;
      vt.add(ev.clientX, ev.clientY);
      place();
      o.near(ev.clientX, ev.clientY);
    };
    const up = (ev: PointerEvent) => {
      btn.removeEventListener('pointermove', move);
      btn.removeEventListener('pointerup', up);
      btn.removeEventListener('pointercancel', up);
      const tapped = moved < 8;
      const target = tapped ? null : o.drop(ev.clientX, ev.clientY);
      extra?.remove();
      if (tapped) o.onTap?.();
      else o.end?.();
      if (!target && !tapped) pet.setMouthOpen(false);
      const v = vt.velocity();
      const to = target ? { x: target.x - r.width / 2, y: target.y - r.height / 2 } : { x: r.left, y: r.top };
      const sx = new SpringValue(cx, (val) => { cx = val; place(); }, 0.3, 1);
      const sy = new SpringValue(cy, (val) => { cy = val; place(); }, 0.3, 1);
      const sc = new SpringValue(1, (val) => { k = val; place(); }, 0.3, 1);
      let left = 2;
      const fin = () => {
        if (--left > 0) return;
        ghost.remove();
      };
      sx.to(to.x, { velocity: v.x, damping: target ? 1 : 0.8, onRest: fin });
      sy.to(to.y, { velocity: v.y, damping: target ? 1 : 0.8, onRest: fin });
      if (target) {
        // se la come en la boca: encoge y desaparece allí mismo
        sc.to(0.25);
        ghost.style.transition = 'opacity .22s ease-in .12s';
        ghost.style.opacity = '0';
        window.setTimeout(() => o.done?.(), 260);
      }
    };
    btn.addEventListener('pointermove', move);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
  });
}

// ---------------- Estado → interfaz ----------------
let lastLevel = levelFromXp(store.state.xp);

function computeMood(s: GameState): Mood {
  if (s.sleeping) return 'sleeping';
  if (isSick(s)) return 'sick';
  const n = s.needs;
  if (n.hunger < 25) return 'hungry';
  if (n.energy < 20) return 'tired';
  if (n.fun < 25 || n.hygiene < 20) return 'sad';
  if (n.hunger > 70 && n.energy > 70 && n.fun > 70 && n.hygiene > 70 && s.health > 70) return 'happy';
  return 'normal';
}

function refresh() {
  const s = store.state;
  nameEl.textContent = s.petName;
  pet.el.setAttribute('aria-label', s.petName);
  const lp = levelProgress(s.xp);
  levelEl.innerHTML = `<span class="lv">Nivel ${lp.level}</span><span class="xp"><span style="width:${(lp.ratio * 100).toFixed(1)}%"></span></span>`;
  levelEl.setAttribute('aria-label', `Nivel ${lp.level}, ${lp.into} de ${lp.needed} XP`);
  coinsEl.innerHTML = `${ICON.coin}<span>${s.coins}</span>`;
  for (const n of NEEDS) {
    const v = n.key === 'health' ? s.health : s.needs[n.key];
    const bar = barEls[n.key];
    (bar.querySelector('.ring-fill') as SVGCircleElement).style.strokeDashoffset = (RING * (1 - Math.max(0, Math.min(100, v)) / 100)).toFixed(2);
    bar.setAttribute('aria-valuenow', String(Math.round(v)));
    bar.classList.toggle('low', v < 25);
  }
  pet.setEquipped({ skin: s.equipped.skin, head: s.equipped.head, face: s.equipped.face, neck: s.equipped.neck, hand: s.equipped.hand });
  pet.mood = computeMood(s);
  pet.animation = s.sleeping ? 'sleep' : computeMood(s) === 'sad' || computeMood(s) === 'sick' ? 'sad' : 'idle';
  pet.setDirt((60 - s.needs.hygiene) / 60);
  pet.setFat(fatness(s.weight));
  if (foodSig() !== lastFoodSig) renderControls();
  stage.classList.toggle('is-night', s.sleeping);
  syncMusic();
  const bgImg = s.equipped.bg ? BACKGROUNDS[s.equipped.bg] : '';
  for (const el of Object.values(roomEls)) el.style.setProperty('--custom-bg', bgImg || 'none');
  stage.classList.toggle('custom-bg', !!bgImg);
  const lvl = levelFromXp(s.xp);
  if (lvl > lastLevel) levelUp(lastLevel, lvl);
  lastLevel = lvl;
}

function renderRoomChrome() {
  roomTitle.textContent = ROOMS[room].name;
  dockBtns.forEach((b, i) => {
    b.classList.toggle('on', i === room);
    b.setAttribute('aria-current', i === room ? 'page' : 'false');
  });
  prevBtn.disabled = room === 0;
  nextBtn.disabled = room === ROOMS.length - 1;
  stage.classList.toggle('at-patio', ROOMS[room].id === 'games');
}

function levelUp(from: number, to: number) {
  if (to <= lastLevel && from !== lastLevel) return;
  lastLevel = to;
  ball.refresh();
  if (ROOMS[room].id === 'games') renderControls();
  sfx.levelUp();
  pet.play('joy');
  const newGames = GAMES.filter((g) => TIERS[g.tier].unlock > from && TIERS[g.tier].unlock <= to);
  const sheet = new Sheet(`¡Nivel ${to}!`);
  sheet.body.append(
    h('div', { class: 'levelup-badge' }, String(to)),
    newGames.length
      ? h('div', {}, h('p', {}, `Nuevos minijuegos (${TIERS[newGames[0].tier].label}):`), h('ul', { class: 'unlock-list' }, ...newGames.map((g) => h('li', {}, g.name))))
      : h('p', { class: 'muted' }, 'Sigue jugando para desbloquear más cosas.'),
    h('div', { class: 'sheet-actions' }, h('button', { class: 'btn primary', onclick: () => sheet.close() }, '¡Genial!')),
  );
  sheet.open();
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function decor(id: RoomId): string {
  const o = 'stroke="#291D19" stroke-width="3" stroke-linejoin="round"';
  switch (id) {
    case 'kitchen':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><rect x="300" y="110" width="80" height="150" rx="10" fill="#fff" ${o}/><path d="M300 170 h80" ${o}/><path d="M312 130 v24 M312 184 v30" ${o}/></svg>`;
    case 'bath':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><path d="M10 210 h120 v20 a30 30 0 0 1 -30 30 h-60 a30 30 0 0 1 -30 -30z" fill="#fff" ${o}/><circle cx="350" cy="90" r="26" fill="#CFEAF7" ${o}/><path d="M330 180 q20 -20 40 0" fill="none" ${o}/></svg>`;
    case 'bedroom':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><path d="M270 200 h120 v60 h-120z" fill="#B9A7F0" ${o}/><rect x="280" y="180" width="40" height="24" rx="10" fill="#fff" ${o}/></svg>`;
    case 'games':
      return patioScenery();
    case 'shop':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><path d="M0 0 h400 v40 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0z" fill="#F27FA7" ${o}/><rect x="290" y="120" width="96" height="10" fill="#C98650" ${o}/><rect x="300" y="96" width="22" height="24" rx="4" fill="#FFD95A" ${o}/><rect x="330" y="90" width="22" height="30" rx="4" fill="#6EC1F0" ${o}/></svg>`;
  }
}

// ---------------- Cielo real ----------------
function windowEl(id: RoomId) {
  return h('div', { class: `window win-${id}`, 'aria-hidden': 'true' },
    h('div', { class: 'sky' },
      h('i', { class: 'sky-l day' }), h('i', { class: 'sky-l golden' }), h('i', { class: 'sky-l dusk' }), h('i', { class: 'sky-l night' }),
      h('i', { class: 'stars' }), h('i', { class: 'cloud' }), h('i', { class: 'sun' }), h('i', { class: 'moon' }),
    ),
  );
}

/** Hora para el cielo. Con ?hora=21:30 se puede probar cualquier momento. */
function skyNow() {
  const q = new URLSearchParams(location.search).get('hora');
  const m = q?.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return new Date();
  const d = new Date();
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return d;
}

let sky: SkyMix | null = null;
function updateSky() {
  const now = skyNow();
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return undefined; } })();
  const place = store.state.place ?? approxPlace(tz, now.getTimezoneOffset());
  sky = skyMix(sunPosition(now, place));
  const st = stage.style;
  st.setProperty('--w-day', sky.day.toFixed(3));
  st.setProperty('--w-golden', sky.golden.toFixed(3));
  st.setProperty('--w-dusk', sky.dusk.toFixed(3));
  st.setProperty('--w-night', sky.night.toFixed(3));
  st.setProperty('--sun-x', `${(sky.sun.x * 100).toFixed(1)}%`);
  st.setProperty('--sun-y', `${(sky.sun.y * 100).toFixed(1)}%`);
  st.setProperty('--sun-o', sky.sun.visible ? '1' : '0');
  st.setProperty('--moon-x', `${(sky.moon.x * 100).toFixed(1)}%`);
  st.setProperty('--moon-y', `${(sky.moon.y * 100).toFixed(1)}%`);
  st.setProperty('--moon-o', sky.moon.visible ? String(Math.max(sky.night, sky.dusk)) : '0');
  syncMusic();
}

// ---------------- Música ----------------
let audioUnlocked = false;
function syncMusic() {
  const s = store.state;
  sfx.setVolumes(s.sfxVolume, s.musicVolume);
  music.setMode(s.sleeping || (sky?.night ?? 0) > 0.5 ? 'night' : 'day');
  const want = audioUnlocked && s.musicVolume > 0 && !document.hidden && !document.body.classList.contains('in-game');
  if (want && !music.isPlaying) music.start();
  else if (!want && music.isPlaying) music.stop();
}
window.addEventListener('pointerdown', () => {
  if (audioUnlocked) return;
  audioUnlocked = true;
  sfx.unlock();
  syncMusic();
}, { capture: true });

// ---------------- Pelota (sala de juegos) ----------------
// Vive en su propia capa por encima de la mascota (antes quedaba detrás y no se
// podía volver a coger). La mascota es un óvalo sólido: la pelota rebota en ella
// en vez de quedarse metida dentro.
const ball = (() => {
  const R = 24;
  const GAMES_IDX = ROOMS.findIndex((r) => r.id === 'games');
  const el = h('button', { class: 'ball', 'aria-label': 'Pelota: arrástrala y lánzala, o tócala para chutarla hacia tu mascota' });
  const shadow = h('div', { class: 'ball-shadow', 'aria-hidden': 'true' });
  const back = h('div', { class: 'patio-back', 'aria-hidden': 'true' });
  const front = h('div', { class: 'patio-front', 'aria-hidden': 'true' });
  const lockHoop = h('button', { class: 'patio-lock', onclick: () => toast(`La canasta se desbloquea en el nivel ${PATIO_UNLOCK.hoop}`, 'warn') });
  const lockGoal = h('button', { class: 'patio-lock', onclick: () => toast(`La portería se desbloquea en el nivel ${PATIO_UNLOCK.goal}`, 'warn') });
  const layer = h('div', { class: 'ball-layer' }, back, shadow, el, front, lockHoop, lockGoal);
  stage.append(layer);

  let kind: BallKind = (localStorage.getItem('scuffy.ball') as BallKind) || 'ball';
  let x = 0, y = 0, vx = 0, vy = 0, angle = 0;
  let placed = false;
  let raf = 0;
  let last = 0;
  let dragging = false;
  let hitCooldown = 0;
  let juggles = 0;
  let rest = 0;
  let geomKey = '';
  let G = patioGeom(1, 1, 1, R);
  let hoopOn = false, goalOn = false;
  // marcador de la tanda: se reinicia al fallar
  let thrown = false, scoredThisThrow = false, streak = 0;
  let inGoal = false, goalTimer = 0;
  let pendingShot: 'basket' | 'goal' | null = null;
  let shotTries = 0;
  let prevY = 0;
  const W = () => stage.clientWidth;
  const floor = () => stage.clientHeight * 0.9;
  const inGames = () => room === GAMES_IDX;
  const lvl = () => levelFromXp(store.state.xp);

  /** La capa sigue a la sala de juegos al deslizar entre habitaciones. */
  const follow = (p: number) => {
    layer.style.transform = `translateX(${((GAMES_IDX - p) * 100).toFixed(3)}%)`;
    layer.style.visibility = Math.abs(GAMES_IDX - p) < 1 ? 'visible' : 'hidden';
  };

  const setKind = (k: BallKind) => {
    kind = k;
    localStorage.setItem('scuffy.ball', k);
    el.innerHTML = BALL_SVG[k];
    el.dataset.kind = k;
  };
  if (!BALLS.some((b) => b.id === kind && b.level <= lvl())) kind = 'ball';
  setKind(kind);

  /** Redibuja canasta y portería si cambia el tamaño o el nivel. */
  const layout = () => {
    const w = W(), hh = stage.clientHeight;
    if (!w || !hh) return;
    hoopOn = lvl() >= PATIO_UNLOCK.hoop;
    goalOn = lvl() >= PATIO_UNLOCK.goal;
    const key = `${w}x${hh}:${hoopOn}:${goalOn}`;
    if (key === geomKey) return;
    geomKey = key;
    G = patioGeom(w, hh, floor(), R);
    back.innerHTML = patioBack(G, hoopOn, goalOn);
    front.innerHTML = patioFront(G, hoopOn, goalOn);
    lockHoop.hidden = hoopOn;
    lockGoal.hidden = goalOn;
    lockHoop.innerHTML = `${ICON.lock}<span>Nv ${PATIO_UNLOCK.hoop}</span>`;
    lockHoop.setAttribute('aria-label', `Canasta: se desbloquea en el nivel ${PATIO_UNLOCK.hoop}`);
    lockGoal.innerHTML = `${ICON.lock}<span>Nv ${PATIO_UNLOCK.goal}</span>`;
    lockGoal.setAttribute('aria-label', `Portería: se desbloquea en el nivel ${PATIO_UNLOCK.goal}`);
    lockHoop.style.transform = `translate(${(G.hoop.x1 + G.hoop.x2) / 2 - 26}px, ${G.hoop.rimY - 38}px)`;
    lockGoal.style.transform = `translate(${G.goal.x + 22}px, ${G.goal.bar + 22}px)`;
  };

  const draw = () => {
    el.style.transform = `translate(${(x - R).toFixed(1)}px, ${(y - R).toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`;
    const hgt = Math.max(0, floor() - y);
    const k = Math.max(0.35, 1 - hgt / 380);
    shadow.style.transform = `translate(${(x - R).toFixed(1)}px, ${(floor() + R * 0.62).toFixed(1)}px) scale(${k.toFixed(2)})`;
    shadow.style.opacity = String(Math.max(0.15, k));
  };

  const place = () => {
    layout();
    if (placed || !W()) return;
    placed = true;
    x = spot();
    y = floor();
    draw();
    watchBall();
  };

  /** Óvalo de la mascota en coordenadas del escenario. */
  const petOval = () => {
    const sr = stage.getBoundingClientRect();
    const c = pet.toScreen(150, 152);
    const e = pet.toScreen(282, 250);
    return { cx: c.x - sr.left, cy: c.y - sr.top, ax: Math.max(20, e.x - c.x) * 0.98, ay: Math.max(20, e.y - c.y) };
  };

  /** Los ojos siguen a la pelota (también quieta, mientras estés en el patio). */
  const watchBall = () => {
    if (!inGames() || store.state.sleeping) return;
    const sr = stage.getBoundingClientRect();
    pet.lookAt(sr.left + x, sr.top + y);
  };

  /** Rebote contra un punto (extremo del aro, esquina del larguero…). */
  const bouncePoint = (px: number, py: number, pr: number, e = 0.6) => {
    const dx = x - px, dy = y - py;
    const d = Math.hypot(dx, dy);
    const min = R + pr;
    if (d >= min || d === 0) return false;
    const nx = dx / d, ny = dy / d;
    x = px + nx * min;
    y = py + ny * min;
    const vn = vx * nx + vy * ny;
    if (vn < 0) {
      vx -= (1 + e) * vn * nx;
      vy -= (1 + e) * vn * ny;
      if (Math.abs(vn) > 160) sfx.bounce(Math.min(0.6, Math.abs(vn) / 1600));
    }
    return true;
  };

  const pop = (text: string, px: number, py: number, big = false) => {
    const p = h('div', { class: `patio-pop${big ? ' big' : ''}`, style: `left:${px}px;top:${py}px` }, text);
    layer.append(p);
    for (let i = 0; i < 14; i++) {
      const c = h('i', { class: 'confetti', style: `left:${px}px;top:${py + 10}px;--dx:${(Math.random() - 0.5) * 180}px;--dy:${-40 - Math.random() * 110}px;--r:${Math.random() * 720 - 360}deg;background:${['#FFD95A', '#E85A4F', '#6EC1F0', '#7DBB6A', '#F27FA7'][i % 5]};animation-delay:${Math.random() * 60}ms` });
      layer.append(c);
      window.setTimeout(() => c.remove(), 1100);
    }
    window.setTimeout(() => p.remove(), 1300);
  };

  const score = (what: 'basket' | 'goal') => {
    scoredThisThrow = true;
    streak++;
    const isBasket = what === 'basket';
    if (isBasket) {
      const net = front.querySelector('.hoop-net');
      net?.classList.remove('swish');
      void (net as HTMLElement | null)?.getBoundingClientRect();
      net?.classList.add('swish');
    } else {
      front.classList.remove('goal-hit');
      void front.offsetWidth;
      front.classList.add('goal-hit');
    }
    const label = isBasket ? '¡Canasta!' : '¡Gol!';
    pop(streak > 1 ? `${label} ×${streak}` : label, isBasket ? (G.hoop.x1 + G.hoop.x2) / 2 : G.goal.x + 50, isBasket ? G.hoop.rimY - 30 : G.goal.bar - 20, streak > 2);
    sfx.coin();
    if (streak > 2) sfx.trumpet();
    pet.play('joy');
    store.update((s) => {
      if (isBasket) s.stats.baskets++;
      else s.stats.goals++;
      s.needs.fun = Math.min(100, s.needs.fun + 3);
      addWeight(s, -0.2);
    });
    checkAchievements();
  };

  const collidePet = () => {
    if (!inGames()) return;
    const o = petOval();
    const A = o.ax + R * 0.8, B = o.ay + R * 0.8;
    const dx = x - o.cx, dy = y - o.cy;
    const d = (dx * dx) / (A * A) + (dy * dy) / (B * B);
    if (d >= 1) return;
    // empujar fuera del óvalo
    const k = 1 / Math.sqrt(Math.max(d, 1e-4));
    x = o.cx + dx * k;
    y = Math.min(floor(), o.cy + dy * k);
    let nx = dx / (A * A), ny = dy / (B * B);
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl; ny /= nl;
    const vn = vx * nx + vy * ny;
    const speed = Math.hypot(vx, vy);
    if (vn < 0) {
      vx -= 1.75 * vn * nx;
      vy -= 1.75 * vn * ny;
    }
    // si llega con fuerza, Scuffy la devuelve con la cabeza o la barriga
    if (speed > 260 && hitCooldown <= 0) {
      hitCooldown = 0.5;
      // devuelve la pelota con un toque, pero no la malabarea para siempre
      if (juggles < 2) vy = Math.min(vy, -420 - Math.random() * 200);
      juggles++;
      vx += nx * 160;
      if (store.state.sleeping) pet.react('angry', 1000);
      else {
        pet.play(Math.random() < 0.5 ? 'joy' : 'surprise');
        store.update((s) => {
          s.stats.ball++;
          s.needs.fun = Math.min(100, s.needs.fun + 2);
          addWeight(s, -0.3);
        });
      }
      sfx.boing();
    } else if (ny < -0.6 && Math.abs(vy) < 80) {
      // apoyada encima: que ruede hacia un lado en vez de quedarse quieta
      vx += (nx >= 0 ? 1 : -1) * 120;
    }
  };

  const collideHoop = () => {
    if (!hoopOn) return;
    const k = G.hoop;
    // tablero (cara derecha)
    if (y > k.boardTop - R * 0.5 && y < k.boardBot + R * 0.5 && x - R < k.board + 3) {
      x = k.board + 3 + R;
      if (vx < 0) { vx = -vx * 0.6; if (vx > 120) sfx.bounce(0.4); }
    }
    bouncePoint(k.board + 1, k.boardTop, 3, 0.5);
    // extremos del aro
    bouncePoint(k.x1, k.rimY, 3, 0.45);
    bouncePoint(k.x2, k.rimY, 3, 0.45);
    // ¿ha cruzado el aro de arriba abajo entre los dos extremos?
    if (vy > 0 && prevY < k.rimY && y >= k.rimY && x > k.x1 + 4 && x < k.x2 - 4) {
      vx *= 0.5;
      vy *= 0.7;
      score('basket');
    }
  };

  const collideGoal = () => {
    if (!goalOn) return;
    const q = G.goal;
    // larguero: se puede botar encima
    if (x > q.x - 4 && prevY + R <= q.bar + 1 && y + R > q.bar && vy > 0) {
      y = q.bar - R;
      vy = -vy * 0.55;
      vx *= 0.9;
      if (Math.abs(vy) > 120) sfx.bounce(0.4);
    }
    bouncePoint(q.x, q.bar, 5, 0.5);
    const below = y - R * 0.4 > q.bar;
    // poste delantero desde fuera (por debajo del larguero el poste solo bloquea por arriba)
    const wasInside = inGoal;
    inGoal = x - R * 0.6 > q.x && below;
    if (!wasInside && inGoal && vx > 0) {
      score('goal');
      goalTimer = 1.2;
    }
    if (inGoal) {
      // la red frena la pelota
      if (x + R > W() - 2) { x = W() - 2 - R; vx = -Math.abs(vx) * 0.12; }
      vx *= 0.985;
      // techo de la portería: el larguero desde dentro
      if (y - R < q.bar + 4) { y = q.bar + 4 + R; vy = Math.abs(vy) * 0.3; }
    }
  };

  const step = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    layout();
    const w = W();
    const fl = floor();
    hitCooldown -= dt;
    prevY = y;
    if (!dragging) {
      vy += 2100 * dt;
      x += vx * dt;
      y += vy * dt;
      if (y >= fl) {
        y = fl;
        juggles = 0;
        if (pendingShot && vy > 0) {
          const t = pendingShot;
          pendingShot = null;
          vy = 0;
          vx = 0;
          window.setTimeout(() => shoot(t, shotTries), 140);
        }
        if (thrown && !scoredThisThrow && vy > 140) streak = 0;
        thrown = false;
        if (vy > 140) sfx.bounce(Math.min(1, vy / 1400));
        vy = vy > 90 ? -vy * 0.6 : 0;
        vx *= 0.88;
      }
      if (y < R) { y = R; vy = Math.abs(vy) * 0.5; }
      if (x < R) { x = R; vx = Math.abs(vx) * 0.72; if (Math.abs(vx) > 120) sfx.bounce(0.3); }
      if (x > w - R) { x = w - R; vx = -Math.abs(vx) * 0.72; if (Math.abs(vx) > 120) sfx.bounce(0.3); }
      if (inGames()) {
        collideHoop();
        collideGoal();
      }
      collidePet();
      if (y >= fl && vy === 0) {
        vx *= Math.pow(0.35, dt); // rozamiento al rodar
        if (Math.abs(vx) < 6) vx = 0;
      }
      // tras un gol, Scuffy (o el viento) la devuelve al campo
      if (inGoal && goalTimer > 0) {
        goalTimer -= dt;
        if (goalTimer <= 0 && y >= fl - 1) {
          vx = -380 - Math.random() * 80;
          vy = -520;
        }
      }
      angle += (vx * dt * 180) / (Math.PI * R);
    }
    watchBall();
    draw();
    const moving = dragging || vx !== 0 || vy !== 0 || y < fl || goalTimer > 0;
    rest = moving ? 0 : rest + dt;
    if (moving || rest < 0.1) raf = requestAnimationFrame(step);
    else raf = 0;
  };
  const run = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(step);
    }
  };

  const vt = new VelocityTracker();
  let grab = { x: 0, y: 0 };
  let moved = 0;
  let pid = -1;
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragging) return;
    place();
    sfx.unlock();
    dragging = true;
    pid = e.pointerId;
    moved = 0;
    vx = vy = 0;
    goalTimer = 0;
    pendingShot = null;
    const sr = stage.getBoundingClientRect();
    grab = { x: e.clientX - sr.left - x, y: e.clientY - sr.top - y };
    vt.reset();
    vt.add(e.clientX, e.clientY);
    try { el.setPointerCapture(e.pointerId); } catch { /* sin captura: seguimos igual */ }
    el.classList.add('held');
    run();
  });
  el.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    e.stopPropagation();
    const sr = stage.getBoundingClientRect();
    const nx = Math.max(R, Math.min(W() - R, e.clientX - sr.left - grab.x));
    const ny = Math.max(R, Math.min(floor(), e.clientY - sr.top - grab.y));
    moved += Math.hypot(nx - x, ny - y);
    angle += (nx - x) * 1.2;
    x = nx;
    y = ny;
    vt.add(e.clientX, e.clientY);
  });
  const release = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pid) return;
    e.stopPropagation();
    dragging = false;
    pid = -1;
    el.classList.remove('held');
    if (moved < 6) kick();
    else {
      const v = vt.velocity();
      vx = Math.max(-2600, Math.min(2600, v.x * 1.1));
      vy = Math.max(-2600, Math.min(2600, v.y * 1.1));
      thrown = true;
      scoredThisThrow = false;
    }
    run();
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('lostpointercapture', (e) => release(e));
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      kick();
    }
  });
  window.addEventListener('resize', () => {
    layout();
    x = Math.max(R, Math.min(W() - R, x));
    y = Math.min(floor(), y);
    draw();
    run();
  });

  /** Chut suave en parábola que cae sobre la mascota. */
  function kick() {
    place();
    goalTimer = 0;
    const o = petOval();
    const tx = o.cx + (Math.random() - 0.5) * o.ax * 0.6;
    const ty = o.cy - o.ay * 0.7;
    const T = 0.7 + Math.random() * 0.15;
    vx = (tx - x) / T;
    vy = (ty - y - 0.5 * 2100 * T * T) / T;
    run();
  }

  /** Tiro automático a canasta o a portería desde donde esté la pelota. */
  /** Hueco libre entre la mascota y la portería, desde donde se tira. */
  function spot() {
    const o = petOval();
    const left = o.cx + o.ax + R * 0.8 + R;
    const right = G.goal.x - R - 6;
    return Math.min(right, Math.max(left, (left + right) / 2));
  }

  /** Tiro automático a canasta o a portería. Si la pelota no está en el hueco
   *  de tiro, primero da un bote por encima de Scuffy hasta allí. */
  function shoot(target: 'basket' | 'goal', tries = 0) {
    place();
    goalTimer = 0;
    const s = spot();
    if (Math.abs(x - s) > 22 && tries < 2) {
      pendingShot = target;
      shotTries = tries + 1;
      const T = Math.abs(s - x) > 90 ? 0.95 : 0.5;
      vx = (s - x) / T;
      vy = -0.5 * 2100 * T;
      thrown = false;
      sfx.tap();
      run();
      return;
    }
    pendingShot = null;
    const g = 2100;
    if (target === 'basket') {
      const tx = (G.hoop.x1 + G.hoop.x2) / 2 + (Math.random() - 0.5) * 8;
      const ty = G.hoop.rimY - 4;
      const apex = Math.min(ty, y) - 80;
      const up = Math.sqrt(2 * g * Math.max(20, y - apex));
      const T = up / g + Math.sqrt((2 * Math.max(4, ty - apex)) / g);
      vx = (tx - x) / T;
      vy = -up;
    } else {
      // disparo raso: entra por debajo del larguero
      const t1 = 0.32;
      const tx = G.goal.x + 46;
      const ty = floor() - 18 - Math.random() * 30;
      vx = (tx - x) / t1;
      vy = (ty - y - 0.5 * g * t1 * t1) / t1;
      sfx.kick();
    }
    thrown = true;
    scoredThisThrow = false;
    sfx.click();
    run();
  }

  if (import.meta.env.DEV) (window as unknown as { __ball: unknown }).__ball = () => ({ x, y, vx, vy, G, pet: petOval(), streak });

  const refreshPatio = () => {
    layout();
    if (!BALLS.some((b) => b.id === kind && b.level <= lvl())) setKind('ball');
    watchBall();
  };

  return { kick, place, follow, shoot, setKind, kind: () => kind, refresh: refreshPatio, hoopOn: () => hoopOn, goalOn: () => goalOn };
})();

// ---------------- Mensajes de ayuda ----------------
const hinted = new Set<string>();
function hintOnce(key: string, text: string) {
  if (hinted.has(key)) return;
  hinted.add(key);
  toast(text);
  window.setTimeout(() => hinted.delete(key), 6000);
}

const ARTICLES = [
  'Art. 1: Todo Scuffy tiene derecho a mimos diarios.',
  'Art. 2: La siesta es inviolable.',
  'Art. 3: Nadie será privado de su postre sin motivo.',
  'Art. 4: Se garantiza la libertad de saltar en el sofá.',
  'Art. 5: Las cosquillas solo con consentimiento (y risas).',
  'Art. 6: Los calcetines perdidos son patrimonio común.',
];

// ---------------- Tutorial y premio diario ----------------
function tutorialSteps() {
  const name = store.state.petName;
  return [
    { target: pet.el as Element, text: `¡Hola! Soy ${name}. Acaríciame deslizando el dedo por encima. Si me frotas la barriga… ¡me haces cosquillas!`, before: () => goTo(0) },
    { target: controls as Element, text: 'Esta es la nevera. Arrastra la comida hasta mí para darme de comer.', before: () => goTo(0) },
    { target: dock as Element, text: 'Desliza a los lados o toca estos botones para cambiar de habitación: baño, dormitorio, patio y tienda.' },
    { target: dockBtns[3] as Element, text: 'En el patio juegas conmigo a la pelota (y, al subir de nivel, a baloncesto y fútbol). En «Minijuegos» ganas monedas para comprarme ropa. Mi nombre lo cambias en Ajustes.' },
  ];
}

function finishTutorial() {
  store.update((s) => (s.tutorialDone = true));
  store.persist();
  checkDaily();
}

function checkDaily() {
  if (document.body.classList.contains('in-game') || document.querySelector('.sheet-root') || document.querySelector('.coach')) return;
  const probe = structuredClone(store.state);
  const r = claimDaily(probe);
  if (!r) return;
  openDaily(r.count, () => {
    const got = claimDaily(store.state);
    if (got) {
      store.emit();
      store.persist();
      sfx.coin();
      toast(`+${got.coins} monedas · racha de ${got.count} ${got.count === 1 ? 'día' : 'días'}`, 'ok');
    }
  });
}

// ---------------- Logros ----------------
function checkAchievements() {
  const got = unlockAchievements(store.state);
  if (!got.length) return;
  store.persist();
  sfx.levelUp();
  got.forEach((a, i) => window.setTimeout(() => toast(`🏆 ${a.name} · +${a.reward} monedas`, 'ok'), i * 900));
  refresh();
}

// ---------------- Arranque ----------------
store.on(() => {
  refresh();
  checkAchievements();
});
refresh();
goTo(0);
renderControls();
renderRoomChrome();
updateSky();
window.setInterval(updateSky, 30_000);
ballFollow = ball.follow;
ball.follow(pos.value);
requestAnimationFrame(() => ball.place());
if (!store.state.tutorialDone) window.setTimeout(() => runTutorial(tutorialSteps(), finishTutorial), 400);
else window.setTimeout(checkDaily, 600);

// Simulación: cada segundo; guardado cada 5 s y al ocultar la página.
let saveCounter = 0;
window.setInterval(() => {
  store.tick();
  if (++saveCounter % 5 === 0) store.persist();
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) store.persist();
  else {
    store.tick();
    updateSky();
    checkDaily();
  }
  syncMusic();
});

// Sin zoom: ni pellizco ni doble toque (iOS ignora user-scalable=no).
for (const ev of ['gesturestart', 'gesturechange', 'gestureend'] as const) {
  document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => {
  if ((e as TouchEvent & { scale?: number }).scale !== undefined && (e as TouchEvent & { scale: number }).scale !== 1) e.preventDefault();
}, { passive: false });

// App instalable y sin conexión
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  try {
    void navigator.serviceWorker.register('./sw.js').catch(() => {});
  } catch {
    /* marcos aislados: sin service worker */
  }
}
window.addEventListener('pagehide', () => store.persist());

void shake;
