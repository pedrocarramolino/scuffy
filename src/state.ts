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
  hand: string | null;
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
  /** Efectos de sonido activados. */
  sound: boolean;
  /** Volumen 0..1 */
  musicVolume: number;
  sfxVolume: number;
  lastTick: number;
  createdAt: number;
  /** Ubicación aproximada elegida por el usuario para el cielo (opcional). */
  place: { lat: number; lon: number } | null;
  streak: { last: string; count: number };
  stats: Stats;
  achievements: string[];
  /** Minijuegos jugados alguna vez. */
  played: string[];
  tutorialDone: boolean;
  /** Peso 0..100: la comida basura lo sube; comer sano, jugar y el tiempo lo bajan. */
  weight: number;
}

export interface Stats {
  fed: number;
  baths: number;
  petted: number;
  tickles: number;
  games: number;
  coinsEarned: number;
  sleeps: number;
  trumpet: number;
  ball: number;
  reads: number;
  baskets: number;
  goals: number;
}

export const EMPTY_STATS: Stats = { fed: 0, baths: 0, petted: 0, tickles: 0, games: 0, coinsEarned: 0, sleeps: 0, trumpet: 0, ball: 0, reads: 0, baskets: 0, goals: 0 };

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
    equipped: { skin: 'skin-original', head: null, face: null, neck: null, hand: null, bg: null },
    food: { 'food-manzana': 3, 'food-bocadillo': 1 },
    records: {},
    daily: { date: dayKey(now), plays: {} },
    recent: [],
    sleeping: false,
    sound: true,
    musicVolume: 0.35,
    sfxVolume: 0.8,
    lastTick: now,
    createdAt: now,
    place: null,
    streak: { last: '', count: 0 },
    stats: { ...EMPTY_STATS },
    achievements: [],
    played: [],
    tutorialDone: false,
    weight: WEIGHT_START,
  };
}

// ---------------- Peso ----------------
export const WEIGHT_START = 15;
/** Lo que adelgaza solo por hora despierto. */
export const WEIGHT_LOSS_PER_HOUR = 0.8;
export const WEIGHT_STAGES = [
  { min: 0, name: 'En forma' },
  { min: 35, name: 'Rellenito' },
  { min: 60, name: 'Gordito' },
  { min: 80, name: 'Muy gordito' },
] as const;

export function weightStage(w: number) {
  let i = 0;
  for (let k = 0; k < WEIGHT_STAGES.length; k++) if (w >= WEIGHT_STAGES[k].min) i = k;
  return i;
}

/** Cuánto se le nota (0 a 1) a partir del peso. */
export function fatness(w: number) {
  return Math.max(0, Math.min(1, (w - 25) / 65));
}

export function addWeight(state: GameState, delta: number) {
  state.weight = clamp(state.weight + delta);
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
    musicVolume: clamp(Number(r.musicVolume ?? base.musicVolume), 0, 1),
    sfxVolume: clamp(Number(r.sfxVolume ?? base.sfxVolume), 0, 1),
    lastTick: Number(r.lastTick) || now,
    createdAt: Number(r.createdAt) || now,
    place: r.place && Number.isFinite(r.place.lat) && Number.isFinite(r.place.lon)
      ? { lat: clamp(Number(r.place.lat), -90, 90), lon: clamp(Number(r.place.lon), -180, 180) }
      : null,
    streak: r.streak && typeof r.streak.last === 'string' ? { last: r.streak.last, count: Math.max(0, Math.floor(Number(r.streak.count)) || 0) } : base.streak,
    stats: Object.fromEntries(
      (Object.keys(EMPTY_STATS) as (keyof Stats)[]).map((k) => [k, Math.max(0, Math.floor(Number((r.stats as Partial<Stats> | undefined)?.[k] ?? 0)) || 0)]),
    ) as unknown as Stats,
    achievements: Array.isArray(r.achievements) ? [...new Set(r.achievements.map(String))] : [],
    played: Array.isArray(r.played) ? [...new Set(r.played.map(String))] : [...new Set([...Object.keys(r.records ?? {}), ...(Array.isArray(r.recent) ? r.recent.map(String) : [])])],
    // Partidas que ya existían antes del tutorial no lo vuelven a ver.
    tutorialDone: typeof r.tutorialDone === 'boolean' ? r.tutorialDone : true,
    weight: clamp(Number(r.weight ?? WEIGHT_START)),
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

/** De 23:00 a 8:00 (hora local) las necesidades bajan mucho más despacio. */
export const NIGHT_FACTOR = 0.35;
export function nightFactor(ts: number) {
  const h = new Date(ts).getHours();
  return h >= 23 || h < 8 ? NIGHT_FACTOR : 1;
}

/**
 * Avanza la simulación. Si se da `endTime` (hora real del final del tramo), se
 * tiene en cuenta la noche local; sin él, el ritmo es siempre el de día.
 */
export function applyElapsed(state: GameState, ms: number, endTime?: number): GameState {
  if (!(ms > 0)) return state;
  ms = Math.min(ms, OFFLINE_CAP_MS);
  if (endTime !== undefined) {
    // tramos de 15 min, cada uno con el ritmo de su hora
    const STEP = 15 * 60000;
    let t = endTime - ms;
    while (ms > 0) {
      const part = Math.min(STEP, ms);
      step(state, part / 3600000, nightFactor(t + part / 2));
      t += part;
      ms -= part;
    }
    return state;
  }
  step(state, ms / 3600000, 1);
  return state;
}

function step(state: GameState, h: number, factor: number) {
  const n = state.needs;
  const slow = (state.sleeping ? 0.5 : 1) * factor;
  n.hunger = clamp(n.hunger - DECAY.hunger * h * slow);
  n.hygiene = clamp(n.hygiene - DECAY.hygiene * h * slow);
  n.fun = clamp(n.fun - DECAY.fun * h * slow);
  // Cuanto más gordito, antes se cansa.
  const heavy = state.weight >= 80 ? 1.45 : state.weight >= 60 ? 1.2 : 1;
  n.energy = clamp(state.sleeping ? n.energy + SLEEP_ENERGY_PER_HOUR * h : n.energy - DECAY.energy * h * factor * heavy);
  if (!state.sleeping) state.weight = clamp(state.weight - WEIGHT_LOSS_PER_HOUR * h * factor);
  if (state.weight >= 85) state.health = clamp(state.health - 1.5 * h * factor);
  if (n.hunger <= 0 || n.hygiene <= 0) state.health = clamp(state.health - 10 * h * factor);
  else if (n.hunger > 30 && n.hygiene > 30) state.health = clamp(state.health + 3 * h);
}

// ---------------- Premio diario ----------------
export const DAILY_REWARDS = [10, 15, 20, 25, 30, 40, 80];

/** Monedas del día n.º `count` de la racha (1, 2, …; se repite cada 7). */
export function dailyReward(count: number) {
  return DAILY_REWARDS[(Math.max(1, count) - 1) % DAILY_REWARDS.length];
}

/**
 * Cobra el premio del día si aún no se ha cobrado. Mantiene la racha si ayer
 * también se entró; si no, vuelve a empezar. Devuelve null si ya se cobró hoy.
 */
export function claimDaily(state: GameState, now = Date.now()): { coins: number; count: number } | null {
  const today = dayKey(now);
  if (state.streak.last === today) return null;
  const yesterday = dayKey(new Date(new Date(now).setDate(new Date(now).getDate() - 1)).getTime());
  const count = state.streak.last === yesterday ? state.streak.count + 1 : 1;
  const coins = dailyReward(count);
  state.streak = { last: today, count };
  state.coins += coins;
  state.stats.coinsEarned += coins;
  return { coins, count };
}

// ---------------- Copia de seguridad ----------------
const SAVE_PREFIX = 'SCUFFY1.';

export function exportSave(state: GameState): string {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return SAVE_PREFIX + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Devuelve el estado de un código de copia, o null si no es válido. */
export function importSave(code: string, now = Date.now()): GameState | null {
  const c = code.replace(/\s+/g, '');
  if (!c.startsWith(SAVE_PREFIX)) return null;
  try {
    const b64 = c.slice(SAVE_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== 'object' || !('petName' in raw)) return null;
    const s = migrate(raw, now);
    s.lastTick = now;
    return s;
  } catch {
    return null;
  }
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
  if (!state.played.includes(gameId)) state.played.push(gameId);
  state.stats.games++;
  // moverse adelgaza un poco
  addWeight(state, -1);
}

/** Scuffy nace bebé y crece con cada nivel hasta el 20. */
export const GROWTH_MAX_LEVEL = 20;
export function growthFromLevel(level: number) {
  return Math.max(0, Math.min(1, (level - 1) / (GROWTH_MAX_LEVEL - 1)));
}
export const AGE_STAGES = [
  { from: 1, name: 'Bebé' },
  { from: 5, name: 'Pequeño' },
  { from: 10, name: 'Joven' },
  { from: 15, name: 'Adolescente' },
  { from: GROWTH_MAX_LEVEL, name: 'Adulto' },
] as const;
export function ageStage(level: number) {
  let st: (typeof AGE_STAGES)[number] = AGE_STAGES[0];
  for (const a of AGE_STAGES) if (level >= a.from) st = a;
  return st;
}
