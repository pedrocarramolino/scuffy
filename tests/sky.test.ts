import { describe, expect, it } from 'vitest';
import { approxPlace, skyMix, sunPosition, sunTimes } from '../src/sky';

const MADRID = { lat: 40.4, lon: -3.7 };

describe('sol', () => {
  it('mediodía de verano en Madrid: sol alto', () => {
    const p = sunPosition(new Date('2026-06-21T12:15:00Z'), MADRID);
    expect(p.altitude).toBeGreaterThan(70);
    expect(p.altitude).toBeLessThan(74);
  });
  it('medianoche de invierno en Madrid: sol muy por debajo', () => {
    expect(sunPosition(new Date('2026-12-21T23:00:00Z'), MADRID).altitude).toBeLessThan(-50);
  });
  it('amanece y anochece a su hora (Madrid, 21 de junio, en UTC)', () => {
    const { rise, set } = sunTimes(new Date('2026-06-21T12:00:00Z'), MADRID);
    // salida ≈ 04:45 UTC, puesta ≈ 19:48 UTC (±15 min, depende de la zona del test)
    expect(rise).not.toBeNull();
    expect(set).not.toBeNull();
    const r = rise!.getUTCHours() * 60 + rise!.getUTCMinutes();
    const s = set!.getUTCHours() * 60 + set!.getUTCMinutes();
    expect(Math.abs(r - (4 * 60 + 45))).toBeLessThan(20);
    expect(Math.abs(s - (19 * 60 + 48))).toBeLessThan(20);
  });
  it('por la mañana el ángulo horario es negativo', () => {
    expect(sunPosition(new Date('2026-06-21T08:00:00Z'), MADRID).hourAngle).toBeLessThan(0);
  });
});

describe('cielo', () => {
  it('las mezclas suman 1', () => {
    for (let alt = -40; alt <= 60; alt += 3) {
      const m = skyMix({ altitude: alt, hourAngle: 0 });
      expect(m.day + m.golden + m.dusk + m.night).toBeCloseTo(1, 5);
    }
  });
  it('de día es día y de noche es noche', () => {
    expect(skyMix({ altitude: 40, hourAngle: 0 }).day).toBe(1);
    expect(skyMix({ altitude: -30, hourAngle: 180 }).night).toBe(1);
    const sunset = skyMix({ altitude: 0, hourAngle: 100 });
    expect(sunset.golden + sunset.dusk).toBeGreaterThan(0.9);
  });
  it('lugar aproximado por zona horaria', () => {
    expect(approxPlace('Europe/Madrid', -60)).toEqual({ lat: 40.4, lon: -3.7 });
    expect(approxPlace('Asia/Tokyo', -540).lon).toBe(135);
  });
});
