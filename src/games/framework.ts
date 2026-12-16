// Marco común de minijuegos: cada juego es un módulo pequeño que implementa
// MiniGame; el marco se encarga de la cuenta atrás, la pausa, la puntuación,
// el récord, la recompensa, el táctil y el teclado.

import type { Tier } from '../economy';
import type { SkinColors } from '../pet/skins';
import { sfx } from '../audio';

export const W = 360;
export const H = 640;

export type GameInput =
  | { type: 'down' | 'move' | 'up'; x: number; y: number }
  | { type: 'key'; key: string; down: boolean };

export interface GameCtx {
  readonly W: number;
  readonly H: number;
  score: number;
  setScore(n: number): void;
  addScore(n: number): void;
  /** Termina la partida con la puntuación actual. */
  end(): void;
  /** Texto a la derecha de la cabecera (vidas, tiempo…). */
  hud(text: string): void;
  /** Segundos de juego (sin pausas). */
  time: number;
  keys: Set<string>;
  pointer: { x: number; y: number; down: boolean; seen: boolean };
  sfx: typeof sfx;
  skin: SkinColors;
  petName: string;
  /** Modo desafío: una sola vida. */
  oneLife: boolean;
  lives(n: number): number;
}

export interface MiniGame {
  /** Opcional: carga asíncrona antes de la cuenta atrás. */
  prepare?(ctx: GameCtx): Promise<void>;
  init(ctx: GameCtx): void;
  update(dt: number): void;
  render(g: CanvasRenderingContext2D): void;
  input(e: GameInput): void;
  onEnd?(score: number): void;
}

export interface GameMeta {
  id: string;
  name: string;
  tier: Tier;
  desc: string;
  controls: string;
  /** Puntuación que se considera "partida perfecta" (normaliza a 0–1). */
  par: number;
  icon: string;
  load: () => Promise<{ default: () => MiniGame }>;
}

export function lifeText(n: number, max: number) {
  return '♥'.repeat(Math.max(0, n)) + '♡'.repeat(Math.max(0, max - n));
}

export function timeText(sec: number) {
  return `⏱ ${Math.max(0, Math.ceil(sec))}s`;
}
