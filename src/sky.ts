// Cielo real: altura del sol según la fecha, la hora y el lugar. Sin DOM, para
// poder probarlo. Fórmulas aproximadas (error < 1°), suficientes para pintar el
// amanecer y el anochecer a su hora.

const RAD = Math.PI / 180;

export interface Place {
  lat: number;
  lon: number;
}

export interface SunPos {
  /** Altura sobre el horizonte, en grados. */
  altitude: number;
  /** Ángulo horario en grados (-180..180): negativo por la mañana. */
  hourAngle: number;
}

export function sunPosition(date: Date, { lat, lon }: Place): SunPos {
  const d = date.getTime() / 86400000 - 10957.5; // días desde J2000
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = 18.697374558 + 24.06570982441908 * d;
  let ha = ((gmst * 15 + lon - ra) % 360 + 540) % 360 - 180;
  const alt = Math.asin(Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(ha * RAD));
  if (Object.is(ha, -0)) ha = 0;
  return { altitude: alt / RAD, hourAngle: ha };
}

// Coordenadas aproximadas por zona horaria (sin pedir permisos de ubicación).
const ZONES: Record<string, [number, number]> = {
  'Europe/Madrid': [40.4, -3.7],
  'Atlantic/Canary': [28.1, -15.4],
  'Africa/Ceuta': [35.9, -5.3],
  'Europe/Lisbon': [38.7, -9.1],
  'Europe/London': [51.5, -0.1],
  'Europe/Paris': [48.9, 2.4],
  'Europe/Rome': [41.9, 12.5],
  'Europe/Berlin': [52.5, 13.4],
  'America/Mexico_City': [19.4, -99.1],
  'America/Bogota': [4.7, -74.1],
  'America/Lima': [-12.0, -77.0],
  'America/Caracas': [10.5, -66.9],
  'America/Santiago': [-33.4, -70.7],
  'America/Argentina/Buenos_Aires': [-34.6, -58.4],
  'America/Buenos_Aires': [-34.6, -58.4],
  'America/Montevideo': [-34.9, -56.2],
  'America/La_Paz': [-16.5, -68.1],
  'America/Guayaquil': [-2.2, -79.9],
  'America/Asuncion': [-25.3, -57.6],
  'America/Panama': [9.0, -79.5],
  'America/Costa_Rica': [9.9, -84.1],
  'America/Guatemala': [14.6, -90.5],
  'America/El_Salvador': [13.7, -89.2],
  'America/Tegucigalpa': [14.1, -87.2],
  'America/Managua': [12.1, -86.3],
  'America/Havana': [23.1, -82.4],
  'America/Santo_Domingo': [18.5, -69.9],
  'America/Puerto_Rico': [18.4, -66.1],
  'America/New_York': [40.7, -74.0],
  'America/Chicago': [41.9, -87.6],
  'America/Denver': [39.7, -105.0],
  'America/Los_Angeles': [34.1, -118.2],
};

/** Lugar aproximado a partir de la zona horaria del dispositivo. */
export function approxPlace(timeZone: string | undefined, offsetMinutes: number): Place {
  const z = timeZone && ZONES[timeZone];
  if (z) return { lat: z[0], lon: z[1] };
  // Sin tabla: la longitud sale del desfase horario; latitud templada del norte.
  return { lat: 40, lon: Math.max(-180, Math.min(180, -offsetMinutes / 4)) };
}

export interface SkyMix {
  day: number;
  golden: number;
  dusk: number;
  night: number;
  /** Sol y luna en la ventana: 0..1 (x de izquierda a derecha, y desde arriba). */
  sun: { x: number; y: number; visible: boolean };
  moon: { x: number; y: number; visible: boolean };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Mezcla de cielos según la altura del sol. Las cuatro partes suman 1. */
export function skyMix({ altitude, hourAngle }: SunPos): SkyMix {
  const day = smooth(3, 14, altitude);
  const night = 1 - smooth(-13, -4, altitude);
  const twilight = Math.max(0, 1 - day - night);
  const warm = smooth(-5, 3, altitude);
  const xFrom = (ha: number) => 0.5 + Math.max(-0.45, Math.min(0.45, ha / 220));
  const moonHa = ((hourAngle + 360) % 360) - 180;
  return {
    day,
    golden: twilight * warm,
    dusk: twilight * (1 - warm),
    night,
    sun: { x: xFrom(hourAngle), y: 0.95 - Math.max(0, Math.min(1, (altitude + 4) / 40)) * 0.8, visible: altitude > -4 },
    moon: { x: 0.22 + 0.25 * (xFrom(moonHa) - 0.05) / 0.9, y: 0.25 + Math.min(0.5, Math.max(0, (altitude + 30) / 60)) * 0.5, visible: altitude < 2 },
  };
}

/** Horas de salida y puesta de sol del día local de `date` (null si no hay). */
export function sunTimes(date: Date, place: Place): { rise: Date | null; set: Date | null } {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  let rise: Date | null = null;
  let set: Date | null = null;
  let prev = sunPosition(start, place).altitude;
  for (let m = 5; m <= 24 * 60; m += 5) {
    const t = new Date(start.getTime() + m * 60000);
    const a = sunPosition(t, place).altitude;
    if (prev < -0.833 && a >= -0.833 && !rise) rise = t;
    if (prev >= -0.833 && a < -0.833 && !set) set = t;
    prev = a;
  }
  return { rise, set };
}
