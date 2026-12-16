import type { GameCtx, MiniGame } from './framework';
import { drawScuffy, txt } from './common';

const N = 5;
const SIZE = 330;
const T = SIZE / N;
const OX = (360 - SIZE) / 2, OY = 140;
const MOVES = 500;
const LIMIT = 300;

export default (): MiniGame => {
  let c: GameCtx;
  let tiles: number[] = []; // tiles[pos] = id; id N*N-1 = hueco
  let img: HTMLCanvasElement;
  let moves = MOVES;
  let solved = false;
  let anim: { id: number; fx: number; fy: number; t: number }[] = [];

  const blank = () => tiles.indexOf(N * N - 1);
  const correct = () => tiles.filter((id, p) => id === p).length;

  function slide(pos: number) {
    const b = blank();
    const bx = b % N, by = Math.floor(b / N), px = pos % N, py = Math.floor(pos / N);
    if (bx !== px && by !== py) return false;
    const step = bx === px ? (py > by ? N : -N) : px > bx ? 1 : -1;
    let cur = b;
    while (cur !== pos) {
      const nxt = cur + step;
      anim.push({ id: tiles[nxt], fx: nxt % N, fy: Math.floor(nxt / N), t: 0 });
      tiles[cur] = tiles[nxt];
      cur = nxt;
    }
    tiles[pos] = N * N - 1;
    return true;
  }

  return {
    init(ctx) {
      c = ctx;
      img = document.createElement('canvas');
      img.width = img.height = SIZE;
      const g = img.getContext('2d')!;
      const grd = g.createLinearGradient(0, 0, SIZE, SIZE);
      grd.addColorStop(0, '#BDE8F7');
      grd.addColorStop(1, '#FCE7D6');
      g.fillStyle = grd;
      g.fillRect(0, 0, SIZE, SIZE);
      for (let i = 0; i < 18; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,217,90,.6)' : 'rgba(242,127,167,.45)';
        g.beginPath();
        g.arc((i * 73) % SIZE, (i * 131) % SIZE, 10 + (i % 4) * 4, 0, 7);
        g.fill();
      }
      drawScuffy(g, SIZE / 2, SIZE - 30, 250, ctx.skin, 'happy');
      txt(g, ctx.petName, SIZE / 2, 34, 30);
      tiles = Array.from({ length: N * N }, (_, i) => i);
      for (let i = 0; i < 400; i++) {
        const b = blank();
        const nb = [b - N, b + N, b % N ? b - 1 : -1, b % N < N - 1 ? b + 1 : -1].filter((p) => p >= 0 && p < N * N);
        const p = nb[Math.floor(Math.random() * nb.length)];
        [tiles[b], tiles[p]] = [tiles[p], tiles[b]];
      }
      anim = [];
    },
    update(dt) {
      anim = anim.filter((a) => (a.t += dt * 9) < 1);
      c.hud(`${moves} mov. · ⏱ ${Math.max(0, Math.ceil(LIMIT - c.time))}s`);
      c.setScore(solved ? 100 + Math.floor(moves / 5) : correct() * 2);
      if (solved && anim.length === 0) c.end();
      if ((moves <= 0 || c.time >= LIMIT) && !solved) c.end();
    },
    render(g) {
      g.fillStyle = '#F4EDE5';
      g.fillRect(0, 0, 360, 640);
      txt(g, `Piezas en su sitio: ${correct()}/${N * N}`, 180, 100, 18);
      g.fillStyle = '#291D19';
      g.fillRect(OX - 4, OY - 4, SIZE + 8, SIZE + 8);
      tiles.forEach((id, pos) => {
        if (id === N * N - 1 && !solved) return;
        let x = pos % N, y = Math.floor(pos / N);
        const a = anim.find((a) => a.id === id);
        if (a) {
          const e = 1 - Math.pow(1 - a.t, 3);
          x = a.fx + (x - a.fx) * e;
          y = a.fy + (y - a.fy) * e;
        }
        const sx = (id % N) * T, sy = Math.floor(id / N) * T;
        g.drawImage(img, sx, sy, T, T, OX + x * T + 1, OY + y * T + 1, T - 2, T - 2);
        if (!solved) {
          g.fillStyle = 'rgba(41,29,25,.55)';
          g.font = '700 11px system-ui';
          g.textAlign = 'left';
          g.fillText(String(id + 1), OX + x * T + 5, OY + y * T + 13);
        }
      });
      if (solved) txt(g, '¡Completado!', 180, 520, 32, '#E85A4F');
      else txt(g, 'Toca una pieza en la fila o columna del hueco', 180, 520, 14, '#7A6A62', 'center', 700);
    },
    input(e) {
      if (solved) return;
      let pos = -1;
      if (e.type === 'down') {
        const x = Math.floor((e.x - OX) / T), y = Math.floor((e.y - OY) / T);
        if (x >= 0 && y >= 0 && x < N && y < N) pos = y * N + x;
      } else if (e.type === 'key' && e.down) {
        const b = blank();
        const m: Record<string, number> = { ArrowLeft: b % N < N - 1 ? b + 1 : -1, ArrowRight: b % N ? b - 1 : -1, ArrowUp: b + N < N * N ? b + N : -1, ArrowDown: b - N };
        pos = m[e.key] ?? -1;
      }
      if (pos < 0 || pos === blank()) return;
      if (slide(pos)) {
        moves--;
        c.sfx.click();
        if (tiles.every((id, p) => id === p)) {
          solved = true;
          c.sfx.levelUp();
        }
      }
    },
  };
};
