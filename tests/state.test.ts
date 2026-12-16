import { describe, expect, it } from 'vitest';
import {
  applyElapsed, createInitialState, dayKey, levelFromXp, load, migrate, playsToday, registerPlay, save,
  SCHEMA_VERSION, STORAGE_KEY, validateName, xpForLevel,
} from '../src/state';

class MemStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
}

describe('persistencia', () => {
  it('estado inicial: 50 monedas, aspecto Original y nombre Scuffy', () => {
    const s = createInitialState(0);
    expect(s.coins).toBe(50);
    expect(s.petName).toBe('Scuffy');
    expect(s.equipped.skin).toBe('skin-original');
    expect(s.v).toBe(SCHEMA_VERSION);
  });

  it('guarda y carga el mismo estado', () => {
    const mem = new MemStorage();
    const s = createInitialState(1000);
    s.petName = 'Bolita';
    s.coins = 321;
    s.inventory.push('head-gorra');
    s.equipped.head = 'head-gorra';
    s.records.fruits = 42;
    save(s, mem);
    const back = load(mem, 2000);
    expect(back.petName).toBe('Bolita');
    expect(back.coins).toBe(321);
    expect(back.equipped.head).toBe('head-gorra');
    expect(back.records.fruits).toBe(42);
    expect(mem.data.has(STORAGE_KEY)).toBe(true);
  });

  it('datos corruptos → estado nuevo', () => {
    const mem = new MemStorage();
    mem.setItem(STORAGE_KEY, '{no es json');
    expect(load(mem).coins).toBe(50);
  });

  it('migrate limpia valores fuera de rango y nombres inválidos', () => {
    const s = migrate({ petName: '   ', coins: -5, needs: { hunger: 400, fun: -20 }, equipped: { skin: 'skin-dorado' }, inventory: [] });
    expect(s.petName).toBe('Scuffy');
    expect(s.coins).toBe(0);
    expect(s.needs.hunger).toBe(100);
    expect(s.needs.fun).toBe(0);
    expect(s.equipped.skin).toBe('skin-original'); // no lo tiene en el inventario
  });
});

describe('simulación', () => {
  it('las necesidades bajan con el tiempo', () => {
    const s = createInitialState(0);
    applyElapsed(s, 3600_000);
    expect(s.needs.hunger).toBeCloseTo(74);
    expect(s.needs.fun).toBeCloseTo(63);
  });

  it('la ausencia se limita a 12 horas', () => {
    const a = applyElapsed(createInitialState(0), 12 * 3600_000);
    const b = applyElapsed(createInitialState(0), 1000 * 3600_000);
    expect(b.needs).toEqual(a.needs);
  });

  it('dormir recupera energía', () => {
    const s = createInitialState(0);
    s.needs.energy = 10;
    s.sleeping = true;
    applyElapsed(s, 30_000);
    expect(s.needs.energy).toBeGreaterThan(15);
  });

  it('con hambre a 0 baja la salud', () => {
    const s = createInitialState(0);
    s.needs.hunger = 0;
    applyElapsed(s, 3 * 3600_000);
    expect(s.health).toBeLessThan(100);
  });
});

describe('niveles y nombre', () => {
  it('curva de XP', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(xpForLevel(3))).toBe(3);
    expect(levelFromXp(xpForLevel(10) - 1)).toBe(9);
  });

  it('validación del nombre', () => {
    expect(validateName('Scuffy')).toBeNull();
    expect(validateName('')).not.toBeNull();
    expect(validateName(' Scuffy')).not.toBeNull();
    expect(validateName('a'.repeat(17))).not.toBeNull();
    expect(validateName('a'.repeat(16))).toBeNull();
  });

  it('contador diario de partidas se reinicia al cambiar de día', () => {
    const s = createInitialState(Date.UTC(2026, 0, 1, 12));
    const t = Date.UTC(2026, 0, 1, 12);
    registerPlay(s, 'fruits', t);
    registerPlay(s, 'fruits', t);
    expect(playsToday(s, 'fruits', t)).toBe(2);
    expect(playsToday(s, 'fruits', t + 86400_000)).toBe(0);
    expect(s.daily.date).toBe(dayKey(t));
  });
});

import { claimDaily, exportSave, importSave, nightFactor } from '../src/state';
import { unlockAchievements } from '../src/achievements';

describe('premio diario', () => {
  it('cobra una vez al día y mantiene la racha si entras al día siguiente', () => {
    const s = createInitialState(0);
    const d1 = new Date(2026, 5, 1, 10).getTime();
    expect(claimDaily(s, d1)).toEqual({ coins: 10, count: 1 });
    expect(claimDaily(s, d1 + 3600_000)).toBeNull();
    expect(claimDaily(s, new Date(2026, 5, 2, 9).getTime())).toEqual({ coins: 15, count: 2 });
    // un día sin entrar: vuelve a empezar
    expect(claimDaily(s, new Date(2026, 5, 4, 9).getTime())).toEqual({ coins: 10, count: 1 });
    expect(s.coins).toBe(50 + 10 + 15 + 10);
  });
});

describe('noche', () => {
  it('de noche las necesidades bajan más despacio', () => {
    expect(nightFactor(new Date(2026, 0, 1, 3).getTime())).toBeLessThan(1);
    expect(nightFactor(new Date(2026, 0, 1, 15).getTime())).toBe(1);
    const day = createInitialState(0);
    const night = createInitialState(0);
    applyElapsed(day, 4 * 3600_000, new Date(2026, 0, 1, 16).getTime());
    applyElapsed(night, 4 * 3600_000, new Date(2026, 0, 1, 5).getTime());
    expect(night.needs.hunger).toBeGreaterThan(day.needs.hunger);
  });
});

describe('copia de seguridad', () => {
  it('exporta e importa la partida (con tildes y eñes)', () => {
    const s = createInitialState(0);
    s.petName = 'Ñoño Pérez';
    s.coins = 777;
    s.inventory.push('hand-libro');
    const back = importSave(exportSave(s), 5)!;
    expect(back.petName).toBe('Ñoño Pérez');
    expect(back.coins).toBe(777);
    expect(back.inventory).toContain('hand-libro');
  });
  it('rechaza códigos inválidos', () => {
    expect(importSave('hola')).toBeNull();
    expect(importSave('SCUFFY1.@@@')).toBeNull();
  });
});

describe('logros', () => {
  it('se desbloquean una sola vez y dan monedas', () => {
    const s = createInitialState(0);
    s.stats.fed = 1;
    const got = unlockAchievements(s);
    expect(got.map((a) => a.id)).toContain('primer-bocado');
    expect(s.coins).toBe(60);
    expect(unlockAchievements(s)).toHaveLength(0);
  });
  it('las partidas antiguas no ven el tutorial y tienen estadísticas a cero', () => {
    const s = migrate({ petName: 'Bolita', coins: 10 });
    expect(s.tutorialDone).toBe(true);
    expect(s.stats.fed).toBe(0);
    expect(s.equipped.hand).toBeNull();
  });
});

describe('peso', () => {
  it('la comida basura engorda y el tiempo y los juegos adelgazan', async () => {
    const { createInitialState, addWeight, applyElapsed, registerPlay, weightStage, fatness, WEIGHT_START } = await import('../src/state');
    const s = createInitialState(0);
    expect(s.weight).toBe(WEIGHT_START);
    expect(weightStage(s.weight)).toBe(0);
    for (let i = 0; i < 10; i++) addWeight(s, 7);
    expect(weightStage(s.weight)).toBe(3);
    expect(fatness(s.weight)).toBeGreaterThan(0.9);
    expect(fatness(100)).toBe(1);
    const w = s.weight;
    applyElapsed(s, 3600000);
    expect(s.weight).toBeLessThan(w);
    const w2 = s.weight;
    registerPlay(s, 'fruits', 0);
    expect(s.weight).toBe(w2 - 1);
    addWeight(s, -500);
    expect(s.weight).toBe(0);
  });
  it('las partidas antiguas empiezan con el peso inicial', async () => {
    const { migrate, WEIGHT_START } = await import('../src/state');
    expect(migrate({ coins: 3 }).weight).toBe(WEIGHT_START);
    expect(migrate({ weight: 999 }).weight).toBe(100);
  });
});
