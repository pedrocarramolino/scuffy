// Tienda, armario, sala de juegos, ajustes y renombrar.
import { BACKGROUNDS, CATEGORY_LABELS, ITEMS, type Category, type Item } from '../catalog';
import { coinRange, TIERS, TIER_ORDER, type Tier } from '../economy';
import { GAMES, GAME_BY_ID } from '../games/registry';
import type { GameMeta } from '../games/framework';
import { accessoryPreviewBox, accessorySVG } from '../pet/accessories';
import { PetCharacter } from '../pet/PetCharacter';
import { createInitialState, DAILY_REWARDS, exportSave, importSave, levelFromXp, validateName } from '../state';
import { ACHIEVEMENTS } from '../achievements';
import { sunTimes, approxPlace } from '../sky';
import { store } from '../store';
import { music, sfx } from '../audio';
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
    box.innerHTML = `<svg viewBox="${accessoryPreviewBox(it.id)}" aria-hidden="true">${accessorySVG(it.id)}</svg>`;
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
      it.effect?.weight ? h('div', { class: `tag ${it.effect.weight > 0 ? 'junk' : 'healthy'}` }, it.effect.weight > 0 ? 'Engorda' : 'Sana') : null,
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
    { key: 'hand', cat: 'hand', label: 'En las manos' },
    { key: 'bg', cat: 'bg', label: 'Fondo' },
  ];

  function render() {
    pet.setEquipped({ skin: draft.skin, head: draft.head, face: draft.face, neck: draft.neck, hand: draft.hand });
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
export function openSettings(onChange: () => void, opts: { onTutorial?: () => void; onSky?: () => void } = {}) {
  const sheet = new Sheet('Ajustes', { className: 'tall' });
  const debug = new URLSearchParams(location.search).has('debug');

  const slider = (label: string, get: () => number, set: (v: number) => void) => {
    const out = h('span', { class: 'muted small' });
    const input = h('input', { type: 'range', min: '0', max: '100', step: '5', class: 'range', 'aria-label': label }) as HTMLInputElement;
    const paint = () => {
      input.value = String(Math.round(get() * 100));
      out.textContent = get() === 0 ? 'Apagado' : `${Math.round(get() * 100)} %`;
      input.style.setProperty('--fill', `${input.value}%`);
    };
    input.addEventListener('input', () => {
      set(Number(input.value) / 100);
      paint();
    });
    input.addEventListener('change', () => store.persist());
    paint();
    return h('label', { class: 'setting' }, h('span', { class: 'setting-label' }, label, out), input);
  };

  const musicSlider = slider('Música', () => store.state.musicVolume, (v) => {
    store.update((s) => (s.musicVolume = v));
    sfx.unlock();
    onChange();
  });
  const sfxSlider = slider('Efectos', () => store.state.sfxVolume, (v) => {
    store.update((s) => {
      s.sfxVolume = v;
      s.sound = v > 0;
    });
    sfx.enabled = v > 0;
    sfx.setVolumes(v, store.state.musicVolume);
    sfx.tap();
  });

  // Cielo: ubicación
  const skyInfo = h('p', { class: 'muted small' });
  const paintSky = () => {
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return undefined; } })();
    const place = store.state.place ?? approxPlace(tz, new Date().getTimezoneOffset());
    const t = sunTimes(new Date(), place);
    const f = (d: Date | null) => (d ? d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : '—');
    skyInfo.textContent = `${store.state.place ? 'Tu ubicación' : 'Ubicación aproximada (por tu zona horaria)'} · hoy amanece a las ${f(t.rise)} y anochece a las ${f(t.set)}.`;
  };
  paintSky();
  const locBtn = h('button', { class: 'btn small' }, store.state.place ? 'Usar ubicación aproximada' : 'Usar mi ubicación exacta');
  locBtn.addEventListener('click', () => {
    if (store.state.place) {
      store.update((s) => (s.place = null));
      store.persist();
      locBtn.textContent = 'Usar mi ubicación exacta';
      paintSky();
      opts.onSky?.();
      return;
    }
    if (!navigator.geolocation) return toast('Este navegador no da la ubicación', 'warn');
    locBtn.textContent = 'Buscando…';
    navigator.geolocation.getCurrentPosition(
      (p) => {
        // redondeado: basta para el cielo y no guarda tu posición exacta
        store.update((s) => (s.place = { lat: Math.round(p.coords.latitude * 10) / 10, lon: Math.round(p.coords.longitude * 10) / 10 }));
        store.persist();
        locBtn.textContent = 'Usar ubicación aproximada';
        paintSky();
        opts.onSky?.();
        toast('Cielo ajustado a tu ubicación', 'ok');
      },
      () => {
        locBtn.textContent = 'Usar mi ubicación exacta';
        toast('No se pudo obtener la ubicación', 'warn');
      },
      { maximumAge: 3600_000, timeout: 10_000 },
    );
  });

  // Copia de seguridad
  const codeBox = h('textarea', { class: 'code-box', rows: '3', 'aria-label': 'Código de la partida', spellcheck: 'false', autocomplete: 'off', placeholder: 'Pega aquí un código SCUFFY1.… para recuperar una partida' }) as HTMLTextAreaElement;
  const copyBtn = h('button', { class: 'btn small' }, 'Copiar mi código');
  copyBtn.addEventListener('click', async () => {
    store.persist();
    const code = exportSave(store.state);
    codeBox.value = code;
    try {
      await navigator.clipboard.writeText(code);
      toast('Código copiado. Guárdalo en un lugar seguro.', 'ok');
    } catch {
      codeBox.focus();
      codeBox.select();
      toast('Selecciona el código y cópialo', 'warn');
    }
  });
  const restoreBtn = h('button', { class: 'btn small' }, 'Recuperar partida');
  restoreBtn.addEventListener('click', () => {
    const st = importSave(codeBox.value);
    if (!st) {
      shake(codeBox);
      return toast('Ese código no es válido', 'warn');
    }
    if (!restoreBtn.dataset.armed) {
      restoreBtn.dataset.armed = '1';
      restoreBtn.textContent = `¿Cambiar a ${st.petName} (${st.coins} monedas)? Pulsa otra vez`;
      return;
    }
    store.reset(st);
    sfx.enabled = st.sound;
    onChange();
    sheet.close();
    toast(`¡${st.petName} ha vuelto!`, 'ok');
  });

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
    h('section', { class: 'settings-group' },
      h('h3', {}, 'Sonido'),
      musicSlider,
      sfxSlider,
    ),
    h('section', { class: 'settings-group' },
      h('h3', {}, 'Cielo'),
      h('p', { class: 'small' }, 'Las habitaciones amanecen y anochecen con la hora real de donde estés.'),
      skyInfo,
      locBtn,
    ),
    h('section', { class: 'settings-group' },
      h('h3', {}, 'Copia de seguridad'),
      h('p', { class: 'small' }, 'La partida se guarda en este navegador. Copia tu código para no perderla o para llevarla a otro móvil.'),
      codeBox,
      h('div', { class: 'row-btns' }, copyBtn, restoreBtn),
    ),
    h('section', { class: 'settings-group' },
      h('h3', {}, 'Más'),
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn small', onclick: () => { sheet.close(true); openRename(onChange); } }, `Cambiar nombre (${store.state.petName})`),
        h('button', { class: 'btn small', onclick: () => { sheet.close(true); openAchievements(); } }, 'Logros'),
        opts.onTutorial ? h('button', { class: 'btn small', onclick: () => { sheet.close(true); opts.onTutorial!(); } }, 'Ver tutorial') : '',
      ),
    ),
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
  void music;
}

// ---------------- Logros ----------------
export function openAchievements() {
  const sheet = new Sheet('Logros', { className: 'tall' });
  const s = store.state;
  const done = ACHIEVEMENTS.filter((a) => s.achievements.includes(a.id)).length;
  sheet.body.append(
    h('p', { class: 'muted' }, `${done} de ${ACHIEVEMENTS.length} conseguidos · racha actual: ${s.streak.count} ${s.streak.count === 1 ? 'día' : 'días'}`),
    h('ul', { class: 'ach-list' },
      ...ACHIEVEMENTS.map((a) => {
        const got = s.achievements.includes(a.id);
        const p = got ? 1 : a.progress?.(s) ?? 0;
        return h('li', { class: `ach ${got ? 'got' : ''}` },
          h('span', { class: 'ach-icon', html: got ? ICON.trophy : ICON.lock }),
          h('div', { class: 'ach-info' },
            h('div', { class: 'ach-name' }, a.name),
            h('div', { class: 'muted small' }, a.desc),
            got ? '' : h('div', { class: 'ach-bar' }, h('span', { style: `width:${(p * 100).toFixed(0)}%` })),
          ),
          h('span', { class: 'mini-coins', html: `${ICON.coin}${a.reward}` }),
        );
      }),
    ),
  );
  sheet.open();
}

// ---------------- Premio diario ----------------
export function openDaily(count: number, onClaim: () => void) {
  const sheet = new Sheet('Premio diario');
  const day = ((count - 1) % DAILY_REWARDS.length) + 1;
  const claim = h('button', { class: 'btn primary big' }, `Recoger ${DAILY_REWARDS[day - 1]} monedas`);
  claim.addEventListener('click', () => {
    onClaim();
    sheet.close();
  });
  sheet.body.append(
    h('p', {}, count > 1 ? `¡${count} días seguidos cuidando de ${store.state.petName}!` : `¡Hola de nuevo! ${store.state.petName} te estaba esperando.`),
    h('div', { class: 'daily-row' },
      ...DAILY_REWARDS.map((c, i) => h('div', { class: `daily-day ${i + 1 < day ? 'past' : ''} ${i + 1 === day ? 'today' : ''}` },
        h('span', { class: 'small' }, `Día ${i + 1}`),
        h('span', { html: ICON.coin }),
        h('b', {}, String(c)),
      )),
    ),
    h('p', { class: 'muted small' }, 'Entra cada día para no perder la racha. El séptimo día hay premio gordo.'),
    h('div', { class: 'sheet-actions' }, claim),
  );
  sheet.open();
}

function xpToNext(xp: number) {
  const l = levelFromXp(xp);
  return 12 * l * l + 10 * l;
}

