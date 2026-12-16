// Estado del juego, persistencia y simulación de necesidades. Sin dependencias
// del DOM para poder probarlo con tests unitarios.

export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'scuffy.save';
export const DEFAULT_NAME = 'Scuffy';
export const START_COINS = 50;
/** Como mucho se simulan 12 h de ausencia. */
export const OFFLINE_CAP_MS = 12 * 3600 * 1000;

export interface Needs {
  hunger: number;
  hygiene: number;
  energy: number;
  fun: number;
}

export interface EquippedState {
  skin: string;
  head: string | null;
  face: string | null;
  neck: string | null;
  bg: string | null;
}

export interface GameState {
  v: number;
  petName: string;
  coins: number;
  xp: number;
  needs: Needs;
  health: number;
  inventory: string[];
  equipped: EquippedState;
  food: Record<string, number>;
  records: Record<string, number>;
  daily: { date: string; plays: Record<string, number> };
  recent: string[];
  sleeping: boolean;
  sound: boolean;
  lastTick: number;
  createdAt: number;
}

/** Puntos por hora. */
export const DECAY = { hunger: 6, hygiene: 4, fun: 7, energy: 5 };
export const SLEEP_ENERGY_PER_HOUR = 1200;

export function createInitialState(now = Date.now()): GameState {
  return {
    v: SCHEMA_VERSION,
    petName: DEFAULT_NAME,
    coins: START_COINS,
    xp: 0,
    needs: { hunger: 80, hygiene: 80, energy: 85, fun: 70 },
    health: 100,
    inventory: ['skin-original'],
    equipped: { skin: 'skin-original', head: null, face: null, neck: null, bg: null },
    food: { 'food-manzana': 3, 'food-bocadillo': 1 },
    records: {},
    daily: { date: dayKey(now), plays: {} },
    recent: [],
    sleeping: false,
    sound: true,
    lastTick: now,
    createdAt: now,
  };
}

export function dayKey(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));

/** Convierte cualquier dato guardado (o corrupto) en un estado válido. */
export function migrate(raw: unknown, now = Date.now()): GameState {
  const base = createInitialState(now);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<GameState> & Record<string, unknown>;
  const s: GameState = {
    ...base,
    petName: validateName(String(r.petName ?? '')) === null ? String(r.petName).trim() : base.petName,
    coins: Math.max(0, Math.floor(Number(r.coins ?? base.coins)) || 0),
    xp: Math.max(0, Math.floor(Number(r.xp ?? 0)) || 0),
    needs: {
      hunger: clamp(Number(r.needs?.hunger ?? base.needs.hunger)),
      hygiene: clamp(Number(r.needs?.hygiene ?? base.needs.hygiene)),
      energy: clamp(Number(r.needs?.energy ?? base.needs.energy)),
      fun: clamp(Number(r.needs?.fun ?? base.needs.fun)),
    },
    health: clamp(Number(r.health ?? 100)),
    inventory: Array.isArray(r.inventory) ? [...new Set(['skin-original', ...r.inventory.map(String)])] : base.inventory,
    equipped: { ...base.equipped, ...(r.equipped ?? {}) },
    food: typeof r.food === 'object' && r.food ? { ...(r.food as Record<string, number>) } : base.food,
    records: typeof r.records === 'object' && r.records ? { ...(r.records as Record<string, number>) } : {},
    daily: r.daily && typeof r.daily.date === 'string' ? { date: r.daily.date, plays: { ...r.daily.plays } } : base.daily,
    recent: Array.isArray(r.recent) ? r.recent.map(String).slice(0, 6) : [],
    sleeping: !!r.sleeping,
    sound: r.sound !== false,
    lastTick: Number(r.lastTick) || now,
    createdAt: Number(r.createdAt) || now,
    v: SCHEMA_VERSION,
  };
  if (!s.inventory.includes(s.equipped.skin)) s.equipped.skin = 'skin-original';
  return s;
}

/** localStorage puede no existir o lanzar error (p. ej. en marcos aislados). */
function defaultStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function load(storage: Pick<Storage, 'getItem'> | undefined = defaultStorage(), now = Date.now()): GameState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return createInitialState(now);
    return migrate(JSON.parse(raw), now);
  } catch {
    return createInitialState(now);
  }
}

export function save(state: GameState, storage: Pick<Storage, 'setItem'> | undefined = defaultStorage()) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* almacenamiento lleno o bloqueado: seguimos jugando */
  }
}

/** Avanza la simulación. Devuelve el estado modificado (mismo objeto). */
export function applyElapsed(state: GameState, ms: number): GameState {
  if (!(ms > 0)) return state;
  const h = Math.min(ms, OFFLINE_CAP_MS) / 3600000;
  const n = state.needs;
  const slow = state.sleeping ? 0.5 : 1;
  n.hunger = clamp(n.hunger - DECAY.hunger * h * slow);
  n.hygiene = clamp(n.hygiene - DECAY.hygiene * h * slow);
  n.fun = clamp(n.fun - DECAY.fun * h * slow);
  n.energy = clamp(state.sleeping ? n.energy + SLEEP_ENERGY_PER_HOUR * h : n.energy - DECAY.energy * h);
  if (n.hunger <= 0 || n.hygiene <= 0) state.health = clamp(state.health - 10 * h);
  else if (n.hunger > 30 && n.hygiene > 30) state.health = clamp(state.health + 3 * h);
  return state;
}

export function isSick(state: GameState) {
  return state.health < 30;
}

/** XP total necesaria para llegar a un nivel. */
export function xpForLevel(level: number) {
  const l = Math.max(1, level) - 1;
  return 12 * l * l + 10 * l;
}

export function levelFromXp(xp: number) {
  let l = 1;
  while (xpForLevel(l + 1) <= xp) l++;
  return l;
}

export function levelProgress(xp: number) {
  const l = levelFromXp(xp);
  const a = xpForLevel(l);
  const b = xpForLevel(l + 1);
  return { level: l, into: xp - a, needed: b - a, ratio: (xp - a) / (b - a) };
}

/** null si es válido; si no, el motivo. */
export function validateName(name: string): string | null {
  if (name !== name.trim()) return 'Sin espacios al principio ni al final.';
  const len = [...name].length;
  if (len < 1) return 'Escribe al menos 1 carácter.';
  if (len > 16) return 'Máximo 16 caracteres.';
  return null;
}

/** Cuenta partidas del día (reinicia el contador al cambiar de día). */
export function playsToday(state: GameState, gameId: string, now = Date.now()) {
  if (state.daily.date !== dayKey(now)) return 0;
  return state.daily.plays[gameId] ?? 0;
}

export function registerPlay(state: GameState, gameId: string, now = Date.now()) {
  const today = dayKey(now);
  if (state.daily.date !== today) state.daily = { date: today, plays: {} };
  state.daily.plays[gameId] = (state.daily.plays[gameId] ?? 0) + 1;
  state.recent = [gameId, ...state.recent.filter((g) => g !== gameId)].slice(0, 6);
}
