// Logros: se comprueban con el estado y dan monedas una sola vez.
import { levelFromXp, type GameState } from './state';
import { GAMES } from './games/registry';

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  reward: number;
  check(s: GameState): boolean;
  /** Progreso 0..1 para mostrar una barra (opcional). */
  progress?(s: GameState): number;
}

const count = (get: (s: GameState) => number, goal: number) => ({
  check: (s: GameState) => get(s) >= goal,
  progress: (s: GameState) => Math.min(1, get(s) / goal),
});

const EASY = GAMES.filter((g) => g.tier === 'easy').map((g) => g.id);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primer-bocado', name: 'Primer bocado', desc: 'Dale de comer por primera vez.', reward: 10, ...count((s) => s.stats.fed, 1) },
  { id: 'gloton', name: 'Glotón', desc: 'Dale de comer 50 veces.', reward: 60, ...count((s) => s.stats.fed, 50) },
  { id: 'reluciente', name: 'Reluciente', desc: 'Dúchalo 10 veces.', reward: 40, ...count((s) => s.stats.baths, 10) },
  { id: 'mimoso', name: 'Mimoso', desc: 'Acarícialo 100 veces.', reward: 40, ...count((s) => s.stats.petted, 100) },
  { id: 'cosquillas', name: 'Cosquilloso', desc: 'Hazle cosquillas en la barriga 20 veces.', reward: 30, ...count((s) => s.stats.tickles, 20) },
  { id: 'dormilon', name: 'Dormilón', desc: 'Llévalo a dormir 5 veces.', reward: 30, ...count((s) => s.stats.sleeps, 5) },
  { id: 'pelotero', name: 'Pelotero', desc: 'Dale 25 pelotazos (con cariño).', reward: 40, ...count((s) => s.stats.ball, 25) },
  { id: 'triple', name: 'Triple', desc: 'Encesta 15 canastas en el patio.', reward: 50, ...count((s) => s.stats.baskets, 15) },
  { id: 'goleador', name: 'Goleador', desc: 'Marca 15 goles en el patio.', reward: 60, ...count((s) => s.stats.goals, 15) },
  { id: 'jugador', name: 'Jugador', desc: 'Juega 10 partidas.', reward: 30, ...count((s) => s.stats.games, 10) },
  { id: 'maraton', name: 'Maratón', desc: 'Juega 100 partidas.', reward: 150, ...count((s) => s.stats.games, 100) },
  { id: 'ahorrador', name: 'Hucha llena', desc: 'Gana 1000 monedas en total.', reward: 100, ...count((s) => s.stats.coinsEarned, 1000) },
  { id: 'coleccionista', name: 'Coleccionista', desc: 'Ten 10 objetos en el armario.', reward: 80, ...count((s) => s.inventory.length - 1, 10) },
  {
    id: 'estiloso', name: 'Muy estiloso', desc: 'Lleva algo en la cabeza, la cara, el cuello y las manos a la vez.', reward: 50,
    check: (s) => !!(s.equipped.head && s.equipped.face && s.equipped.neck && s.equipped.hand),
  },
  { id: 'musico', name: 'Músico', desc: 'Toca la trompeta 20 veces.', reward: 40, ...count((s) => s.stats.trumpet, 20) },
  { id: 'jurista', name: 'Jurista', desc: 'Lee el libro Constitucional 10 veces.', reward: 40, ...count((s) => s.stats.reads, 10) },
  { id: 'nivel-5', name: 'Nivel 5', desc: 'Llega al nivel 5.', reward: 50, ...count((s) => levelFromXp(s.xp), 5) },
  { id: 'nivel-10', name: 'Nivel 10', desc: 'Llega al nivel 10.', reward: 150, ...count((s) => levelFromXp(s.xp), 10) },
  { id: 'racha-7', name: 'Una semana juntos', desc: 'Entra 7 días seguidos.', reward: 100, ...count((s) => s.streak.count, 7) },
  {
    id: 'todos-faciles', name: 'Explorador', desc: 'Juega todos los minijuegos fáciles.', reward: 60,
    ...count((s) => EASY.filter((id) => s.played.includes(id)).length, EASY.length),
  },
];

/**
 * Marca como conseguidos los logros que ya se cumplen, suma sus monedas y los
 * devuelve (vacío si no hay nuevos).
 */
export function unlockAchievements(s: GameState): Achievement[] {
  const fresh = ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && a.check(s));
  for (const a of fresh) {
    s.achievements.push(a.id);
    s.coins += a.reward;
    s.stats.coinsEarned += a.reward;
  }
  return fresh;
}
