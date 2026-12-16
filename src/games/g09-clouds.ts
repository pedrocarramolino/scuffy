import type { GameCtx, MiniGame } from './framework';
import { bg, clamp, drawScuffy, drawSymbol, keyDir, rand, txt } from './common';

interface Cloud { x: number; y: number; w: number; kind: 'normal' | 'move' | 'vanish'; vx: number; gone: number; used: boolean }
interface Star { x: number; y: number; got: boolean }

export default (): MiniGame => {
  let c: GameCtx;
  let px = 180, py = 520, vy = -700;
  let cam = 0;
  let clouds: Cloud[] = [];
  let stars: Star[] = [];
  let topY = 600;
  let best = 0;
  let starCount = 0;
  let squash = 1;

  function addCloud(y: number) {
    const h = -y;
    const r = Math.random();
    const kind: Cloud['kind'] = h > 2200 && r < 0.25 ? 'vanish' : h > 900 && r < 0.45 ? 'move' : 'normal';
    clouds.push({ x: rand(40, 320), y, w: rand(70, 92), kind, vx: kind === 'move' ? rand(50, 90) * (Math.random() < 0.5 ? -1 : 1) : 0, gone: 0, used: false });
    if (Math.random() < 0.22) stars.push({ x: rand(30, 330), y: y - rand(30, 60), got: false });
  }

  return {
    init(ctx) {
      c = ctx;
      clouds.push({ x: 180, y: 560, w: 120, kind: 'normal', vx: 0, gone: 0, used: false });
      topY = 560;
      while (topY > -800) {
        topY -= rand(70, 100);
        addCloud(topY);
      }
    },
    update(dt) {
      const k = keyDir(c.keys).x;
      if (k) px += k * 360 * dt;
      else if (c.pointer.seen) px += (c.pointer.x - px) * Math.min(1, dt * 10);
      if (px < -20) px = 380;
      if (px > 380) px = -20;
      vy += 1500 * dt;
      const prevY = py;
      py += vy * dt;
      squash += (1 - squash) * Math.min(1, dt * 10);
      for (const cl of clouds) {
        if (cl.kind === 'move') {
          cl.x += cl.vx * dt;
          if (cl.x < 50 || cl.x > 310) cl.vx *= -1;
          cl.x = clamp(cl.x, 50, 310);
        }
        if (cl.gone > 0) cl.gone += dt * 3;
        if (vy > 0 && cl.gone === 0 && prevY <= cl.y && py >= cl.y && Math.abs(px - cl.x) < cl.w / 2 + 16) {
          py = cl.y;
          vy = -760;
          squash = 0.8;
          c.sfx.boing();
          if (cl.kind === 'vanish') cl.gone = 0.01;
        }
      }
      for (const s of stars) {
        if (!s.got && Math.hypot(s.x - px, s.y - (py - 30)) < 34) {
          s.got = true;
          starCount++;
          c.sfx.coin();
        }
      }
      if (py - cam < 260) cam = py - 260;
      while (topY > cam - 200) {
        topY -= rand(75, 105 + Math.min(40, -cam / 100));
        addCloud(topY);
      }
      clouds = clouds.filter((cl) => cl.y < cam + 700 && cl.gone < 1);
      stars = stars.filter((s) => s.y < cam + 700 && !s.got);
      best = Math.max(best, Math.floor((520 - py) / 10));
      c.setScore(best + starCount * 5);
      c.hud(`☆ ${starCount}`);
      if (py - cam > 700) c.end();
    },
    render(g) {
      const h = Math.min(1, -cam / 6000);
      bg(g, h > 0.5 ? '#3B4C8C' : '#8FD3F4', h > 0.5 ? '#8FA6E0' : '#E7F6FD');
      g.save();
      g.translate(0, -cam);
      for (const cl of clouds) {
        g.save();
        g.globalAlpha = 1 - cl.gone;
        drawSymbol(g, 'cloud', cl.x, cl.y + 4, cl.w * 1.15, cl.kind === 'vanish' ? '#F7D9E3' : cl.kind === 'move' ? '#DDEFFF' : '#fff');
        g.restore();
      }
      for (const s of stars) drawSymbol(g, 'star', s.x, s.y, 30);
      drawScuffy(g, px, py, 64, c.skin, vy < 0 ? 'happy' : 'surprised', { squash });
      g.restore();
      txt(g, `${best} m`, 180, 30, 22, '#fff');
    },
    input() {},
  };
};
