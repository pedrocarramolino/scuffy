import type { GameCtx, MiniGame } from './framework';
import { lifeText } from './framework';
import { bg, drawScuffy, Particles, txt } from './common';

// Rompe galletas: rebota la pelota con la bandeja y rompe todas las galletas.
interface Brick { x: number; y: number; hp: number; kind: number }
const PY = 560, BR = 19;
const KINDS = [
  { body: '#D9A15B', dot: '#5B3319' },
  { body: '#F2C6D2', dot: '#E0457E' },
  { body: '#6B4425', dot: '#F4EDE5' },
];

export default (): MiniGame => {
  let c: GameCtx;
  let padX = 180, padW = 96;
  let ball = { x: 180, y: PY - 14, vx: 0, vy: 0, stuck: true };
  let bricks: Brick[] = [];
  let lives = 3, max = 3;
  let wave = 0;
  let joy = 0, sad = 0;
  let target = 180;
  const fx = new Particles();

  function build() {
    wave++;
    bricks = [];
    for (let r = 0; r < 4 + Math.min(2, wave - 1); r++) {
      for (let col = 0; col < 7; col++) {
        const off = r % 2 ? 22 : 0;
        const x = 36 + col * 46 + off;
        if (x > 330) continue;
        bricks.push({ x, y: 90 + r * 42, hp: r === 0 && wave > 1 ? 2 : 1, kind: r % 3 });
      }
    }
  }
  const speed = () => 330 + wave * 30 + Math.min(120, c.time * 2);

  return {
    init(ctx) { c = ctx; lives = max = ctx.lives(3); c.hud(lifeText(lives, max)); build(); },
    update(dt) {
      fx.update(dt);
      joy = Math.max(0, joy - dt); sad = Math.max(0, sad - dt);
      if (c.keys.has('ArrowLeft')) target -= 420 * dt;
      if (c.keys.has('ArrowRight')) target += 420 * dt;
      target = Math.max(padW / 2, Math.min(360 - padW / 2, target));
      padX += (target - padX) * Math.min(1, dt * 18);
      if (ball.stuck) { ball.x = padX; ball.y = PY - 14; return; }
      const steps = 3;
      for (let i = 0; i < steps; i++) {
        const h = dt / steps;
        ball.x += ball.vx * h; ball.y += ball.vy * h;
        if (ball.x < 9) { ball.x = 9; ball.vx = Math.abs(ball.vx); c.sfx.click(); }
        if (ball.x > 351) { ball.x = 351; ball.vx = -Math.abs(ball.vx); c.sfx.click(); }
        if (ball.y < 50) { ball.y = 50; ball.vy = Math.abs(ball.vy); c.sfx.click(); }
        // bandeja
        if (ball.vy > 0 && ball.y > PY - 12 && ball.y < PY + 6 && Math.abs(ball.x - padX) < padW / 2 + 8) {
          const k = (ball.x - padX) / (padW / 2);
          const a = -Math.PI / 2 + k * 1.05;
          const sp = speed();
          ball.vx = Math.cos(a) * sp; ball.vy = Math.sin(a) * sp;
          ball.y = PY - 12;
          c.sfx.bounce(0.6);
        }
        for (const b of bricks) {
          if (b.hp <= 0) continue;
          const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy);
          if (d < BR + 9) {
            const nx = dx / d, ny = dy / d, dot = ball.vx * nx + ball.vy * ny;
            if (dot < 0) { ball.vx -= 2 * dot * nx; ball.vy -= 2 * dot * ny; }
            ball.x = b.x + nx * (BR + 9.5); ball.y = b.y + ny * (BR + 9.5);
            b.hp--;
            if (b.hp <= 0) {
              c.addScore(1); c.sfx.pop(); joy = 0.4;
              fx.burst(b.x, b.y, [KINDS[b.kind].body, KINDS[b.kind].dot], 12, 200);
            } else c.sfx.click();
            break;
          }
        }
      }
      if (ball.y > 680) {
        lives--; c.hud(lifeText(lives, max)); c.sfx.bad(); sad = 1;
        ball.stuck = true;
        if (lives <= 0) c.end();
      }
      if (bricks.every((b) => b.hp <= 0)) {
        c.addScore(5); fx.pop(180, 300, '¡Bandeja limpia! +5', '#E85A4F'); c.sfx.levelUp();
        build(); ball.stuck = true;
      }
    },
    render(g) {
      bg(g, '#FFF6EA', '#F7E3CB');
      for (const b of bricks) {
        if (b.hp <= 0) continue;
        const k = KINDS[b.kind];
        g.beginPath(); g.arc(b.x, b.y, BR, 0, 7); g.fillStyle = k.body; g.fill();
        g.lineWidth = 3; g.strokeStyle = '#291D19'; g.stroke();
        g.fillStyle = k.dot;
        for (const [a, d] of [[0.3, 8], [2.2, 9], [4, 7], [5.3, 10], [1.2, 2]]) { g.beginPath(); g.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 2.6, 0, 7); g.fill(); }
        if (b.hp > 1) { g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(b.x, b.y, BR - 5, 0, 7); g.stroke(); }
      }
      // Scuffy asoma detrás de la bandeja y no le quita ojo a la pelota
      drawScuffy(g, padX, PY + 92, 104, c.skin, sad > 0 ? 'sad' : joy > 0 ? 'happy' : 'normal', { look: ball });
      g.fillStyle = '#E8ECF0'; g.strokeStyle = '#291D19'; g.lineWidth = 3;
      g.beginPath(); g.roundRect(padX - padW / 2, PY, padW, 12, 6); g.fill(); g.stroke();
      g.beginPath(); g.arc(ball.x, ball.y, 9, 0, 7); g.fillStyle = '#F27FA7'; g.fill(); g.stroke();
      fx.render(g);
      txt(g, `Bandeja ${wave}`, 16, 24, 15, '#A06A3A', 'left');
      if (ball.stuck) txt(g, 'Toca para lanzar · arrastra para mover', 180, 470, 14, '#A06A3A', 'center', 700);
    },
    input(e) {
      if (e.type === 'key') {
        if (e.down && (e.key === ' ' || e.key === 'ArrowUp') && ball.stuck) { ball.stuck = false; ball.vx = 90; ball.vy = -speed(); }
        return;
      }
      if (e.type === 'down' || e.type === 'move') target = e.x;
      if (e.type === 'up' && ball.stuck) { ball.stuck = false; ball.vx = (Math.random() - 0.5) * 160; ball.vy = -speed(); c.sfx.click(); }
    },
  };
};
