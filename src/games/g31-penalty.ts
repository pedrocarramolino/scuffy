import type { GameCtx, MiniGame } from './framework';
import { bg, drawBall, drawScuffy, Particles, rand, txt } from './common';
import { getSkin } from '../pet/skins';

// Penaltis: desliza el balón hacia la portería y engaña al portero.
const SHOTS = 10;
const GOAL = { l: 66, r: 294, top: 150, bottom: 268 };
const SPOT = { x: 180, y: 560 };
const KEEPER = getSkin('skin-carbon');

export default (): MiniGame => {
  let c: GameCtx;
  let shot = 0;
  let ball = { x: SPOT.x, y: SPOT.y, r: 24, rot: 0 };
  let flight: { t: number; fx: number; fy: number; tx: number; ty: number; curve: number } | null = null;
  let kx = 180, kTarget = 180, kJump = 0, kRot = 0;
  let result: { t: number; text: string; good: boolean } | null = null;
  let down: { x: number; y: number; t: number } | null = null;
  let netWave = 0;
  const fx = new Particles();
  const results: boolean[] = [];
  let clock = 0;

  function resetShot() {
    ball = { x: SPOT.x, y: SPOT.y, r: 24, rot: 0 };
    flight = null; kTarget = 180; kJump = 0; kRot = 0; clock = 0;
  }
  function kick(tx: number, ty: number) {
    flight = { t: 0, fx: ball.x, fy: ball.y, tx, ty, curve: 0 };
    // el portero adivina… cada vez mejor
    const err = Math.max(25, 110 - shot * 8);
    kTarget = Math.max(GOAL.l + 30, Math.min(GOAL.r - 30, Math.random() < 0.25 ? rand(GOAL.l + 30, GOAL.r - 30) : tx + rand(-err, err)));
    c.sfx.kick();
  }

  return {
    init(ctx) { c = ctx; c.hud(`⚽ 0/${SHOTS}`); },
    update(dt) {
      fx.update(dt);
      netWave = Math.max(0, netWave - dt);
      if (!flight && !result) {
        kTarget = 180 + Math.sin(c.time * 1.6) * 40;
        // si tardas mucho, Scuffy chuta flojito él solo
        clock += dt;
        if (clock > 12) kick(180 + rand(-30, 30), GOAL.bottom - 10);
      }
      kx += (kTarget - kx) * Math.min(1, dt * (flight ? 7 : 3));
      if (flight) {
        flight.t += dt / 0.6;
        const t = Math.min(1, flight.t);
        const e = 1 - Math.pow(1 - t, 2);
        ball.x = flight.fx + (flight.tx - flight.fx) * e + Math.sin(t * Math.PI) * flight.curve;
        ball.y = flight.fy + (flight.ty - flight.fy) * e - Math.sin(t * Math.PI) * 40;
        ball.r = 24 - 12 * e;
        ball.rot += dt * 14;
        if (t > 0.15) { kJump = Math.min(1, kJump + dt * 4); kRot = Math.max(-1, Math.min(1, (kTarget - 180) / 110)) * 0.9 * kJump; }
        if (t >= 1) {
          const inside = ball.x > GOAL.l + 8 && ball.x < GOAL.r - 8 && ball.y > GOAL.top + 6 && ball.y < GOAL.bottom;
          const saved = inside && Math.abs(ball.x - kx) < 46 + 30 * kJump && ball.y > GOAL.top + 40 - 50 * kJump;
          shot++;
          if (inside && !saved) {
            c.addScore(1); c.sfx.ok(); netWave = 0.6;
            fx.burst(ball.x, ball.y, ['#FFD95A', '#E85A4F', '#6EC1F0', '#fff'], 22, 300);
            result = { t: 1.1, text: '¡GOOOL!', good: true }; results.push(true);
          } else {
            c.sfx.bad();
            result = { t: 1.1, text: saved ? '¡Parada!' : '¡Fuera!', good: false }; results.push(false);
          }
          flight = null;
          c.hud(`⚽ ${c.score}/${shot}`);
        }
      }
      if (result) {
        result.t -= dt;
        if (result.t <= 0) {
          result = null;
          if (shot >= SHOTS) c.end(); else resetShot();
        }
      }
    },
    render(g) {
      bg(g, '#BFE6FA', '#DFF4FD');
      // gradas
      g.fillStyle = '#9FC7DE'; g.fillRect(0, 70, 360, 60);
      for (let i = 0; i < 24; i++) { g.fillStyle = ['#F27FA7', '#FFD95A', '#6BBF59', '#fff'][i % 4]; g.beginPath(); g.arc(10 + i * 15, 92 + (i % 2) * 14, 6, 0, 7); g.fill(); }
      // césped con franjas
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7CC25A' : '#8BCB5C'; g.fillRect(0, 130 + i * 65, 360, 65); }
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(20, 290); g.lineTo(340, 290); g.moveTo(40, 290); g.lineTo(24, 420); g.lineTo(336, 420); g.lineTo(320, 290); g.stroke();
      g.beginPath(); g.arc(SPOT.x, SPOT.y + 6, 4, 0, 7); g.fillStyle = '#fff'; g.fill();
      // red
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(GOAL.l, GOAL.top, GOAL.r - GOAL.l, GOAL.bottom - GOAL.top);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5;
      const wob = netWave > 0 ? Math.sin(netWave * 30) * netWave * 6 : 0;
      for (let x = GOAL.l; x <= GOAL.r; x += 16) { g.beginPath(); g.moveTo(x, GOAL.top); g.lineTo(x + wob, GOAL.bottom); g.stroke(); }
      for (let y = GOAL.top; y <= GOAL.bottom; y += 16) { g.beginPath(); g.moveTo(GOAL.l, y); g.lineTo(GOAL.r, y + wob * 0.5); g.stroke(); }
      // portero
      const kFace = result ? (result.good ? 'sad' : 'happy') : 'surprised';
      drawScuffy(g, kx + kRot * 40, GOAL.bottom + 4 - kJump * 30, 96, KEEPER, kFace, { rot: kRot, look: ball });
      for (const s of [-1, 1]) {
        const gx = kx + kRot * 40 + s * 46 + kRot * 20, gy = GOAL.bottom - 58 - kJump * 40 + s * kRot * 26;
        g.beginPath(); g.arc(gx, gy, 12, 0, 7); g.fillStyle = '#FFD95A'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#291D19'; g.stroke();
      }
      // postes
      g.strokeStyle = '#291D19'; g.lineWidth = 10; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(GOAL.l, GOAL.bottom + 2); g.lineTo(GOAL.l, GOAL.top); g.lineTo(GOAL.r, GOAL.top); g.lineTo(GOAL.r, GOAL.bottom + 2); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
      // sombra y balón
      g.fillStyle = 'rgba(41,29,25,.18)'; g.beginPath(); g.ellipse(ball.x, (flight ? ball.y + 40 * Math.sin(Math.min(1, flight.t) * Math.PI) : ball.y) + ball.r * 0.9, ball.r * 0.9, ball.r * 0.3, 0, 0, 7); g.fill();
      drawBall(g, 'soccer', ball.x, ball.y, ball.r, ball.rot);
      // nuestro Scuffy
      drawScuffy(g, 62, 636, 92, c.skin, result ? (result.good ? 'happy' : 'sad') : 'normal', { look: ball });
      // marcador de tiros
      for (let i = 0; i < SHOTS; i++) {
        g.beginPath(); g.arc(120 + i * 22, 616, 7, 0, 7);
        g.fillStyle = i < results.length ? (results[i] ? '#6BBF59' : '#E85A4F') : 'rgba(255,255,255,.7)';
        g.fill(); g.lineWidth = 2; g.strokeStyle = '#291D19'; g.stroke();
      }
      fx.render(g);
      if (result) txt(g, result.text, 180, 340, 40, result.good ? '#E85A4F' : '#291D19');
      else if (!flight && shot === 0) txt(g, 'Desliza el balón hacia la portería', 180, 470, 15, '#1F4F2A', 'center', 700);
    },
    input(e) {
      if (e.type === 'key') return;
      if (flight || result) { if (e.type === 'up') down = null; return; }
      if (e.type === 'down' && Math.hypot(e.x - ball.x, e.y - ball.y) < 80) down = { x: e.x, y: e.y, t: performance.now() };
      else if (e.type === 'up' && down) {
        const dx = e.x - down.x, dy = e.y - down.y;
        down = null;
        if (dy > -40) return;
        const len = Math.min(420, -dy);
        const tx = SPOT.x + dx * (380 / Math.max(120, -dy)) * 0.9;
        const ty = GOAL.bottom - 10 - Math.max(0, len - 90) * 0.42;
        kick(tx, ty);
      }
    },
  };
};
