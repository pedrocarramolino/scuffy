// Tienda, armario, sala de juegos, ajustes y renombrar.
import { BACKGROUNDS, CATEGORY_LABELS, ITEMS, type Category, type Item } from '../catalog';
import { coinRange, TIERS, TIER_ORDER, type Tier } from '../economy';
import { GAMES, GAME_BY_ID } from '../games/registry';
import type { GameMeta } from '../games/framework';
import { accessorySlot, accessorySVG, SLOT_PREVIEW } from '../pet/accessories';
import { PetCharacter } from '../pet/PetCharacter';
import { createInitialState, levelFromXp, validateName } from '../state';
import { store } from '../store';
import { sfx } from '../audio';
import { h } from './dom';
import { FOOD_ICON, ICON } from './icons';
import { shake, Sheet, toast } from './sheet';

const level = () => levelFromXp(store.state.xp);

function itemPreview(it: Item): HTMLElement {
  const box = h('div', { class: 'item-preview' });
  if (it.category === 'skin') {
    const pet = new PetCharacter({ static: true, equipped: { skin: it.id }, mood: 'happy', label: it.name });
    box.appendChild(pet.el);
  } else if (it.category === 'bg') {
    box.style.background = BACKGROUNDS[it.id];
  } else if (it.category === 'food') {
    box.innerHTML = FOOD_ICON[it.id] ?? '';
  } else {
    const slot = accessorySlot(it.id)!;
    box.innerHTML = `<svg viewBox="${SLOT_PREVIEW[slot]}" aria-hidden="true">${accessorySVG(it.id)}</svg>`;
  }
  return box;
}

// ---------------- Tienda ----------------
export function openShop(start: Category = 'skin', onChange?: () => void) {
  const sheet = new Sheet('Tienda', { className: 'tall' });
  const cats = Object.keys(CATEGORY_LABELS) as Category[];
  let cat = start;
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const grid = h('div', { class: 'item-grid' });
  const coins = h('div', { class: 'pill coins' });

  function render() {
    coins.innerHTML = `${ICON.coin}<span>${store.state.coins}</span>`;
    tabs.replaceChildren(
      ...cats.map((c) =>
        h('button', { class: `tab ${c === cat ? 'on' : ''}`, role: 'tab', 'aria-selected': String(c === cat), onclick: () => { cat = c; render(); } }, CATEGORY_LABELS[c]),
      ),
    );
    grid.replaceChildren(...ITEMS.filter((i) => i.category === cat).map(card));
  }

  function card(it: Item) {
    const s = store.state;
    const owned = it.category === 'food' ? false : s.inventory.includes(it.id);
    const locked = (it.level ?? 1) > level();
    const equipped = owned && Object.values(s.equipped).includes(it.id);
    const btn = h('button', { class: `btn small ${owned ? '' : 'primary'}` });
    if (locked) {
      btn.innerHTML = `${ICON.lock}<span>Nivel ${it.level}</span>`;
      btn.disabled = true;
    } else if (it.category === 'food') {
      btn.innerHTML = `${ICON.coin}<span>${it.price}</span>`;
    } else if (owned) {
      btn.textContent = equipped ? 'Puesto' : 'Equipar';
      btn.disabled = equipped;
    } else btn.innerHTML = `${ICON.coin}<span>${it.price}</span>`;
    btn.addEventListener('click', () => {
      if (owned) return equip(it);
      buy(it, btn);
    });
    const count = it.category === 'food' ? s.food[it.id] ?? 0 : 0;
    return h('div', { class: `item-card ${locked ? 'locked' : ''}` },
      itemPreview(it),
      h('div', { class: 'item-name' }, it.name),
      it.effect ? h('div', { class: 'item-effect' }, effectText(it)) : null,
      count ? h('div', { class: 'badge' }, `×${count}`) : null,
      btn,
    );
  }

  function buy(it: Item, btn: HTMLElement) {
    const s = store.state;
    if (s.coins < it.price) {
      sfx.bad();
      shake(btn);
      const missing = it.price - s.coins;
      btn.innerHTML = `<span>Te faltan ${missing}</span>`;
      window.setTimeout(render, 1400);
      return;
    }
    store.update((st) => {
      st.coins -= it.price;
      if (it.category === 'food') st.food[it.id] = (st.food[it.id] ?? 0) + 1;
      else st.inventory.push(it.id);
    });
    store.persist();
    sfx.coin();
    toast(it.category === 'food' ? `+1 ${it.name}` : `¡${it.name} es tuyo!`, 'ok');
    render();
    onChange?.();
  }

  function equip(it: Item) {
    store.update((st) => {
      if (it.category === 'skin') st.equipped.skin = it.id;
      else if (it.category === 'bg') st.equipped.bg = it.id;
      else (st.equipped as unknown as Record<string, string>)[it.category] = it.id;
    });
    store.persist();
    sfx.ok();
    render();
    onChange?.();
  }

  sheet.body.append(h('div', { class: 'sheet-top' }, tabs, coins), grid);
  render();
  sheet.open();
}

function effectText(it: Item) {
  const e = it.effect!;
  const parts: string[] = [];
  if (e.hunger) parts.push(`Hambre +${e.hunger}`);
  if (e.fun) parts.push(`Diversión +${e.fun}`);
  if (e.health) parts.push(`Salud +${e.health}`);
  return parts.join(' · ');
}

// ---------------- Armario ----------------
export function openWardrobe(onChange?: () => void) {
  const sheet = new Sheet('Armario', { className: 'tall' });
  const s = store.state;
  const draft = { ...s.equipped };
  const pet = new PetCharacter({ equipped: draft, mood: 'happy', animation: 'idle', label: s.petName });
  const stage = h('div', { class: 'wardrobe-stage' }, pet.el);
  const sections = h('div', { class: 'wardrobe-sections' });
  const slots: { key: keyof typeof draft; cat: Category; label: string }[] = [
    { key: 'skin', cat: 'skin', label: 'Aspecto' },
    { key: 'head', cat: 'head', label: 'Cabeza' },
    { key: 'face', cat: 'face', label: 'Cara' },
    { key: 'neck', cat: 'neck', label: 'Cuello' },
    { key: 'bg', cat: 'bg', label: 'Fondo' },
  ];

  function render() {
    pet.setEquipped({ skin: draft.skin, head: draft.head, face: draft.face, neck: draft.neck });
    stage.style.background = draft.bg ? BACKGROUNDS[draft.bg] : '';
    sections.replaceChildren(
      ...slots.map(({ key, cat, label }) => {
        const owned = ITEMS.filter((i) => i.category === cat && store.state.inventory.includes(i.id));
        const chips = owned.map((it) =>
          h('button', {
            class: `chip-item ${draft[key] === it.id ? 'on' : ''}`,
            'aria-pressed': String(draft[key] === it.id),
            onclick: () => {
              (draft as Record<string, string | null>)[key] = it.id;
              sfx.tap();
              if (key !== 'bg') pet.play('joy');
              render();
            },
          }, itemPreview(it), h('span', {}, it.name)),
        );
        const remove = key !== 'skin' && draft[key]
          ? h('button', { class: 'btn small ghost', onclick: () => { (draft as Record<string, string | null>)[key] = null; render(); } }, 'Quitar')
          : null;
        return h('section', { class: 'slot' },
          h('div', { class: 'slot-head' }, h('h3', {}, label), remove),
          chips.length ? h('div', { class: 'chip-row' }, ...chips) : h('p', { class: 'muted small' }, 'Aún no tienes nada aquí. ¡Mira la tienda!'),
        );
      }),
    );
  }

  const confirm = h('button', {
    class: 'btn primary',
    onclick: () => {
      store.update((st) => (st.equipped = { ...draft }));
      store.persist();
      sfx.ok();
      toast('¡Qué guapo/a!', 'ok');
      onChange?.();
      sheet.close();
    },
  }, 'Confirmar');
  const cancel = h('button', { class: 'btn', onclick: () => sheet.close() }, 'Cancelar');
  sheet.body.append(stage, sections, h('div', { class: 'sheet-actions' }, cancel, confirm));
  render();
  sheet.open();
  const obs = new MutationObserver(() => {
    if (!sheet.el.isConnected) {
      pet.destroy();
      obs.disconnect();
    }
  });
  obs.observe(document.body, { childList: true });
}

// ---------------- Sala de juegos ----------------
export function openGameRoom(onPlay: (g: GameMeta) => void) {
  const sheet = new Sheet('Sala de juegos', { className: 'tall' });
  let filter: Tier | 'all' = 'all';
  const filters = h('div', { class: 'tabs' });
  const list = h('div', { class: 'game-list' });

  function cardFor(g: GameMeta) {
    const t = TIERS[g.tier];
    const locked = level() < t.unlock;
    const rec = store.state.records[g.id];
    const btn = h('button', {
      class: `game-card ${locked ? 'locked' : ''}`,
      'aria-label': `${g.name}, ${t.label}${locked ? `, se desbloquea en el nivel ${t.unlock}` : ''}`,
      onclick: () => {
        if (locked) {
          sfx.bad();
          shake(btn);
          toast(`Se desbloquea en el nivel ${t.unlock}`, 'warn');
          return;
        }
        if (store.state.needs.energy < t.energy) {
          sfx.bad();
          shake(btn);
          toast(`${store.state.petName} necesita ${t.energy} de energía. ¡A dormir un poco!`, 'warn');
          return;
        }
        sheet.close(true);
        onPlay(g);
      },
    },
      h('div', { class: 'game-icon', html: g.icon }),
      h('div', { class: 'game-info' },
        h('div', { class: 'game-name' }, g.name),
        h('div', { class: 'game-meta' },
          h('span', { class: 'tier-tag', style: `background:${t.color}` }, t.label),
          h('span', { class: 'mini-coins', html: `${ICON.coin}${coinRange(g.tier)}` }),
          t.energy ? h('span', { class: 'mini-energy', html: `${ICON.energy}${t.energy}` }) : null,
        ),
        h('div', { class: 'game-rec muted small' }, locked ? `Nivel ${t.unlock}` : rec ? `Récord: ${rec}` : g.desc),
      ),
      locked ? h('span', { class: 'lock', html: ICON.lock }) : null,
    );
    return btn;
  }

  function render() {
    filters.replaceChildren(
      ...(['all', ...TIER_ORDER] as const).map((f) =>
        h('button', { class: `tab ${filter === f ? 'on' : ''}`, onclick: () => { filter = f; render(); } }, f === 'all' ? 'Todos' : TIERS[f].label),
      ),
    );
    const recent = store.state.recent.map((id) => GAME_BY_ID[id]).filter(Boolean);
    const groups = TIER_ORDER.filter((t) => filter === 'all' || filter === t);
    list.replaceChildren(
      filter === 'all' && recent.length
        ? h('section', {}, h('h3', {}, 'Jugados recientemente'), h('div', { class: 'game-grid' }, ...recent.slice(0, 4).map(cardFor)))
        : '',
      ...groups.map((t) =>
        h('section', {},
          h('h3', {}, h('span', { class: 'tier-dot', style: `background:${TIERS[t].color}` }), `${TIERS[t].label} `, h('span', { class: 'muted small' }, level() < TIERS[t].unlock ? `· nivel ${TIERS[t].unlock}` : '')),
          h('div', { class: 'game-grid' }, ...GAMES.filter((g) => g.tier === t).map(cardFor)),
        ),
      ),
    );
  }

  sheet.body.append(filters, list);
  render();
  sheet.open();
}

// ---------------- Renombrar ----------------
export function openRename(onDone?: () => void) {
  const sheet = new Sheet('Nombre de tu mascota');
  const input = h('input', { class: 'text-input', value: store.state.petName, maxlength: '32', 'aria-label': 'Nombre', autocomplete: 'off' }) as HTMLInputElement;
  const err = h('p', { class: 'warn small', 'aria-live': 'polite' });
  const save = () => {
    const name = input.value;
    const problem = validateName(name);
    if (problem) {
      err.textContent = problem;
      shake(input);
      return;
    }
    store.update((s) => (s.petName = name));
    store.persist();
    sfx.ok();
    onDone?.();
    sheet.close();
  };
  input.addEventListener('keydown', (e) => e.key === 'Enter' && save());
  input.addEventListener('input', () => (err.textContent = validateName(input.value) ?? ''));
  sheet.body.append(
    h('p', { class: 'muted' }, 'Entre 1 y 16 caracteres.'),
    input,
    err,
    h('div', { class: 'sheet-actions' }, h('button', { class: 'btn', onclick: () => sheet.close() }, 'Cancelar'), h('button', { class: 'btn primary', onclick: save }, 'Guardar')),
  );
  sheet.open();
  input.focus();
  input.select();
}

// ---------------- Ajustes ----------------
export function openSettings(onChange: () => void) {
  const sheet = new Sheet('Ajustes');
  const debug = new URLSearchParams(location.search).has('debug');
  const soundBtn = h('button', { class: 'btn', role: 'switch' });
  const paintSound = () => {
    soundBtn.textContent = store.state.sound ? 'Sonido: activado' : 'Sonido: desactivado';
    soundBtn.setAttribute('aria-checked', String(store.state.sound));
  };
  soundBtn.addEventListener('click', () => {
    store.update((s) => (s.sound = !s.sound));
    sfx.enabled = store.state.sound;
    store.persist();
    paintSound();
  });
  paintSound();
  const reset = h('button', {
    class: 'btn danger',
    onclick: () => {
      if (reset.dataset.armed) {
        store.reset(createInitialState());
        onChange();
        sheet.close();
        toast('Partida nueva', 'ok');
      } else {
        reset.dataset.armed = '1';
        reset.textContent = 'Pulsa otra vez para borrar todo';
      }
    },
  }, 'Empezar de cero');
  sheet.body.append(
    h('button', { class: 'btn', onclick: () => { sheet.close(true); openRename(onChange); } }, `Cambiar nombre (${store.state.petName})`),
    soundBtn,
    debug
      ? h('div', { class: 'debug' },
          h('h3', {}, 'Depuración'),
          h('button', { class: 'btn small', onclick: () => { store.update((s) => (s.xp = xpToNext(s.xp))); store.persist(); onChange(); } }, '+1 nivel'),
          h('button', { class: 'btn small', onclick: () => { store.update((s) => (s.coins += 500)); store.persist(); onChange(); } }, '+500 monedas'),
          h('button', { class: 'btn small', onclick: () => { store.update((s) => { s.needs = { hunger: 10, hygiene: 10, energy: 10, fun: 10 }; }); onChange(); } }, 'Necesidades al 10'),
          h('button', { class: 'btn small', onclick: () => { store.update((s) => { s.health = 10; }); onChange(); } }, 'Enfermar'),
        )
      : '',
    reset,
  );
  sheet.open();
}

function xpToNext(xp: number) {
  const l = levelFromXp(xp);
  return 12 * l * l + 10 * l;
}

