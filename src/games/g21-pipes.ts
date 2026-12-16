import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, button, inRect, shuffle, txt } from './common';

// Conexiones: N=1 E=2 S=4 W=8
const COLS = 5, ROWS = 7;
const CELL = 64;
const OX = (360 - COLS * CELL) / 2, OY = 90;
const rot = (m: number) => ((m << 1) | (m >> 3)) & 15;
const DIRS: [number, number, number, number][] = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];

export default (): MiniGame => {
  let c: GameCtx;
  let grid: number[] = [];
  let inRow = 0, outRow = 0;
  let left = 25;
  let level = 0;
  let flow: Set<number> | null = null;
  let flowT = 0;
  let solved = false;
  const BTN = { x: 90, y: 560, w: 180, h: 56 };

  function build() {
    // camino aleatorio de izquierda a derecha
    for (let tries = 0; tries < 200; tries++) {
      inRow = Math.floor(Math.random() * ROWS);
      const path: number[] = [inRow * COLS];
      const seen = new Set(path);
      let ok = false;
      for (let steps = 0; steps < 60; steps++) {
        const cur = path[path.length - 1];
        const x = cur % COLS, y = Math.floor(cur / COLS);
        if (x === COLS - 1 && Math.random() < 0.5) { ok = true; break; }
        const opts = shuffle(DIRS.filter(([dx, dy]) => {
          const nx = x + dx, ny = y + dy;
          return nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && !seen.has(ny * COLS + nx) && dx !== -1;
        }));
        if (!opts.length) break;
        const n = (y + opts[0][1]) * COLS + x + opts[0][0];
        path.push(n);
        seen.add(n);
      }
      const last = path[path.length - 1];
      if (!ok && last % COLS !== COLS - 1) continue;
      outRow = Math.floor(last / COLS);
      grid = Array.from({ length: COLS * ROWS }, () => (Math.random() < 0.5 ? 5 : 3));
      path.forEach((cell, i) => {
        const x = cell % COLS, y = Math.floor(cell / COLS);
        const link = (o: number) => {
          const ox = o % COLS, oy = Math.floor(o / COLS);
          return ox > x ? 2 : ox < x ? 8 : oy > y ? 4 : 1;
        };
        const a = i === 0 ? 8 : link(path[i - 1]);
        const b = i === path.length - 1 ? 2 : link(path[i + 1]);
        grid[cell] = a | b;
      });
      // girar todas las piezas al azar
      grid = grid.map((m) => {
        let r = m;
        for (let k = Math.floor(Math.random() * 4); k > 0; k--) r = rot(r);
        return r;
      });
      return;
    }
  }

  function check() {
    const reached = new Set<number>();
    let cur = inRow * COLS;
    let from = 8;
    let success = false;
    for (let i = 0; i < COLS * ROWS + 1; i++) {
      const m = grid[cur];
      if (!(m & from) || reached.has(cur)) break;
      reached.add(cur);
      const outBit = m & ~from;
      const d = DIRS.find(([, , bit]) => bit === outBit);
      if (!d) break;
      const x = cur % COLS, y = Math.floor(cur / COLS);
      if (x === COLS - 1 && outBit === 2 && y === outRow) { success = true; break; }
      const nx = x + d[0], ny = y + d[1];
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) break;
      cur = ny * COLS + nx;
      from = d[3];
    }
    flow = reached;
    flowT = 0;
    solved = success;
  }

  return {
    init(ctx) {
      c = ctx;
      build();
    },
    update(dt) {
      if (flow) {
        flowT += dt;
        if (flowT > 1.1) {
          if (solved) {
            c.addScore(10 + Math.floor(left / 2));
            c.sfx.ok();
            level++;
            left = Math.max(12, 25 - level * 2);
            flow = null;
            build();
          } else {
            c.sfx.bad();
            c.end();
          }
        }
        return;
      }
      left -= dt;
      c.hud(`${timeText(left)} · nivel ${level + 1}`);
      if (left <= 0) check();
    },
    render(g) {
      bg(g, '#E6F1F7', '#CFE3EE');
      g.fillStyle = '#6EC1F0';
      g.fillRect(0, OY + inRow * CELL + CELL / 2 - 9, OX, 18);
      g.fillStyle = '#6BBF59';
      g.fillRect(OX + COLS * CELL, OY + outRow * CELL + CELL / 2 - 9, OX, 18);
      for (let i = 0; i < grid.length; i++) {
        const x = OX + (i % COLS) * CELL, y = OY + Math.floor(i / COLS) * CELL;
        g.fillStyle = '#fff';
        g.strokeStyle = '#B8CCD8';
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(x + 2, y + 2, CELL - 4, CELL - 4, 10);
        g.fill();
        g.stroke();
        const m = grid[i];
        const cx = x + CELL / 2, cy = y + CELL / 2;
        const wet = flow?.has(i) && flowT > [...flow].indexOf(i) * (1 / Math.max(1, flow.size));
        for (const lw of [18, 10]) {
          g.strokeStyle = lw === 18 ? '#291D19' : wet ? '#3BA7E0' : '#B7A79B';
          g.lineWidth = lw;
          g.lineCap = 'round';
          g.beginPath();
          if (m & 1) { g.moveTo(cx, cy); g.lineTo(cx, y); }
          if (m & 2) { g.moveTo(cx, cy); g.lineTo(x + CELL, cy); }
          if (m & 4) { g.moveTo(cx, cy); g.lineTo(cx, y + CELL); }
          if (m & 8) { g.moveTo(cx, cy); g.lineTo(x, cy); }
          g.stroke();
        }
      }
      txt(g, 'Lleva el agua de la izquierda a la salida verde', 180, 60, 14, '#3A5A6B', 'center', 700);
      if (!flow) button(g, BTN, 'Abrir agua', '#6EC1F0', 22);
    },
    input(e) {
      if (e.type !== 'down' || flow) return;
      if (inRect(e.x, e.y, BTN)) return check();
      const cx = Math.floor((e.x - OX) / CELL), cy = Math.floor((e.y - OY) / CELL);
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return;
      const i = cy * COLS + cx;
      grid[i] = rot(grid[i]);
      c.sfx.click();
    },
  };
};
