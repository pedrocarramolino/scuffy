// Corredor lateral compartido por "Carrera del parque" y "Carrera nocturna".
import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, circle, drawScuffy, drawSymbol, pick, rr, txt } from './common';

interface Obs { x: number; kind: 'bush' | 'log' | 'bird'; w: number }
interface Pickup { x: number; y: number; kind: 'coin' | 'battery' }

const GROUND = 520;
const PX = 80;

export function runnerGame(dark: boolean): () => MiniGame {
  return () => {
    let c: GameCtx;
    let y = 0, vy = 0, onGround = true, duck = false;
    let speed = 230;
    let dist = 0;
    let obs: Obs[] = [];
    let picks: Pickup[] = [];
    let nextObs = 400;
    let lives = 3, max = 3;
    let inv = 0;
    let bonus = 0;
    let battery = 100;
    let scroll = 0;
    let duckHeld = false;

    function jump() {
      if (onGround) {
        vy = -760;
        onGround = false;
        c.sfx.boing();
      }
    }

    return {
      init(ctx) {
        c = ctx;
        lives = max = ctx.lives(3);
      },
      update(dt) {
        speed = 230 + c.time * 7;
        dist += speed * dt;
        scroll += speed * dt;
        duck = (duckHeld || c.keys.has('ArrowDown') || c.keys.has('s')) && onGround;
        if (!onGround) {
          vy += 2200 * dt;
          y += vy * dt;
          if (y >= 0) {
            y = 0;
            vy = 0;
            onGround = true;
          }
        }
        nextObs -= speed * dt;
        if (nextObs <= 0) {
          const kind: Obs['kind'] = c.time > 8 && Math.random() < 0.35 ? 'bird' : pick(['bush', 'log'] as const);
          obs.push({ x: 400, kind, w: kind === 'log' ? 54 : 40 });
          nextObs = Math.max(210, 420 - c.time * 4) + Math.random() * 220;
          if (Math.random() < 0.5) picks.push({ x: 400 + 120, y: GROUND - (Math.random() < 0.5 ? 40 : 150), kind: dark && Math.random() < 0.45 ? 'battery' : 'coin' });
        }
        for (const o of obs) o.x -= speed * dt;
        for (const p of picks) p.x -= speed * dt;
        obs = obs.filter((o) => o.x > -80);
        picks = picks.filter((p) => p.x > -40);
        inv = Math.max(0, inv - dt);
        // colisiones
        const ph = duck ? 34 : 64;
        const top = GROUND + y - ph;
        const bottom = GROUND + y;
        for (const o of obs) {
          if (inv > 0 || Math.abs(o.x - PX) > o.w / 2 + 22) continue;
          const oTop = o.kind === 'bird' ? GROUND - 110 : GROUND - (o.kind === 'log' ? 30 : 42);
          const oBot = o.kind === 'bird' ? GROUND - 56 : GROUND;
          if (bottom > oTop && top < oBot) {
            lives--;
            inv = 1.2;
            c.sfx.bad();
            if (lives <= 0) return c.end();
          }
        }
        picks = picks.filter((p) => {
          if (Math.abs(p.x - PX) < 28 && Math.abs(p.y - (GROUND + y - 30)) < 44) {
            if (p.kind === 'coin') bonus += 5;
            else battery = Math.min(100, battery + 45);
            c.sfx.coin();
            return false;
          }
          return true;
        });
        if (dark) battery = Math.max(0, battery - dt * 5);
        c.setScore(Math.floor(dist / 25) + bonus);
        c.hud(`${lifeText(lives, max)}${dark ? ` · 🔋${Math.round(battery)}%` : ''}`);
      },
      render(g) {
        if (dark) bg(g, '#0E0B22', '#1D1840');
        else bg(g, '#BDE8F7', '#E7F6FD');
        // colinas
        g.fillStyle = dark ? '#1C2A2A' : '#A6D98B';
        for (let i = -1; i < 4; i++) {
          const x = i * 180 - ((scroll * 0.3) % 180);
          g.beginPath();
          g.ellipse(x + 90, GROUND + 10, 120, 70, 0, Math.PI, 0);
          g.fill();
        }
        g.fillStyle = dark ? '#243326' : '#8BCB5C';
        g.fillRect(0, GROUND, 360, 120);
        g.fillStyle = dark ? '#1A261C' : '#7BB54E';
        for (let i = 0; i < 10; i++) g.fillRect(((i * 50 - scroll) % 500 + 500) % 500 - 40, GROUND + 20, 18, 6);
        for (const o of obs) {
          if (o.kind === 'bush') {
            circle(g, o.x - 10, GROUND - 16, 18, '#4E9A3F');
            circle(g, o.x + 10, GROUND - 20, 20, '#5DAA4A');
          } else if (o.kind === 'log') {
            rr(g, o.x - o.w / 2, GROUND - 30, o.w, 30, 12);
            g.fillStyle = '#9A6B44';
            g.fill();
            g.lineWidth = 3;
            g.strokeStyle = '#291D19';
            g.stroke();
          } else {
            const fl = Math.sin(c.time * 20) * 8;
            g.fillStyle = '#5B6B8C';
            g.beginPath();
            g.ellipse(o.x, GROUND - 84, 20, 12, 0, 0, 7);
            g.moveTo(o.x - 4, GROUND - 88);
            g.lineTo(o.x + 10, GROUND - 104 - fl);
            g.lineTo(o.x + 14, GROUND - 86);
            g.fill();
            g.lineWidth = 3;
            g.strokeStyle = '#291D19';
            g.stroke();
            g.fillStyle = '#F5B82E';
            g.beginPath();
            g.moveTo(o.x - 20, GROUND - 86);
            g.lineTo(o.x - 30, GROUND - 82);
            g.lineTo(o.x - 20, GROUND - 79);
            g.fill();
          }
        }
        for (const p of picks) {
          if (p.kind === 'coin') circle(g, p.x, p.y, 11, '#FFD95A');
          else drawSymbol(g, 'bolt', p.x, p.y, 30);
        }
        g.save();
        if (inv > 0 && Math.floor(inv * 10) % 2 === 0) g.globalAlpha = 0.4;
        drawScuffy(g, PX, GROUND + y, 70, c.skin, inv > 0 ? 'sad' : onGround ? 'normal' : 'happy', { squash: duck ? 0.6 : 1 });
        g.restore();
        if (dark) {
          const r = 50 + battery * 1.9;
          const grd = g.createRadialGradient(PX + 70, GROUND - 40, r * 0.15, PX + 70, GROUND - 40, r);
          grd.addColorStop(0, 'rgba(5,4,15,0)');
          grd.addColorStop(1, 'rgba(5,4,15,.96)');
          g.fillStyle = grd;
          g.fillRect(0, 0, 360, 640);
        }
        txt(g, `${Math.floor(dist / 25)} m`, 180, 40, 22, dark ? '#FFE9A8' : '#291D19');
        txt(g, 'Arriba: saltar · Abajo (mantén): agacharse', 180, 600, 13, dark ? '#9C93C9' : '#4E7A3A', 'center', 700);
      },
      input(e) {
        if (e.type === 'down') {
          if (e.y > 420) duckHeld = true;
          else jump();
        } else if (e.type === 'up') duckHeld = false;
        else if (e.type === 'key' && e.down && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w')) jump();
      },
    };
  };
}
