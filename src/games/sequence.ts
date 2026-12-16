// Lógica compartida por "Secuencia de colores" y "Memoria a oscuras".
import type { GameCtx, MiniGame } from './framework';
import { bg, rr, txt } from './common';

const PADS = [
  { color: '#E85A4F', note: 0 },
  { color: '#4A90E2', note: 2 },
  { color: '#6BBF59', note: 4 },
  { color: '#FFD95A', note: 5 },
];
const RECTS = PADS.map((_, i) => ({ x: 30 + (i % 2) * 155, y: 200 + Math.floor(i / 2) * 175, w: 145, h: 160 }));

export function sequenceGame(dark: boolean): () => MiniGame {
  return () => {
    let c: GameCtx;
    const seq: number[] = [];
    let phase: 'show' | 'input' | 'pause' = 'pause';
    let idx = 0;
    let timer = 0.8;
    let lit = -1;
    let litT = 0;

    function extend() {
      seq.push(Math.floor(Math.random() * 4));
      phase = 'pause';
      timer = 0.7;
      idx = 0;
    }

    function light(i: number, t = 0.35) {
      lit = i;
      litT = t;
      c.sfx.note(PADS[i].note + (dark ? 0 : 0), 0.3);
    }

    return {
      init(ctx) {
        c = ctx;
        extend();
      },
      update(dt) {
        litT -= dt;
        if (litT <= 0) lit = -1;
        const speed = Math.max(0.28, 0.6 - seq.length * 0.025);
        if (phase === 'pause') {
          timer -= dt;
          if (timer <= 0) {
            phase = 'show';
            timer = 0;
            idx = 0;
          }
        } else if (phase === 'show') {
          timer -= dt;
          if (timer <= 0) {
            if (idx < seq.length) {
              // En la versión a oscuras no se ilumina: solo suena.
              if (dark) {
                c.sfx.note(PADS[seq[idx]].note, 0.3);
              } else light(seq[idx], speed * 0.7);
              idx++;
              timer = speed;
            } else {
              phase = 'input';
              idx = 0;
            }
          }
        }
        c.hud(`Ronda ${seq.length}`);
      },
      render(g) {
        bg(g, dark ? '#16122B' : '#FFF4DE', dark ? '#2A2150' : '#F4EDE5');
        txt(g, phase === 'input' ? '¡Tu turno!' : dark ? 'Escucha…' : 'Mira…', 180, 120, 28, dark ? '#fff' : '#291D19');
        PADS.forEach((p, i) => {
          const r = RECTS[i];
          const on = lit === i;
          rr(g, r.x, r.y + (on ? 4 : 0), r.w, r.h, 26);
          g.fillStyle = dark ? (on ? '#5B4E8F' : '#3A3163') : on ? '#fff' : p.color;
          g.fill();
          g.lineWidth = 4;
          g.strokeStyle = dark ? '#8C80C2' : '#291D19';
          g.stroke();
          if (on && !dark) {
            rr(g, r.x + 8, r.y + 12, r.w - 16, r.h - 16, 20);
            g.fillStyle = p.color;
            g.globalAlpha = 0.5;
            g.fill();
            g.globalAlpha = 1;
          }
        });
      },
      input(e) {
        let i = -1;
        if (e.type === 'down') i = RECTS.findIndex((r) => e.x >= r.x && e.x <= r.x + r.w && e.y >= r.y && e.y <= r.y + r.h);
        else if (e.type === 'key' && e.down) i = ['1', '2', '3', '4'].indexOf(e.key);
        if (i < 0 || phase !== 'input') return;
        light(i, 0.2);
        if (seq[idx] !== i) {
          c.sfx.bad();
          c.end();
          return;
        }
        idx++;
        if (idx >= seq.length) {
          c.addScore(1);
          c.sfx.ok();
          extend();
        }
      },
    };
  };
}
