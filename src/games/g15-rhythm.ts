import type { GameCtx, MiniGame } from './framework';
import { bg, drawScuffy, drawSymbol, rr, txt } from './common';

interface Note { lane: number; t: number; hit: boolean; missed: boolean }
const LANES = [70, 180, 290];
const HIT_Y = 540;
const TRAVEL = 1.6;
const COLORS = ['#E85A4F', '#6BBF59', '#4A90E2'];

export default (): MiniGame => {
  let c: GameCtx;
  let notes: Note[] = [];
  let bpm = 96;
  let nextBeat = 1;
  let beat = 0;
  let misses = 0;
  let maxMiss = 8;
  let fb: { text: string; t: number; lane: number } | null = null;
  let flash = [0, 0, 0];
  let combo = 0;
  let lastBeat = -1;
  const SONG = 60;

  function schedule() {
    const t = nextBeat;
    const pattern = beat % 8;
    const lane = (beat * 7 + Math.floor(beat / 4)) % 3;
    if (pattern !== 7) notes.push({ lane, t, hit: false, missed: false });
    if (c.time > 20 && pattern % 2 === 1 && Math.random() < 0.5) notes.push({ lane: (lane + 1) % 3, t: t + 30 / bpm, hit: false, missed: false });
    beat++;
    nextBeat += 60 / bpm;
  }

  function press(lane: number) {
    flash[lane] = 0.15;
    const now = c.time;
    let best: Note | null = null;
    for (const n of notes) {
      if (n.lane !== lane || n.hit || n.missed) continue;
      if (!best || Math.abs(n.t - now) < Math.abs(best.t - now)) best = n;
    }
    if (best && Math.abs(best.t - now) < 0.16) {
      best.hit = true;
      const perfect = Math.abs(best.t - now) < 0.07;
      combo++;
      c.addScore(perfect ? 2 : 1);
      c.sfx.note(lane * 2 + (perfect ? 1 : 0), 0.18);
      fb = { text: perfect ? '¡Perfecto!' : 'Bien', t: 0.4, lane };
    } else {
      combo = 0;
      c.sfx.click();
    }
  }

  return {
    init(ctx) {
      c = ctx;
      maxMiss = ctx.oneLife ? 1 : 8;
    },
    update(dt) {
      bpm = 96 + Math.floor(c.time / 15) * 6;
      while (nextBeat < c.time + TRAVEL + 0.1 && nextBeat < SONG) schedule();
      // metrónomo
      const b = Math.floor((c.time * bpm) / 60);
      if (b !== lastBeat) {
        lastBeat = b;
        if (b % 2 === 0) c.sfx.kick();
        else c.sfx.hat();
      }
      for (const n of notes) {
        if (!n.hit && !n.missed && c.time - n.t > 0.18) {
          n.missed = true;
          misses++;
          combo = 0;
          fb = { text: 'Fallo', t: 0.4, lane: n.lane };
        }
      }
      notes = notes.filter((n) => c.time - n.t < 0.5);
      flash = flash.map((f) => Math.max(0, f - dt));
      if (fb && (fb.t -= dt) <= 0) fb = null;
      c.hud(`Fallos ${misses}/${maxMiss}`);
      if (misses >= maxMiss || c.time > SONG + 0.5) c.end();
    },
    render(g) {
      bg(g, '#2A2150', '#5A3F8C');
      LANES.forEach((x, i) => {
        rr(g, x - 46, 60, 92, 560, 20);
        g.fillStyle = flash[i] > 0 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.07)';
        g.fill();
        g.beginPath();
        g.arc(x, HIT_Y, 34, 0, 7);
        g.lineWidth = 4;
        g.strokeStyle = COLORS[i];
        g.stroke();
      });
      for (const n of notes) {
        if (n.hit) continue;
        const y = HIT_Y - ((n.t - c.time) / TRAVEL) * (HIT_Y - 40);
        if (y < 20) continue;
        g.save();
        g.globalAlpha = n.missed ? 0.3 : 1;
        drawSymbol(g, 'paw', LANES[n.lane], y, 54, COLORS[n.lane]);
        g.restore();
      }
      if (fb) txt(g, fb.text, LANES[fb.lane], HIT_Y - 70, 20, '#fff');
      const nx = notes.find((n) => !n.hit && !n.missed);
      drawScuffy(g, 180, 140, 70, c.skin, combo > 5 ? 'happy' : 'normal', { look: nx ? { x: LANES[nx.lane], y: 400 } : null, squash: 1 + Math.sin(c.time * Math.PI * 2 * bpm / 60) * 0.05 });
      if (combo > 2) txt(g, `Combo ×${combo}`, 180, 40, 18, '#FFD95A');
      txt(g, 'A · S · D', 180, 610, 14, '#B6A8E6', 'center', 700);
    },
    input(e) {
      if (e.type === 'down') press(e.x < 125 ? 0 : e.x < 235 ? 1 : 2);
      else if (e.type === 'key' && e.down) {
        const m: Record<string, number> = { a: 0, s: 1, d: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2, '1': 0, '2': 1, '3': 2 };
        if (e.key in m) press(m[e.key]);
      }
    },
  };
};
