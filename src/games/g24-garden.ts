import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, circle, drawScuffy, inRect, rand, rr, txt } from './common';

const ROWS = 5, COLS = 6;
const CELL = 50;
const OX = 52, OY = 110;
type Tool = 'scare' | 'water';
const COST: Record<Tool, number> = { scare: 3, water: 5 };

interface Unit { row: number; col: number; kind: Tool; hp: number; cd: number }
interface Bug { row: number; x: number; hp: number; maxHp: number; speed: number; eating: Unit | null; hit: number }
interface Drop { row: number; x: number }

export default (): MiniGame => {
  let c: GameCtx;
  let units: Unit[] = [];
  let bugs: Bug[] = [];
  let drops: Drop[] = [];
  let seeds = 6;
  let seedT = 0;
  let spawn = 4;
  let tool: Tool = 'water';
  let carrots = [true, true, true, true, true];
  let lives = 3, max = 3;
  const BTNS: Record<Tool, { x: number; y: number; w: number; h: number }> = {
    water: { x: 24, y: 540, w: 150, h: 70 },
    scare: { x: 186, y: 540, w: 150, h: 70 },
  };

  return {
    init(ctx) {
      c = ctx;
      lives = max = ctx.lives(3);
      ctx.hud(lifeText(lives, max));
    },
    update(dt) {
      seedT += dt;
      if (seedT >= 1.8) {
        seedT = 0;
        seeds++;
      }
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(1.1, 4 - c.time / 25);
        const hp = 3 + Math.floor(c.time / 30);
        bugs.push({ row: Math.floor(rand(0, ROWS)), x: 380, hp, maxHp: hp, speed: rand(16, 22) + c.time * 0.15, eating: null, hit: 0 });
      }
      for (const u of units) {
        if (u.kind !== 'water') continue;
        u.cd -= dt;
        const target = bugs.some((b) => b.row === u.row && b.x > OX + u.col * CELL);
        if (u.cd <= 0 && target) {
          u.cd = 1.2;
          drops.push({ row: u.row, x: OX + u.col * CELL + CELL / 2 + 10 });
        }
      }
      for (const d of drops) d.x += 260 * dt;
      for (const b of bugs) {
        b.hit = Math.max(0, b.hit - dt);
        const blocker = units.find((u) => u.row === b.row && Math.abs(OX + u.col * CELL + CELL / 2 - b.x) < 26);
        if (blocker) {
          blocker.hp -= dt;
          if (blocker.hp <= 0) units = units.filter((u) => u !== blocker);
        } else b.x -= b.speed * dt;
      }
      drops = drops.filter((d) => {
        const b = bugs.find((b) => b.row === d.row && Math.abs(b.x - d.x) < 16);
        if (b) {
          b.hp--;
          b.hit = 0.15;
          return false;
        }
        return d.x < 380;
      });
      bugs = bugs.filter((b) => {
        if (b.hp <= 0) {
          c.addScore(1);
          c.sfx.pop();
          return false;
        }
        if (b.x < OX - 10) {
          if (carrots[b.row]) {
            carrots[b.row] = false;
            lives--;
            c.sfx.bad();
            c.hud(lifeText(lives, max));
            if (lives <= 0) c.end();
          } else {
            lives--;
            c.hud(lifeText(lives, max));
            if (lives <= 0) c.end();
          }
          return false;
        }
        return true;
      });
    },
    render(g) {
      bg(g, '#CFEAB8', '#A9D58C');
      txt(g, `🌱 Semillas: ${seeds}`, 180, 60, 18);
      for (let r = 0; r < ROWS; r++) {
        for (let k = 0; k < COLS; k++) {
          g.fillStyle = (r + k) % 2 ? '#8A5A3B' : '#9A6B44';
          g.fillRect(OX + k * CELL, OY + r * CELL * 1.6, CELL, CELL * 1.6);
        }
        // zanahoria
        if (carrots[r]) {
          const y = OY + r * CELL * 1.6 + 40;
          g.fillStyle = '#F08A24';
          g.beginPath();
          g.moveTo(20, y - 14);
          g.lineTo(38, y - 14);
          g.lineTo(29, y + 18);
          g.closePath();
          g.fill();
          g.lineWidth = 2.5;
          g.strokeStyle = '#291D19';
          g.stroke();
          g.fillStyle = '#6BBF59';
          g.fillRect(25, y - 24, 8, 10);
        }
      }
      for (const u of units) {
        const x = OX + u.col * CELL + CELL / 2, y = OY + u.row * CELL * 1.6 + 40;
        if (u.kind === 'water') {
          rr(g, x - 14, y - 8, 28, 24, 6);
          g.fillStyle = '#6EC1F0';
          g.fill();
          g.lineWidth = 2.5;
          g.strokeStyle = '#291D19';
          g.stroke();
          g.beginPath();
          g.moveTo(x + 10, y);
          g.lineTo(x + 22, y - 10);
          g.stroke();
        } else {
          g.strokeStyle = '#7A4E2C';
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(x, y + 20);
          g.lineTo(x, y - 18);
          g.moveTo(x - 18, y - 6);
          g.lineTo(x + 18, y - 6);
          g.stroke();
          circle(g, x, y - 24, 11, '#F2C94C');
          g.fillStyle = '#E2574C';
          g.fillRect(x - 13, y - 36, 26, 6);
          g.fillStyle = 'rgba(0,0,0,.25)';
          g.fillRect(x - 14, y + 22, 28 * Math.max(0, u.hp / 8), 4);
        }
      }
      for (const d of drops) circle(g, d.x, OY + d.row * CELL * 1.6 + 36, 5, '#3BA7E0', false);
      for (const b of bugs) {
        const y = OY + b.row * CELL * 1.6 + 40;
        circle(g, b.x, y, 14, b.hit > 0 ? '#fff' : '#5B3F8C');
        circle(g, b.x - 12, y - 4, 7, '#3A2A5C');
        g.strokeStyle = '#291D19';
        g.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
          g.beginPath();
          g.moveTo(b.x + i * 6, y + 10);
          g.lineTo(b.x + i * 8, y + 18 + Math.sin(c.time * 20 + i) * 2);
          g.stroke();
        }
        g.fillStyle = '#E85A4F';
        g.fillRect(b.x - 12, y - 24, 24 * (b.hp / b.maxHp), 4);
      }
      for (const k of ['water', 'scare'] as Tool[]) {
        const r = BTNS[k];
        rr(g, r.x, r.y, r.w, r.h, 16);
        g.fillStyle = tool === k ? '#FFF4C2' : '#fff';
        g.fill();
        g.lineWidth = tool === k ? 5 : 3;
        g.strokeStyle = '#291D19';
        g.stroke();
        txt(g, k === 'water' ? 'Aspersor' : 'Espantapájaros', r.x + r.w / 2, r.y + 24, k === 'water' ? 18 : 15);
        txt(g, `${COST[k]} semillas`, r.x + r.w / 2, r.y + 50, 13, seeds >= COST[k] ? '#4E7A3A' : '#B23A2E', 'center', 700);
      }
      drawScuffy(g, 330, 100, 44, c.skin, lives < max ? 'sad' : 'normal');
    },
    input(e) {
      if (e.type !== 'down') return;
      for (const k of ['water', 'scare'] as Tool[]) if (inRect(e.x, e.y, BTNS[k])) {
        tool = k;
        c.sfx.click();
        return;
      }
      const col = Math.floor((e.x - OX) / CELL);
      const row = Math.floor((e.y - OY) / (CELL * 1.6));
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
      if (units.some((u) => u.row === row && u.col === col)) return;
      if (seeds < COST[tool]) {
        c.sfx.bad();
        return;
      }
      seeds -= COST[tool];
      units.push({ row, col, kind: tool, hp: tool === 'scare' ? 8 : 4, cd: 0 });
      c.sfx.pop();
    },
  };
};
