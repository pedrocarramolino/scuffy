import './styles.css';
import { PetCharacter, type Mood, type PetAnimation } from './pet/PetCharacter';
import { store } from './store';
import { claimDaily, isSick, levelFromXp, levelProgress, type GameState } from './state';
import { BACKGROUNDS, ITEM_BY_ID } from './catalog';
import { GAMES } from './games/registry';
import { TIERS } from './economy';
import { music, sfx } from './audio';
import { approxPlace, skyMix, sunPosition, type SkyMix } from './sky';
import { unlockAchievements } from './achievements';
import { project, rubberband, SpringValue, VelocityTracker } from './spring';
import { h } from './ui/dom';
import { FOOD_ICON, ICON } from './ui/icons';
import { shake, Sheet, toast } from './ui/sheet';
import { openAchievements, openDaily, openGameRoom, openRename, openSettings, openShop, openWardrobe } from './ui/panels';
import { runTutorial } from './ui/tutorial';
import { runGame } from './ui/gameRunner';

type RoomId = 'kitchen' | 'bath' | 'bedroom' | 'games' | 'shop';
const ROOMS: { id: RoomId; name: string; icon: string }[] = [
  { id: 'kitchen', name: 'Cocina', icon: ICON.food },
  { id: 'bath', name: 'Baño', icon: ICON.bath },
  { id: 'bedroom', name: 'Dormitorio', icon: ICON.energy },
  { id: 'games', name: 'Sala de juegos', icon: ICON.games },
  { id: 'shop', name: 'Tienda', icon: ICON.cart },
];

const NEEDS: { key: keyof GameState['needs'] | 'health'; label: string; color: string }[] = [
  { key: 'hunger', label: 'Hambre', color: '#8BCB5C' },
  { key: 'hygiene', label: 'Higiene', color: '#7FD6C2' },
  { key: 'fun', label: 'Diversión', color: '#FFD95A' },
  { key: 'health', label: 'Salud', color: '#E85A4F' },
  { key: 'energy', label: 'Energía', color: '#6EC1F0' },
];

sfx.enabled = store.state.sound;
sfx.setVolumes(store.state.sfxVolume, store.state.musicVolume);
// Al abrir: simula el tiempo que la app ha estado cerrada.
store.tick();

const app = document.getElementById('app')!;
app.innerHTML = '';

// ---------------- Cabecera ----------------
const nameBtn = h('button', { class: 'name-chip', 'aria-label': 'Cambiar nombre' });
const levelEl = h('div', { class: 'level' });
const coinsEl = h('div', { class: 'pill coins', 'aria-label': 'Monedas' });
const gearBtn = h('button', { class: 'icon-btn', 'aria-label': 'Ajustes', html: ICON.gear });
const trophyBtn = h('button', { class: 'icon-btn', 'aria-label': 'Logros', html: ICON.trophy });
const bars = h('div', { class: 'needs' });
const barEls: Record<string, HTMLElement> = {};
for (const n of NEEDS) {
  const fill = h('div', { class: 'bar-fill', style: `background:${n.color}` });
  const bar = h('div', { class: 'bar', role: 'meter', 'aria-label': n.label, 'aria-valuemin': '0', 'aria-valuemax': '100' }, fill);
  barEls[n.key] = bar;
  bars.append(h('div', { class: 'need' }, h('span', { class: 'need-label' }, n.label), bar));
}
const header = h('header', { class: 'hud' },
  h('div', { class: 'hud-row' }, h('div', { class: 'brand' }, 'Scuffy'), levelEl, coinsEl, trophyBtn, gearBtn),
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
const petWrap = h('div', { class: 'pet-wrap' }, nameBtn, pet.el);
const roomTitle = h('h1', { class: 'room-title', 'aria-live': 'polite' });
const prevBtn = h('button', { class: 'icon-btn nav prev', 'aria-label': 'Habitación anterior', html: ICON.left });
const nextBtn = h('button', { class: 'icon-btn nav next', 'aria-label': 'Habitación siguiente', html: ICON.right });
const stage = h('main', { class: 'stage' }, track, ambient, night, roomTitle, prevBtn, nextBtn, petWrap);
const controls = h('section', { class: 'controls', 'aria-label': 'Acciones' });
const dock = h('nav', { class: 'dock', 'aria-label': 'Habitaciones' });
const dockBtns = ROOMS.map((r, i) => {
  const b = h('button', { class: 'dock-btn', 'aria-label': r.name, html: r.icon, onclick: () => goTo(i) });
  dock.append(b);
  return b;
});
app.append(header, stage, controls, dock);

// ---------------- Navegación entre habitaciones (swipe con muelle) ----------------
let room = 0;
const pos = new SpringValue(0, (v) => {
  track.style.transform = `translateX(${(-v * 100).toFixed(3)}%)`;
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
      if (ROOMS[room].id === 'bath') return; // en el baño se frota con la esponja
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
  if (e.key === 'ArrowRight') goTo(room + 1);
  if (e.key === 'ArrowLeft') goTo(room - 1);
});
prevBtn.addEventListener('click', () => goTo(room - 1));
nextBtn.addEventListener('click', () => goTo(room + 1));
nameBtn.addEventListener('click', () => openRename(refresh));
trophyBtn.addEventListener('click', () => openAchievements());
gearBtn.addEventListener('click', () => openSettings(refresh, { onTutorial: () => runTutorial(tutorialSteps(), finishTutorial), onSky: updateSky }));

function tapPet() {
  if (store.state.sleeping) {
    pet.react('angry', 1200);
    sfx.bad();
    return;
  }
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
}

function fridge() {
  const s = store.state;
  const foods = Object.entries(s.food).filter(([, n]) => n > 0);
  const strip = h('div', { class: 'fridge', role: 'list', 'aria-label': 'Nevera' });
  if (!foods.length) {
    strip.append(h('p', { class: 'muted' }, 'La nevera está vacía. '), h('button', { class: 'btn small primary', onclick: () => openShop('food', refresh) }, 'Comprar comida'));
    return strip;
  }
  for (const [id, n] of foods) {
    const it = ITEM_BY_ID[id];
    if (!it) continue;
    const card = h('button', { class: 'food', role: 'listitem', 'aria-label': `${it.name}, quedan ${n}. Arrástrala hasta ${store.state.petName}.` },
      h('span', { class: 'food-icon', html: FOOD_ICON[id] ?? '' }),
      h('span', { class: 'food-count' }, `×${n}`),
    );
    draggable(card, FOOD_ICON[id] ?? '', {
      near: (x, y) => {
        const m = pet.mouthPoint();
        pet.setMouthOpen(Math.hypot(x - m.x, y - m.y) < 150);
      },
      drop: (x, y) => {
        const m = pet.mouthPoint();
        pet.setMouthOpen(false);
        return Math.hypot(x - m.x, y - m.y) < 110 || pet.hitBody(x, y) ? m : null;
      },
      done: () => feed(id),
      onTap: () => {
        shake(card);
        hintOnce('feed', `Arrastra la comida hasta ${store.state.petName}`);
      },
    });
    strip.append(card);
  }
  strip.append(h('button', { class: 'food add', 'aria-label': 'Comprar comida', html: ICON.cart, onclick: () => openShop('food', refresh) }));
  return strip;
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
    st.xp += 1;
  });
  store.persist();
  pet.play('eat');
  sfx.eat();
  if (e.health && e.health >= 50) toast('¡Medicina tomada!', 'ok');
  renderControls();
}

function bathTools() {
  const sponge = h('button', { class: 'tool', 'aria-label': 'Esponja: arrástrala sobre tu mascota' }, h('span', { html: ICON.sponge }), 'Esponja');
  let foamed = 0;
  draggable(sponge, ICON.sponge, {
    near: (x, y) => {
      if (!pet.hitBody(x, y)) return;
      const p = pet.toLocal(x, y);
      pet.addFoam(p.x, p.y);
      foamed++;
      if (foamed % 4 === 0) {
        store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + 1)));
        sfx.pop();
      }
    },
    drop: () => null,
    keepOnTap: () => {
      // sin arrastre (teclado): enjabona un poco
      for (let i = 0; i < 8; i++) pet.addFoam(80 + Math.random() * 140, 90 + Math.random() * 130);
      store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + 4)));
    },
  });
  const shower = h('button', { class: 'tool', onclick: rinse }, h('span', { html: ICON.shower }), 'Ducha');
  return h('div', { class: 'tool-row' }, sponge, shower);
}

function rinse() {
  const foam = pet.foamCount;
  stage.classList.add('showering');
  sfx.splash();
  window.setTimeout(() => stage.classList.remove('showering'), 1300);
  pet.clearFoam();
  store.update((s) => {
    s.needs.hygiene = Math.min(100, s.needs.hygiene + Math.min(18, 4 + foam * 0.5));
    if (foam > 0) s.stats.baths++;
  });
  store.persist();
  window.setTimeout(() => {
    pet.play('joy');
    sfx.ok();
  }, 700);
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
  const recent = store.state.recent.slice(0, 2).map((id) => GAMES.find((g) => g.id === id)).filter(Boolean);
  return h('div', { class: 'tool-row' },
    h('button', { class: 'btn primary big', onclick: () => openGameRoom(play) }, h('span', { html: ICON.games }), 'Jugar'),
    h('button', { class: 'chip', onclick: () => ball.kick() }, 'Lanzar pelota'),
    ...recent.map((g) => h('button', { class: 'chip', onclick: () => tryPlay(g!) }, g!.name)),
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

// ---------------- Arrastrar (comida / esponja) ----------------
function draggable(btn: HTMLElement, iconHtml: string, o: {
  near: (x: number, y: number) => void;
  drop: (x: number, y: number) => { x: number; y: number } | null;
  done?: () => void;
  keepOnTap?: () => void;
  onTap?: () => void;
}) {
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      o.keepOnTap ? o.keepOnTap() : o.done?.();
    }
  });
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.unlock();
    const r = btn.getBoundingClientRect();
    const grab = { x: e.clientX - r.left, y: e.clientY - r.top };
    const ghost = h('div', { class: 'drag-ghost', html: iconHtml, style: `width:${r.width}px;height:${r.height}px` });
    document.body.appendChild(ghost);
    const vt = new VelocityTracker();
    let cx = r.left, cy = r.top;
    let moved = 0;
    const place = () => (ghost.style.transform = `translate(${cx}px, ${cy}px)`);
    place();
    btn.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      moved += Math.abs(ev.movementX) + Math.abs(ev.movementY);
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
      if (tapped) (o.keepOnTap ?? o.onTap)?.();
      if (!target && !tapped) pet.setMouthOpen(false);
      const v = vt.velocity();
      const to = target ? { x: target.x - r.width / 2, y: target.y - r.height / 2 } : { x: r.left, y: r.top };
      const sx = new SpringValue(cx, (val) => { cx = val; place(); }, 0.3, 1);
      const sy = new SpringValue(cy, (val) => { cy = val; place(); }, 0.3, 1);
      const sc = new SpringValue(1, (val) => (ghost.style.scale = String(val)), 0.3, 1);
      let left = 2;
      const fin = () => {
        if (--left > 0) return;
        ghost.remove();
        if (target) o.done?.();
      };
      sx.to(to.x, { velocity: v.x, damping: target ? 1 : 0.8, onRest: fin });
      sy.to(to.y, { velocity: v.y, damping: target ? 1 : 0.8, onRest: fin });
      if (target) sc.to(0.2);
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
  nameBtn.innerHTML = `<span>${escapeHtml(s.petName)}</span>${ICON.pencil}`;
  pet.el.setAttribute('aria-label', s.petName);
  const lp = levelProgress(s.xp);
  levelEl.innerHTML = `<span class="lv">Nv ${lp.level}</span><span class="xp"><span style="width:${(lp.ratio * 100).toFixed(1)}%"></span></span>`;
  levelEl.setAttribute('aria-label', `Nivel ${lp.level}, ${lp.into} de ${lp.needed} XP`);
  coinsEl.innerHTML = `${ICON.coin}<span>${s.coins}</span>`;
  for (const n of NEEDS) {
    const v = n.key === 'health' ? s.health : s.needs[n.key];
    const bar = barEls[n.key];
    (bar.firstElementChild as HTMLElement).style.width = `${v.toFixed(1)}%`;
    bar.setAttribute('aria-valuenow', String(Math.round(v)));
    bar.classList.toggle('low', v < 25);
  }
  pet.setEquipped({ skin: s.equipped.skin, head: s.equipped.head, face: s.equipped.face, neck: s.equipped.neck, hand: s.equipped.hand });
  pet.mood = computeMood(s);
  pet.animation = s.sleeping ? 'sleep' : computeMood(s) === 'sad' || computeMood(s) === 'sick' ? 'sad' : 'idle';
  pet.setDirt((60 - s.needs.hygiene) / 60);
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
}

function levelUp(from: number, to: number) {
  if (to <= lastLevel && from !== lastLevel) return;
  lastLevel = to;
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
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><rect x="20" y="60" width="110" height="10" fill="#C98650" ${o}/><circle cx="45" cy="48" r="12" fill="#E85A4F" ${o}/><rect x="70" y="36" width="24" height="24" fill="#4A90E2" ${o}/><path d="M110 60 l10 -26 10 26z" fill="#FFD95A" ${o}/></svg>`;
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
const ball = (() => {
  const R = 24;
  const el = h('button', { class: 'ball', 'aria-label': 'Pelota: lánzala hacia tu mascota', html: ICON.ball });
  const shadow = h('div', { class: 'ball-shadow', 'aria-hidden': 'true' });
  roomEls.games.append(shadow, el);
  let x = 0, y = 0, vx = 0, vy = 0;
  let placed = false;
  let raf = 0;
  let last = 0;
  let dragging = false;
  let hitCooldown = 0;
  const floor = () => roomEls.games.clientHeight * 0.9;
  const draw = () => {
    el.style.transform = `translate(${(x - R).toFixed(1)}px, ${(y - R).toFixed(1)}px) rotate(${(x * 2.4).toFixed(0)}deg)`;
    const hgt = Math.max(0, floor() - y);
    shadow.style.transform = `translate(${(x - R).toFixed(1)}px, ${(floor() + R * 0.55).toFixed(1)}px) scale(${Math.max(0.4, 1 - hgt / 400).toFixed(2)})`;
    shadow.style.opacity = String(Math.max(0.2, 1 - hgt / 400));
  };
  const place = () => {
    if (placed || !roomEls.games.clientWidth) return;
    placed = true;
    x = roomEls.games.clientWidth * 0.8;
    y = floor();
    draw();
  };
  const step = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    const w = roomEls.games.clientWidth;
    const fl = floor();
    if (!dragging) {
      vy += 2000 * dt;
      x += vx * dt;
      y += vy * dt;
      if (y > fl) {
        y = fl;
        if (Math.abs(vy) > 120) sfx.bounce(Math.min(1, Math.abs(vy) / 1400));
        vy = -vy * 0.62;
        vx *= 0.86;
        if (Math.abs(vy) < 60) vy = 0;
      }
      if (x < R) { x = R; vx = Math.abs(vx) * 0.7; }
      if (x > w - R) { x = w - R; vx = -Math.abs(vx) * 0.7; }
      if (y >= fl && vy === 0) vx *= Math.pow(0.25, dt);
    }
    // choque con la mascota
    const r = roomEls.games.getBoundingClientRect();
    const cx = r.left + x, cy = r.top + y;
    hitCooldown -= dt;
    if (!dragging && ROOMS[room].id === 'games' && hitCooldown <= 0 && Math.hypot(vx, vy) > 250 && pet.hitBody(cx, cy, -10)) {
      hitCooldown = 0.6;
      const p = pet.toScreen(150, 150);
      const dir = Math.sign(cx - p.x) || 1;
      vx = dir * Math.max(220, Math.abs(vx) * 0.6);
      vy = -Math.max(500, Math.abs(vy) * 0.5);
      if (store.state.sleeping) pet.react('angry', 1000);
      else {
        pet.play(Math.random() < 0.5 ? 'surprise' : 'joy');
        store.update((s) => {
          s.stats.ball++;
          s.needs.fun = Math.min(100, s.needs.fun + 2);
        });
      }
      sfx.boing();
    }
    if (Math.hypot(vx, vy) > 40) pet.lookAt(cx, cy);
    draw();
    if (dragging || Math.abs(vx) > 3 || vy !== 0 || y < fl) raf = requestAnimationFrame(step);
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
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    place();
    sfx.unlock();
    dragging = true;
    moved = 0;
    const r = roomEls.games.getBoundingClientRect();
    grab = { x: e.clientX - r.left - x, y: e.clientY - r.top - y };
    vt.reset();
    vt.add(e.clientX, e.clientY);
    el.setPointerCapture(e.pointerId);
    run();
  });
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const r = roomEls.games.getBoundingClientRect();
    const nx = e.clientX - r.left - grab.x, ny = Math.min(floor(), e.clientY - r.top - grab.y);
    moved += Math.hypot(nx - x, ny - y);
    x = nx;
    y = ny;
    vt.add(e.clientX, e.clientY);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    const v = vt.velocity();
    if (moved < 6) kick();
    else {
      vx = Math.max(-2200, Math.min(2200, v.x));
      vy = Math.max(-2200, Math.min(2200, v.y));
    }
    run();
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      kick();
    }
  });
  function kick() {
    place();
    const p = pet.toScreen(150, 170);
    const r = roomEls.games.getBoundingClientRect();
    const dx = p.x - r.left - x;
    vx = Math.sign(dx || -1) * (500 + Math.random() * 250);
    vy = -(650 + Math.random() * 300);
    run();
  }
  return { kick, place };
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
    { target: dock as Element, text: 'Desliza a los lados o toca estos botones para cambiar de habitación: baño, dormitorio, juegos y tienda.' },
    { target: dockBtns[3] as Element, text: 'En la sala de juegos ganas monedas para comprarme ropa y accesorios. ¡Y vuelve cada día a por tu premio!' },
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
