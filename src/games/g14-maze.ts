import type { GameCtx, MiniGame } from './framework';
import { timeText } from './framework';
import { bg, circle, drawScuffy, shuffle } from './common';

// Laberintos generados con "recursive backtracker". Bits de muro: N=1 E=2 S=4 W=8
function makeMaze(cols: number, rows: number) {
  const walls = new Array(cols * rows).fill(15);
  const seen = new Array(cols * rows).fill(false);
  const stack = [0];
  seen[0] = true;
  const dirs: [number, number, number, number][] = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const cx = cur % cols, cy = Math.floor(cur / cols);
    const opts = shuffle(dirs.filter(([dx, dy]) => {
      const nx = cx + dx, ny = cy + dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx];
    }));
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const [dx, dy, a, b] = opts[0];
    const n = (cy + dy) * cols + cx + dx;
    walls[cur] &= ~a;
    walls[n] &= ~b;
    seen[n] = true;
    stack.push(n);
  }
  return walls;
}

export default (): MiniGame => {
  let c: GameCtx;
  let cols = 6, rows = 9;
  let walls: number[] = [];
  let px = 0, py = 0;
  let dx = 0, dy = 0; // posición visual
  let left = 90;
  let level = 0;
  let swipe: { x: number; y: number } | null = null;
  let cell = 50, ox = 0, oy = 0;

  function build() {
    cols = Math.min(10, 6 + level);
    rows = Math.min(14, 9 + level);
    walls = makeMaze(cols, rows);
    cell = Math.min(340 / cols, 500 / rows);
    ox = (360 - cell * cols) / 2;
    oy = 90 + (500 - cell * rows) / 2;
    px = py = 0;
    dx = dy = 0;
  }

  function move(mx: number, my: number) {
    const w = walls[py * cols + px];
    const bit = mx === 1 ? 2 : mx === -1 ? 8 : my === 1 ? 4 : 1;
    if (w & bit) return;
    px += mx;
    py += my;
    c.sfx.click();
    if (px === cols - 1 && py === rows - 1) {
      c.addScore(10);
      c.sfx.ok();
      level++;
      left += 8;
      build();
    }
  }

  return {
    init(ctx) {
      c = ctx;
      build();
    },
    update(dt) {
      left -= dt;
      c.hud(`${timeText(left)} · nivel ${level + 1}`);
      dx += (px - dx) * Math.min(1, dt * 18);
      dy += (py - dy) * Math.min(1, dt * 18);
      if (left <= 0) c.end();
    },
    render(g) {
      bg(g, '#F3E8FF', '#E3D2F7');
      g.fillStyle = '#fff';
      g.fillRect(ox, oy, cell * cols, cell * rows);
      g.strokeStyle = '#291D19';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const w = walls[y * cols + x];
        const X = ox + x * cell, Y = oy + y * cell;
        if (w & 1) { g.moveTo(X, Y); g.lineTo(X + cell, Y); }
        if (w & 8) { g.moveTo(X, Y); g.lineTo(X, Y + cell); }
        if (x === cols - 1 && w & 2) { g.moveTo(X + cell, Y); g.lineTo(X + cell, Y + cell); }
        if (y === rows - 1 && w & 4) { g.moveTo(X, Y + cell); g.lineTo(X + cell, Y + cell); }
      }
      g.stroke();
      const gx = ox + (cols - 0.5) * cell, gy = oy + (rows - 0.5) * cell;
      circle(g, gx, gy, cell * 0.3, '#F27FA7');
      g.beginPath();
      g.arc(gx, gy, cell * 0.18, 0.3, 4);
      g.lineWidth = 2;
      g.stroke();
      drawScuffy(g, ox + (dx + 0.5) * cell, oy + (dy + 0.86) * cell, cell * 0.8, c.skin, 'happy');
    },
    input(e) {
      if (e.type === 'key') {
        if (!e.down) return;
        const m: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
        const d = m[e.key];
        if (d) move(d[0], d[1]);
        return;
      }
      if (e.type === 'down') swipe = { x: e.x, y: e.y };
      if (e.type === 'up' && swipe) {
        let ddx = e.x - swipe.x, ddy = e.y - swipe.y;
        if (Math.hypot(ddx, ddy) < 16) {
          // toque: dirección hacia el punto tocado desde Scuffy
          ddx = e.x - (ox + (px + 0.5) * cell);
          ddy = e.y - (oy + (py + 0.5) * cell);
        }
        if (Math.abs(ddx) > Math.abs(ddy)) move(Math.sign(ddx), 0);
        else move(0, Math.sign(ddy));
        swipe = null;
      }
    },
  };
};
