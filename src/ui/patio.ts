// Patio de la sala de juegos: canasta y portería dibujadas a la escala del
// escenario (en píxeles), en dos capas para que la pelota pase "por dentro"
// del aro y de la red.

export const PATIO_UNLOCK = { hoop: 3, goal: 5 } as const;

export type BallKind = 'ball' | 'basket' | 'soccer';
export const BALLS: { id: BallKind; name: string; level: number }[] = [
  { id: 'ball', name: 'Pelota', level: 1 },
  { id: 'basket', name: 'Baloncesto', level: PATIO_UNLOCK.hoop },
  { id: 'soccer', name: 'Fútbol', level: PATIO_UNLOCK.goal },
];

const INK = '#291D19';

export const BALL_SVG: Record<BallKind, string> = {
  ball: `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><circle cx="24" cy="24" r="21" fill="#fff"/><path d="M24 3 a21 21 0 0 1 0 42 a11 21 0 0 1 0 -42z" fill="#E85A4F"/><path d="M4 20 q20 6 40 0" fill="none"/></g><ellipse cx="16" cy="13" rx="5" ry="3" fill="#fff" opacity=".55" transform="rotate(-30 16 13)"/></svg>`,
  basket: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#EE8A3C" stroke="${INK}" stroke-width="3"/><g fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"><path d="M3 24 h42 M24 3 v42"/><path d="M10 9 q9 15 0 30 M38 9 q-9 15 0 30"/></g><ellipse cx="15" cy="13" rx="5" ry="3" fill="#fff" opacity=".35" transform="rotate(-30 15 13)"/></svg>`,
  soccer: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fff" stroke="${INK}" stroke-width="3"/><g fill="${INK}"><path d="M24 16 l7.6 5.5 -2.9 9 h-9.4 l-2.9 -9z"/><path d="M24 3.2 l5 3.5 -1.6 4.4 h-6.8 l-1.6 -4.4z"/><path d="M44 19 l-1 6.3 -4.6 1.2 -3.4 -5.6 2.6 -4.8z"/><path d="M4 19 l1 6.3 4.6 1.2 3.4 -5.6 -2.6 -4.8z"/><path d="M12 41 l3.6 -4.6 6 1.8 .4 5.6 z"/><path d="M36 41 l-3.6 -4.6 -6 1.8 -.4 5.6z"/></g><g stroke="${INK}" stroke-width="1.6"><path d="M24 16 v-5 M31.6 21.5 l6 -2.5 M28.7 30.5 l4 5.5 M19.3 30.5 l-4 5.5 M16.4 21.5 l-6 -2.5"/></g><ellipse cx="15" cy="12" rx="5" ry="3" fill="#fff" opacity=".6" transform="rotate(-30 15 12)"/></svg>`,
};

export interface PatioGeom {
  W: number; H: number; ground: number;
  hoop: { board: number; boardTop: number; boardBot: number; rimY: number; x1: number; x2: number };
  goal: { x: number; bar: number; right: number };
}

export function patioGeom(W: number, H: number, floorY: number, R: number): PatioGeom {
  const ground = floorY + R;
  const board = Math.max(12, Math.round(W * 0.035));
  const rimY = Math.round(Math.max(110, H * 0.3));
  const x1 = board + 6;
  const x2 = x1 + Math.round(Math.max(70, Math.min(90, W * 0.2)));
  const gx = Math.round(Math.max(W - 96, W * 0.76));
  return {
    W, H, ground,
    hoop: { board, boardTop: rimY - 74, boardBot: rimY + 18, rimY, x1, x2 },
    goal: { x: gx, bar: Math.round(ground - Math.min(124, H * 0.24)), right: W + 4 },
  };
}

const o = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

/** Capa de detrás de la pelota. */
export function patioBack(g: PatioGeom, hoopOn: boolean, goalOn: boolean): string {
  const { hoop: k, goal: q, ground } = g;
  const ghost = 'opacity=".35" stroke-dasharray="6 7"';
  let s = '';
  // ---- canasta ----
  const poleX = Math.max(5, k.board - 9);
  s += `<g ${hoopOn ? '' : ghost}>`;
  s += `<rect x="${poleX - 4}" y="${k.boardBot - 6}" width="8" height="${ground - k.boardBot + 6}" rx="3" fill="#5C6B7A" ${o}/>`;
  s += `<rect x="${poleX - 10}" y="${ground - 8}" width="20" height="10" rx="3" fill="#46525E" ${o}/>`;
  s += `<rect x="${k.board - 6}" y="${k.boardTop}" width="9" height="${k.boardBot - k.boardTop}" rx="3" fill="#fff" ${o}/>`;
  s += `<path d="M${k.board - 1} ${k.rimY - 30} v22" stroke="#E85A4F" stroke-width="3"/>`;
  // mitad trasera del aro
  s += `<path d="M${k.x1} ${k.rimY} a${(k.x2 - k.x1) / 2} 6 0 0 1 ${k.x2 - k.x1} 0" fill="none" stroke="#B8402F" stroke-width="4"/>`;
  s += `</g>`;
  // ---- portería (vista de lado: poste delantero, larguero y red) ----
  s += `<g ${goalOn ? '' : ghost}>`;
  s += `<defs><pattern id="goalnet" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0 L12 12 M12 0 L0 12" stroke="#fff" stroke-width="1.4" opacity=".9"/></pattern></defs>`;
  s += `<path d="M${q.x} ${q.bar} H${q.right} V${ground} H${q.x + 30}z" fill="rgba(255,255,255,.18)"/>`;
  s += `<path d="M${q.x} ${q.bar} H${q.right} V${ground} H${q.x + 30}z" fill="url(#goalnet)"/>`;
  s += `<path d="M${q.x + 30} ${ground} L${q.right - 2} ${q.bar + 10}" stroke="#D9D9D9" stroke-width="5" stroke-linecap="round"/>`;
  s += `</g>`;
  return `<svg viewBox="0 0 ${g.W} ${g.H}" width="${g.W}" height="${g.H}" aria-hidden="true">${s}</svg>`;
}

/** Capa de delante de la pelota (aro delantero, red y postes). */
export function patioFront(g: PatioGeom, hoopOn: boolean, goalOn: boolean): string {
  const { hoop: k, goal: q, ground } = g;
  const ghost = 'opacity=".35" stroke-dasharray="6 7"';
  const w = k.x2 - k.x1;
  const nb = 16; // estrechamiento de la red
  let s = '';
  s += `<g ${hoopOn ? '' : ghost}>`;
  s += `<g class="hoop-net" style="transform-origin:${(k.x1 + k.x2) / 2}px ${k.rimY}px">`;
  const ny = k.rimY + 44;
  let net = `M${k.x1} ${k.rimY} L${k.x1 + nb} ${ny} M${k.x2} ${k.rimY} L${k.x2 - nb} ${ny}`;
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    net += ` M${k.x1 + w * t} ${k.rimY + 2} L${k.x1 + nb + (w - nb * 2) * t} ${ny}`;
  }
  for (let j = 1; j <= 3; j++) {
    const t = j / 3;
    const y = k.rimY + 44 * t;
    net += ` M${k.x1 + nb * t} ${y} L${k.x2 - nb * t} ${y}`;
  }
  s += `<path d="${net}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
  s += `<path d="${net}" fill="none" stroke="${INK}" stroke-width=".8" opacity=".35"/>`;
  s += `</g>`;
  s += `<path d="M${k.x1} ${k.rimY} a${w / 2} 6 0 0 0 ${w} 0" fill="none" stroke="#E85A4F" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${k.x1} ${k.rimY} a${w / 2} 6 0 0 0 ${w} 0" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5"/>`;
  s += `<path d="M${k.board + 2} ${k.rimY + 1} h${k.x1 - k.board}" stroke="${INK}" stroke-width="4"/>`;
  s += `</g>`;
  s += `<g ${goalOn ? '' : ghost}>`;
  s += `<path d="M${q.x} ${ground + 2} V${q.bar} H${q.right}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<path d="M${q.x} ${ground + 2} V${q.bar} H${q.right}" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round"/>`;
  s += `</g>`;
  return `<svg viewBox="0 0 ${g.W} ${g.H}" width="${g.W}" height="${g.H}" aria-hidden="true">${s}</svg>`;
}

/** Valla, árbol y arbustos del fondo. */
export function patioScenery(): string {
  return `
  <svg class="patio-fence" width="100%" height="100%" aria-hidden="true" preserveAspectRatio="none">
    <defs>
      <pattern id="picket" width="30" height="64" patternUnits="userSpaceOnUse" y="0">
        <path d="M5 64 V12 l9 -9 9 9 V64z" fill="#FFF8EE" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M8 60 V14" stroke="#E9DCCB" stroke-width="3"/>
      </pattern>
    </defs>
    <rect x="0" y="22" width="100%" height="9" fill="#F2E7D8" stroke="${INK}" stroke-width="2.5"/>
    <rect x="0" y="48" width="100%" height="9" fill="#F2E7D8" stroke="${INK}" stroke-width="2.5"/>
    <rect x="0" y="0" width="100%" height="64" fill="url(#picket)"/>
  </svg>
  <svg class="patio-tree" viewBox="0 0 120 170" aria-hidden="true">
    <path d="M54 170 V100 q-2 -12 -14 -20 M60 120 q10 -10 22 -12" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M54 170 V100 q-2 -12 -14 -20 M60 120 q10 -10 22 -12" fill="none" stroke="#8B5E3C" stroke-width="7" stroke-linecap="round"/>
    <path d="M20 84 a30 30 0 0 1 10 -52 a34 34 0 0 1 60 -6 a28 28 0 0 1 14 50 a24 24 0 0 1 -30 18 a30 30 0 0 1 -32 2 a22 22 0 0 1 -22 -12z" fill="#7DBB6A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 40 a18 18 0 0 1 22 -10" fill="none" stroke="#A4D58F" stroke-width="5" stroke-linecap="round"/>
  </svg>
  <svg class="patio-bush" viewBox="0 0 120 50" aria-hidden="true">
    <path d="M4 50 a18 18 0 0 1 16 -26 a22 22 0 0 1 38 -10 a20 20 0 0 1 34 4 a18 18 0 0 1 24 32z" fill="#6FAE5C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="36" cy="30" r="3" fill="#F27FA7"/><circle cx="70" cy="22" r="3" fill="#FFD95A"/><circle cx="92" cy="34" r="3" fill="#F27FA7"/>
  </svg>`;
}
