export type Tier = 'easy' | 'medium' | 'hard' | 'expert';

export interface TierInfo {
  label: string;
  color: string;
  unlock: number;
  min: number;
  max: number;
  xp: number;
  energy: number;
}

export const TIERS: Record<Tier, TierInfo> = {
  easy: { label: 'Fácil', color: '#6BBF59', unlock: 1, min: 2, max: 15, xp: 5, energy: 0 },
  medium: { label: 'Medio', color: '#4A90E2', unlock: 3, min: 8, max: 35, xp: 12, energy: 5 },
  hard: { label: 'Difícil', color: '#F08A24', unlock: 6, min: 20, max: 70, xp: 25, energy: 10 },
  expert: { label: 'Experto', color: '#8E5BD0', unlock: 10, min: 50, max: 150, xp: 50, energy: 15 },
};

export const TIER_ORDER: Tier[] = ['easy', 'medium', 'hard', 'expert'];
/** Partidas por juego y día con recompensa completa. */
export const FULL_REWARD_PLAYS = 5;
export const RECORD_BONUS = 1.2;

export function normalizeScore(score: number, par: number): number {
  if (!(par > 0) || !Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(1, score / par));
}

export interface RewardInput {
  tier: Tier;
  score: number;
  par: number;
  previousRecord: number | undefined;
  /** Partidas de este juego hoy ANTES de esta. */
  playsToday: number;
}

export interface Reward {
  coins: number;
  xp: number;
  normalized: number;
  isRecord: boolean;
  reduced: boolean;
}

export function computeReward({ tier, score, par, previousRecord, playsToday }: RewardInput): Reward {
  const t = TIERS[tier];
  const normalized = normalizeScore(score, par);
  const isRecord = score > 0 && score > (previousRecord ?? 0);
  const reduced = playsToday >= FULL_REWARD_PLAYS;
  let coins = score > 0 ? t.min + (t.max - t.min) * normalized : 0;
  if (isRecord) coins *= RECORD_BONUS;
  if (reduced) coins /= 2;
  return { coins: Math.round(coins), xp: score > 0 ? t.xp : 1, normalized, isRecord, reduced };
}

/** Rango que se muestra en las tarjetas (sin bonus ni reducción). */
export function coinRange(tier: Tier) {
  return `${TIERS[tier].min}–${TIERS[tier].max}`;
}
