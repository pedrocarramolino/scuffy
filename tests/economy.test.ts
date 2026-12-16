import { describe, expect, it } from 'vitest';
import { computeReward, FULL_REWARD_PLAYS, normalizeScore, TIERS } from '../src/economy';

describe('reparto de monedas', () => {
  it('cada nivel de dificultad respeta su rango', () => {
    for (const tier of Object.keys(TIERS) as (keyof typeof TIERS)[]) {
      const t = TIERS[tier];
      const low = computeReward({ tier, score: 1, par: 1000, previousRecord: 999, playsToday: 0 });
      const high = computeReward({ tier, score: 1000, par: 100, previousRecord: 5000, playsToday: 0 });
      expect(low.coins).toBe(t.min);
      expect(high.coins).toBe(t.max);
    }
  });

  it('los juegos difíciles dan más que los fáciles', () => {
    const args = { score: 50, par: 100, previousRecord: 999, playsToday: 0 };
    const e = computeReward({ ...args, tier: 'easy' }).coins;
    const m = computeReward({ ...args, tier: 'medium' }).coins;
    const h = computeReward({ ...args, tier: 'hard' }).coins;
    const x = computeReward({ ...args, tier: 'expert' }).coins;
    expect(e).toBeLessThan(m);
    expect(m).toBeLessThan(h);
    expect(h).toBeLessThan(x);
  });

  it('puntuación 0 no da monedas', () => {
    expect(computeReward({ tier: 'expert', score: 0, par: 10, previousRecord: undefined, playsToday: 0 }).coins).toBe(0);
  });

  it('bonus del 20 % por récord', () => {
    const base = computeReward({ tier: 'hard', score: 100, par: 100, previousRecord: 200, playsToday: 0 });
    const rec = computeReward({ tier: 'hard', score: 100, par: 100, previousRecord: 50, playsToday: 0 });
    expect(rec.isRecord).toBe(true);
    expect(base.isRecord).toBe(false);
    expect(rec.coins).toBe(Math.round(70 * 1.2));
  });

  it('el primer récord (sin récord previo) cuenta', () => {
    expect(computeReward({ tier: 'easy', score: 3, par: 10, previousRecord: undefined, playsToday: 0 }).isRecord).toBe(true);
  });

  it('control de abusos: mitad a partir de la 6.ª partida del día', () => {
    const args = { tier: 'medium' as const, score: 100, par: 100, previousRecord: 999 };
    const fifth = computeReward({ ...args, playsToday: FULL_REWARD_PLAYS - 1 });
    const sixth = computeReward({ ...args, playsToday: FULL_REWARD_PLAYS });
    expect(fifth.reduced).toBe(false);
    expect(fifth.coins).toBe(35);
    expect(sixth.reduced).toBe(true);
    expect(sixth.coins).toBe(Math.round(35 / 2));
  });

  it('normaliza y limita a 0–1', () => {
    expect(normalizeScore(50, 100)).toBe(0.5);
    expect(normalizeScore(500, 100)).toBe(1);
    expect(normalizeScore(-3, 100)).toBe(0);
    expect(normalizeScore(5, 0)).toBe(0);
  });
});
