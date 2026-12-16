import type { GameCtx, MiniGame } from './framework';
import { bg, circle, drawScuffy, rand, txt } from './common';

export default (): MiniGame => {
  let c: GameCtx;
  let th = 0.02, om = 0;
  let wind = 0, windT = 1, windTarget = 0;
  let held = 0;
  let secs = 0;
  let ballX = 180;
  let ballRot = 0;
  return {
    init(ctx) {
      c = ctx;
    },
    update(dt) {
      windT -= dt;
      if (windT <= 0) {
        windT = rand(1, 3);
        windTarget = rand(-1, 1) * Math.min(3.2, 0.6 + c.time / 18);
      }
      wind += (windTarget - wind) * Math.min(1, dt * 2);
      let ctl = held;
      if (c.keys.has('ArrowLeft') || c.keys.has('a')) ctl = -1;
      if (c.keys.has('ArrowRight') || c.keys.has('d')) ctl = 1;
      // péndulo invertido
      const acc = 7.5 * Math.sin(th) + wind - ctl * 9 - om * 0.6;
      om += acc * dt;
      th += om * dt;
      ballX += om * -40 * dt + ctl * 40 * dt;
      ballX = Math.max(60, Math.min(300, ballX));
      ballRot += (ctl * 4 - om) * dt;
      secs += dt;
      c.setScore(Math.floor(secs));
      c.hud(`Viento ${wind > 0.4 ? '→' : wind < -0.4 ? '←' : '·'}`);
      if (Math.abs(th) > 0.95) {
        c.sfx.bad();
        c.end();
      }
    },
    render(g) {
      bg(g, '#FFE7C2', '#FCE7D6');
      // carpa de circo
      g.fillStyle = '#E2574C';
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.moveTo(i * 45, 0);
        g.lineTo(i * 45 + 22, 0);
        g.lineTo(180, 140);
        g.fill();
      }
      g.fillStyle = '#C98650';
      g.fillRect(0, 560, 360, 80);
      const by = 520;
      circle(g, ballX, by, 40, '#4A90E2', true, 4);
      g.save();
      g.translate(ballX, by);
      g.rotate(ballRot);
      g.strokeStyle = '#FFD95A';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(0, 0, 26, 0, Math.PI);
      g.stroke();
      g.restore();
      drawScuffy(g, ballX, by - 38, 90, c.skin, Math.abs(th) > 0.5 ? 'surprised' : 'normal', { rot: th });
      // indicador de inclinación
      g.strokeStyle = '#291D19';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(180, 210, 60, Math.PI * 1.2, Math.PI * 1.8);
      g.stroke();
      const a = -Math.PI / 2 + th * 0.6;
      g.strokeStyle = Math.abs(th) > 0.6 ? '#E85A4F' : '#6BBF59';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(180, 210);
      g.lineTo(180 + Math.cos(a) * 56, 210 + Math.sin(a) * 56);
      g.stroke();
      txt(g, `${Math.floor(secs)} s`, 180, 250, 26);
      txt(g, 'Mantén a la izquierda o a la derecha', 180, 610, 14, '#fff', 'center', 700);
    },
    input(e) {
      if (e.type === 'down' || e.type === 'move') {
        if (e.type === 'down' || c.pointer.down) held = e.x < 180 ? -1 : 1;
      } else if (e.type === 'up') held = 0;
    },
  };
};
