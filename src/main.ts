import './styles.css';
import { PetCharacter, type Mood, type PetAnimation } from './pet/PetCharacter';
import { store } from './store';
import { isSick, levelFromXp, levelProgress, type GameState } from './state';
import { BACKGROUNDS, ITEM_BY_ID } from './catalog';
import { GAMES } from './games/registry';
import { TIERS } from './economy';
import { sfx } from './audio';
import { project, rubberband, SpringValue, VelocityTracker } from './spring';
import { h } from './ui/dom';
import { FOOD_ICON, ICON } from './ui/icons';
import { shake, Sheet, toast } from './ui/sheet';
import { openGameRoom, openRename, openSettings, openShop, openWardrobe } from './ui/panels';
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
// Al abrir: simula el tiempo que la app ha estado cerrada.
store.tick();

const app = document.getElementById('app')!;
app.innerHTML = '';

// ---------------- Cabecera ----------------
const nameBtn = h('button', { class: 'name-chip', 'aria-label': 'Cambiar nombre' });
const levelEl = h('div', { class: 'level' });
const coinsEl = h('div', { class: 'pill coins', 'aria-label': 'Monedas' });
const gearBtn = h('button', { class: 'icon-btn', 'aria-label': 'Ajustes', html: ICON.gear });
const bars = h('div', { class: 'needs' });
const barEls: Record<string, HTMLElement> = {};
for (const n of NEEDS) {
  const fill = h('div', { class: 'bar-fill', style: `background:${n.color}` });
  const bar = h('div', { class: 'bar', role: 'meter', 'aria-label': n.label, 'aria-valuemin': '0', 'aria-valuemax': '100' }, fill);
  barEls[n.key] = bar;
  bars.append(h('div', { class: 'need' }, h('span', { class: 'need-label' }, n.label), bar));
}
const header = h('header', { class: 'hud' },
  h('div', { class: 'hud-row' }, h('div', { class: 'brand' }, 'Scuffy'), levelEl, coinsEl, gearBtn),
  bars,
);

// ---------------- Escenario ----------------
const track = h('div', { class: 'room-track' });
const roomEls: Record<RoomId, HTMLElement> = {} as Record<RoomId, HTMLElement>;
for (const r of ROOMS) {
  const el = h('div', { class: `room room-${r.id}` }, h('div', { class: 'room-decor', html: decor(r.id) }));
  roomEls[r.id] = el;
  track.append(el);
}
const night = h('div', { class: 'night', 'aria-hidden': 'true' });
const pet = new PetCharacter({ animation: 'idle', equipped: store.state.equipped, label: store.state.petName });
const petWrap = h('div', { class: 'pet-wrap' }, nameBtn, pet.el);
const roomTitle = h('h1', { class: 'room-title', 'aria-live': 'polite' });
const prevBtn = h('button', { class: 'icon-btn nav prev', 'aria-label': 'Habitación anterior', html: ICON.left });
const nextBtn = h('button', { class: 'icon-btn nav next', 'aria-label': 'Habitación siguiente', html: ICON.right });
const stage = h('main', { class: 'stage' }, track, night, roomTitle, prevBtn, nextBtn, petWrap);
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
        stroke();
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

  function stroke() {
    const now = performance.now();
    strokes = now - strokeWindow < 2500 ? strokes + 1 : 1;
    strokeWindow = now;
    store.update((s) => (s.needs.fun = Math.min(100, s.needs.fun + 1.5)));
    if (store.state.sleeping) return;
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
gearBtn.addEventListener('click', () => openSettings(refresh));

function tapPet() {
  if (store.state.sleeping) {
    pet.react('angry', 1200);
    sfx.bad();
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
    const card = h('button', { class: 'food', role: 'listitem', 'aria-label': `${it.name}, quedan ${n}. Arrástrala a la boca o pulsa para dar.` },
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
        return Math.hypot(x - m.x, y - m.y) < 90 ? m : null;
      },
      done: () => feed(id),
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
  store.update((s) => (s.needs.hygiene = Math.min(100, s.needs.hygiene + Math.min(18, 4 + foam * 0.5))));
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
  store.update((s) => (s.sleeping = v));
  store.persist();
  sfx.click();
  renderControls();
  refresh();
}

function gameTools() {
  const recent = store.state.recent.slice(0, 3).map((id) => GAMES.find((g) => g.id === id)).filter(Boolean);
  return h('div', { class: 'tool-row' },
    h('button', { class: 'btn primary big', onclick: () => openGameRoom(play) }, h('span', { html: ICON.games }), 'Jugar'),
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
  void runGame(g, {
    onLevelUp: levelUp,
    onClose: () => {
      refresh();
      renderControls();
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
      const target = moved < 8 ? (o.keepOnTap ? null : pet.mouthPoint()) : o.drop(ev.clientX, ev.clientY);
      if (moved < 8 && o.keepOnTap) {
        o.keepOnTap();
      }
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
  pet.setEquipped({ skin: s.equipped.skin, head: s.equipped.head, face: s.equipped.face, neck: s.equipped.neck });
  pet.mood = computeMood(s);
  pet.animation = s.sleeping ? 'sleep' : computeMood(s) === 'sad' || computeMood(s) === 'sick' ? 'sad' : 'idle';
  pet.setDirt((60 - s.needs.hygiene) / 60);
  stage.classList.toggle('is-night', s.sleeping);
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
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><rect x="300" y="110" width="80" height="150" rx="10" fill="#fff" ${o}/><path d="M300 170 h80" ${o}/><path d="M312 130 v24 M312 184 v30" ${o}/><rect x="20" y="70" width="90" height="60" rx="8" fill="#BDE8F7" ${o}/><path d="M65 70 v60 M20 100 h90" ${o}/></svg>`;
    case 'bath':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><path d="M10 210 h120 v20 a30 30 0 0 1 -30 30 h-60 a30 30 0 0 1 -30 -30z" fill="#fff" ${o}/><circle cx="350" cy="90" r="26" fill="#CFEAF7" ${o}/><path d="M330 180 q20 -20 40 0" fill="none" ${o}/></svg>`;
    case 'bedroom':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><rect x="30" y="50" width="90" height="80" rx="8" fill="#3B4C8C" ${o}/><circle cx="92" cy="80" r="14" fill="#FFE9A8"/><path d="M270 200 h120 v60 h-120z" fill="#B9A7F0" ${o}/><rect x="280" y="180" width="40" height="24" rx="10" fill="#fff" ${o}/></svg>`;
    case 'games':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><rect x="20" y="60" width="110" height="10" fill="#C98650" ${o}/><circle cx="45" cy="48" r="12" fill="#E85A4F" ${o}/><rect x="70" y="36" width="24" height="24" fill="#4A90E2" ${o}/><path d="M110 60 l10 -26 10 26z" fill="#FFD95A" ${o}/><circle cx="340" cy="230" r="26" fill="#F08A24" ${o}/></svg>`;
    case 'shop':
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice"><path d="M0 0 h400 v40 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0 q-25 20 -50 0z" fill="#F27FA7" ${o}/><rect x="290" y="120" width="96" height="10" fill="#C98650" ${o}/><rect x="300" y="96" width="22" height="24" rx="4" fill="#FFD95A" ${o}/><rect x="330" y="90" width="22" height="30" rx="4" fill="#6EC1F0" ${o}/></svg>`;
  }
}

// ---------------- Arranque ----------------
store.on(() => refresh());
refresh();
goTo(0);
renderControls();
renderRoomChrome();

// Simulación: cada segundo; guardado cada 5 s y al ocultar la página.
let saveCounter = 0;
window.setInterval(() => {
  store.tick();
  if (++saveCounter % 5 === 0) store.persist();
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) store.persist();
  else store.tick();
});
window.addEventListener('pagehide', () => store.persist());

void shake;
