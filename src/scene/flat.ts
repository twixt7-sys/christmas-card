/* The same valley drawn flat, for browsers without 3D. It follows the same story and uses the same measurements. */
import { gsap } from 'gsap';
import { SLEIGH_FRAMES, houses, moon as moonArt, pines, sleigh as sleighArt } from './art';
import { canvas as sheet, clamp, lerp, rng, smooth } from './util';
import type { Shot, World } from './types';

const TAU = Math.PI * 2;

/** Middle of the view, how many metres fit in its height, and where that middle sits on screen. */
interface View {
  x: number;
  y: number;
  h: number;
  sx: number;
  sy: number;
}
const VIEWS: Record<Shot, View> = {
  opening: { x: -23, y: 2.4, h: 26, sx: 0, sy: 0.27 },
  name: { x: -23, y: 2.4, h: 23, sx: 0, sy: 0.29 },
  gift: { x: 0, y: 0.6, h: 5.2, sx: 0, sy: 0.1 },
  messages: { x: 0, y: 3.6, h: 14, sx: 0, sy: 0.2 },
  sky: { x: 0, y: 26, h: 18, sx: 0, sy: 0 },
  star: { x: 0, y: 7.5, h: 10.5, sx: 0, sy: 0 },
  finale: { x: 0, y: 3.4, h: 19, sx: 0, sy: 0.24 },
  wish: { x: 0, y: 11, h: 24, sx: 0, sy: 0.26 },
};

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;

export function createFlatWorld(canvas: HTMLCanvasElement): World {
  const g = canvas.getContext('2d')!;
  const veil = document.createElement('div');
  veil.className = 'veil';
  canvas.after(veil);

  const pineArt = pines();
  const houseArt = houses();
  const moonPic = moonArt();
  const santa = sleighArt();
  // Windows as light: turn the black parts of the glow sheet transparent
  const { c: windowLight, g: wg } = sheet(houseArt.glow.width, houseArt.glow.height);
  wg.drawImage(houseArt.glow, 0, 0);
  const px = wg.getImageData(0, 0, windowLight.width, windowLight.height);
  for (let i = 0; i < px.data.length; i += 4) {
    px.data[i + 3] = px.data[i];
    px.data[i] = 255;
    px.data[i + 1] = 200;
    px.data[i + 2] = 110;
  }
  wg.putImageData(px, 0, 0);

  const r = rng(31);
  const stars = Array.from({ length: 260 }, () => ({ x: r(), y: r(), s: 0.5 + r() * 1.3, p: r() * 9 }));
  const flakes = Array.from({ length: 170 }, () => ({ x: r(), y: r(), s: 0.8 + r() * r() * 4, v: 0.5 + r(), p: r() * TAU }));
  const forest = Array.from({ length: 34 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return { x: side * (5.4 + r() * 11), y: 0.3 + r() * 1.7, h: 3.6 + r() * 3.4, k: (r() * 3) | 0 };
  }).sort((a, b) => b.y - a.y);
  const village = [
    [-23, 2.6, 0, -1], [-17.6, 2.3, 1, 0.5], [-12.6, 2.4, 2, 0.16], [-7.4, 2.2, 1, 0.68], [5, 3.2, 3, 0.86],
    [9.6, 2.3, 0, 0.3], [14.2, 2.4, 1, 0.76], [-28.6, 2.4, 1, 0.8],
  ];
  const bulbs: { x: number; y: number; t: number; c: string }[] = [];
  const tints = ['255,208,138', '255,208,138', '255,90,72', '255,181,79', '127,224,176'];
  for (let row = 0; row < 9; row++) {
    const y = 0.95 + row * 0.68;
    const half = 2.75 * Math.pow(1 - (y - 0.75) / 6.6, 0.88);
    const n = Math.max(3, Math.round(half * 6));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      bulbs.push({
        x: lerp(-half, half, u) * 0.92,
        y: y + 0.42 * (u - 0.5) - 0.22 * Math.sin(u * Math.PI),
        t: (row + u) / 9,
        c: tints[(r() * tints.length) | 0],
      });
    }
  }

  const mood = { lit: 0, warm: 0, moon: 0, star: 0, fall: 1 };
  const box = { hold: 0, open: 0, glow: 0 };
  const cam: View = { ...VIEWS.opening };
  const fly = { t: -1 };
  const wish = { t: 0 };
  const floats = { show: 0, since: 0 };
  const paper = Array.from({ length: 16 }, (_, i) => ({ x: r(), wait: i * 2.6 + r() * 2, rise: 34 + r() * 18, s: 0.7 + r() * 0.6, p: r() * TAU }));
  let touched: { x: number; y: number; born: number }[] = [];
  let shot: Shot = 'opening';
  let letter = 0;
  let w = 1;
  let h = 1;
  let ratio = 1;

  const resize = () => {
    ratio = Math.min(devicePixelRatio || 1, 1.75);
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
  };
  resize();
  addEventListener('resize', resize);

  const glow = (x: number, y: number, rad: number, tint: string, a: number) => {
    if (a <= 0.003) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${tint},${a})`);
    gr.addColorStop(0.35, `rgba(${tint},${a * 0.3})`);
    gr.addColorStop(1, `rgba(${tint},0)`);
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };

  let time = 0;
  let last = 0;
  let fall = 0;
  const draw = (now: number) => {
    const dt = last ? Math.min(60, now - last) / 1000 : 0.016;
    last = now;
    time += dt;
    fall += dt * mood.fall;
    const v = { ...cam };
    if (shot === 'sky') {
      const t = smooth(0.62, 1, letter);
      for (const k of Object.keys(v) as (keyof View)[]) v[k] = lerp(VIEWS.sky[k], VIEWS.star[k], t);
    }
    const u = h / v.h;
    const X = (x: number, depth = 1) => w * (0.5 + v.sx) + (x - v.x) * u * depth;
    const Y = (y: number) => h * (0.5 + v.sy) - (y - v.y) * u;
    const W = mood.warm;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.globalCompositeOperation = 'source-over';

    // Sky
    const horizon = Y(2.6);
    const sky = g.createLinearGradient(0, Math.min(horizon - h * 1.3, -10), 0, Math.max(horizon, 10));
    sky.addColorStop(0, mix([5, 11, 28], [13, 21, 54], W));
    sky.addColorStop(0.65, mix([12, 31, 61], [43, 44, 94], W));
    sky.addColorStop(1, mix([29, 63, 99], [164, 88, 77], W));
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (const s of stars) {
      g.globalAlpha = (0.45 + 0.4 * Math.sin(time * 0.9 + s.p)) * clamp((horizon - s.y * h) / (h * 0.3));
      g.fillStyle = '#e4edff';
      g.fillRect(s.x * w, s.y * h, s.s, s.s);
    }
    g.globalAlpha = mood.moon;
    if (mood.moon > 0.01) {
      const mx = w * (w > h ? 0.74 : 0.8);
      const my = Y(9.4);
      const m = Math.min(w, h) * 0.2;
      g.globalCompositeOperation = 'lighter';
      glow(mx, my, m * 2.6, '240,215,180', 0.28);
      g.globalCompositeOperation = 'source-over';
      g.drawImage(moonPic, mx - m / 2, my - m / 2, m, m);
    }
    g.globalAlpha = 1;

    // Santa
    if (fly.t >= 0 && fly.t <= 1) {
      const sw = Math.min(w * 0.62, 460);
      const f = Math.floor(time * 11) % SLEIGH_FRAMES;
      const sx = lerp(-sw, w + sw * 0.2, fly.t);
      const sy = Y(9.2) - Math.sin(fly.t * Math.PI) * h * 0.06;
      g.drawImage(santa, 0, 240 * f, 1024, 240, sx, sy, sw, (sw * 240) / 1024);
    }

    // Stars people added themselves
    g.globalCompositeOperation = 'lighter';
    for (const s of touched) {
      const flash = Math.exp(-(time - s.born) * 1.8);
      glow(s.x * w, s.y * h, 9 + flash * 46, '255,226,180', 0.75 + 0.25 * flash);
    }
    g.globalCompositeOperation = 'source-over';

    // Hills and village
    const hill = (base: number, amp: number, freq: number, seed: number, fill: string) => {
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) {
        const wx = v.x + (x - w * (0.5 + v.sx)) / u;
        g.lineTo(x, Y(base + amp * (0.6 * Math.sin(wx * freq + seed) + 0.4 * Math.sin(wx * freq * 2.3 + seed * 2))));
      }
      g.lineTo(w + 8, Math.max(h, Y(-30)));
      g.lineTo(0, Math.max(h, Y(-30)));
      g.fill();
    };
    hill(4.6, 1.5, 0.12, 7.7, mix([30, 58, 98], [96, 70, 104], W));
    hill(3.3, 0.9, 0.18, 2.2, mix([24, 48, 86], [66, 62, 108], W));
    for (const [x, s, kind, order] of village) {
      const size = s * u;
      const y = Y(2.0 + 0.35 * Math.sin(x)) - size;
      const on = order < 0 ? 1 : smooth(order, order + 0.04, Math.max(mood.lit * 0.92, mood.star * 1.1));
      g.filter = 'brightness(.5)';
      g.drawImage(houseArt.color, kind * 256, 0, 256, 256, X(x) - size / 2, y, size, size);
      g.filter = 'none';
      g.globalAlpha = on;
      g.drawImage(windowLight, kind * 256, 0, 256, 256, X(x) - size / 2, y, size, size);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'lighter';
      glow(X(x), y + size * 0.75, size * 1.5, '255,150,60', 0.4 * on);
      g.globalCompositeOperation = 'source-over';
    }
    hill(1.95, 0.35, 0.3, 0.4, mix([44, 78, 126], [92, 88, 138], W));
    // Lanterns, on their way up behind the trees
    if (floats.show > 0.01) {
      for (const f of paper) {
        const age = time - floats.since - f.wait;
        if (age < 0) continue;
        const t = (age % f.rise) / f.rise;
        const a = floats.show * smooth(0, 0.05, t) * smooth(1, 0.7, t);
        const s = f.s * u * 0.62;
        const x = (f.x + 0.012 * Math.sin(time * 0.3 + f.p)) * w;
        const y = lerp(Y(2.2), -s * 2, t);
        g.globalCompositeOperation = 'lighter';
        glow(x, y, s * 1.8, '255,140,60', 0.4 * a);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = a;
        g.fillStyle = '#f0924a';
        g.beginPath();
        g.moveTo(x - s * 0.24, y + s * 0.42);
        g.bezierCurveTo(x - s * 0.5, y - s * 0.5, x + s * 0.5, y - s * 0.5, x + s * 0.24, y + s * 0.42);
        g.fill();
        g.globalAlpha = 1;
        glow(x, y + s * 0.3, s * 0.4, '255,232,170', 0.9 * a);
      }
    }
    for (const t of forest) {
      const th = t.h * u;
      g.globalAlpha = 0.92;
      g.filter = 'brightness(.6)';
      g.drawImage(pineArt, t.k * 256, 0, 256, 420, X(t.x) - th * 0.3, Y(t.y) - th, th * 0.61, th);
      g.filter = 'none';
      g.globalAlpha = 1;
    }
    hill(0.5, 0.22, 0.22, 4, mix([70, 106, 158], [126, 116, 164], W));
    g.globalCompositeOperation = 'lighter';
    glow(X(0), Y(0.2), u * 7, '255,160,80', 0.4 * mood.lit + 0.2 * mood.star);
    g.globalCompositeOperation = 'source-over';

    // The tree
    const th = 7.9 * u;
    g.filter = `brightness(${(0.75 + mood.lit * 0.8).toFixed(2)})`;
    g.drawImage(pineArt, 512, 0, 256, 420, X(0) - 2.95 * u, Y(-0.15) - th, 5.9 * u, th);
    g.filter = 'none';
    g.globalCompositeOperation = 'lighter';
    for (const b of bulbs) {
      const on = smooth(b.t, b.t + 0.05, mood.lit * 1.06);
      if (!on) continue;
      glow(X(b.x), Y(b.y), u * 0.34, b.c, on * (0.8 + 0.15 * Math.sin(time * 1.4 + b.x * 30)));
    }
    glow(X(0), Y(7.55), u * 3, '255,200,120', mood.star * 0.9);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = mix([120, 92, 44], [255, 226, 160], Math.max(mood.star, mood.lit * 0.15));
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const rad = (i % 2 ? 0.18 : 0.44) * u;
      g.lineTo(X(0) + Math.cos(a) * rad, Y(7.55) + Math.sin(a) * rad);
    }
    g.fill();

    gift(u, X, Y);

    // Shooting star
    if (wish.t > 0 && wish.t < 1) {
      const at = (t: number) => [lerp(w * 0.05, w * 0.95, t), lerp(h * 0.08, h * 0.4, t)];
      const [x1, y1] = at(wish.t);
      const [x0, y0] = at(Math.max(0, wish.t - 0.3));
      const tail = g.createLinearGradient(x0, y0, x1, y1);
      tail.addColorStop(0, 'rgba(255,255,255,0)');
      tail.addColorStop(1, 'rgba(255,248,230,1)');
      g.strokeStyle = tail;
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.globalCompositeOperation = 'lighter';
      glow(x1, y1, 26, '255,248,230', 1);
      g.globalCompositeOperation = 'source-over';
    }

    // Snow
    g.fillStyle = mix([200, 218, 245], [255, 232, 205], W * 0.6);
    for (const f of flakes) {
      const y = (((f.y + fall * 0.075 * f.v) % 1) + 1) % 1;
      const x = (f.x + 0.02 * Math.sin(time * 0.6 + f.p) + 1) % 1;
      g.globalAlpha = f.s > 3 ? 0.35 : 0.75;
      g.beginPath();
      g.arc(x * w, y * (h + 20) - 10, f.s, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  };

  const gift = (u: number, X: (x: number) => number, Y: (y: number) => number) => {
    const p = box.hold;
    const o = smooth(0, 1, box.open);
    const shake = o ? 0 : Math.sin(time * 47) * 0.014 * p * p;
    const bright = Math.max(p * p * 0.75, box.glow);
    const s = 1.36;
    const x0 = X(-s / 2 + shake);
    const y0 = Y(-0.35);
    const size = s * u;
    const bh = 0.98 * u;
    g.globalCompositeOperation = 'lighter';
    glow(X(0), y0 - bh, u * 3.6, '255,176,90', bright * 0.75);
    if (o > 0.02) {
      const beam = g.createLinearGradient(0, y0 - bh, 0, y0 - bh - 6 * u);
      beam.addColorStop(0, `rgba(255,190,100,${0.5 * box.glow})`);
      beam.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(x0 + size * 0.05, y0 - bh);
      g.lineTo(x0 + size * 0.95, y0 - bh);
      g.lineTo(x0 + size * 1.5, y0 - bh - 6 * u);
      g.lineTo(x0 - size * 0.5, y0 - bh - 6 * u);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#a31c29';
    g.fillRect(x0, y0 - bh, size, bh);
    g.fillStyle = 'rgba(30,4,10,.28)';
    g.fillRect(x0 + size * 0.72, y0 - bh, size * 0.28, bh);
    g.fillStyle = '#d9a441';
    g.fillRect(x0 + size * 0.43, y0 - bh, size * 0.14, bh);
    if (bright > 0.01) {
      g.fillStyle = `rgba(255,226,160,${Math.min(1, bright * 1.2)})`;
      g.fillRect(x0 + 2, y0 - bh - 0.07 * u * Math.max(p, o), size - 4, 0.09 * u);
    }
    g.save();
    g.translate(X(shake) - o * 1.75 * u, y0 - bh - 0.075 * u * p * (1 - o) - Math.sin(Math.PI * o) * 1.7 * u + o * (bh - 0.1 * u));
    g.rotate(-0.75 * o);
    const lw = size * 1.09;
    const lh = 0.25 * u;
    g.fillStyle = '#b8222f';
    g.fillRect(-lw / 2, -lh, lw, lh);
    g.fillStyle = '#d9a441';
    g.fillRect(-lw * 0.065, -lh, lw * 0.13, lh);
    const loose = smooth(0.1, 1, Math.max(p, o));
    g.strokeStyle = '#e2b455';
    g.lineWidth = 0.09 * u;
    g.lineCap = 'round';
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, -lh);
      const L = lerp(0.62, 0.2, loose) * u;
      const H = lerp(0.62, 0.12, loose) * u;
      g.bezierCurveTo(side * L * 0.6, -lh - H * 1.3, side * L * 1.5, -lh - H * 0.6, 0, -lh);
      g.stroke();
    }
    g.restore();
  };

  let running = true;
  const loop = (now: number) => {
    if (!running) return;
    draw(now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  const done = (t: gsap.core.Animation) => new Promise<void>((ok) => t.eventCallback('onComplete', () => ok()));

  return {
    flat: true,
    reveal: (seconds) => void gsap.to(veil, { opacity: 0, duration: seconds }),
    async go(next, seconds) {
      gsap.killTweensOf(cam);
      const settle = () => {
        shot = next;
        if (next === 'sky') letter = 0;
      };
      if (shot === 'sky') Object.assign(cam, VIEWS.star);
      if (next !== 'sky') settle();
      await done(gsap.to(cam, { ...VIEWS[next], duration: seconds, ease: 'sine.inOut' }));
      settle();
    },
    orbit() {},
    setHold(p) {
      box.hold = p;
      mood.fall = lerp(1, -1.5, smooth(0.05, 0.85, p));
    },
    async openGift() {
      gsap.to(box, { open: 1, duration: 2.4, ease: 'power2.out' });
      gsap.fromTo(box, { glow: 1.2 }, { glow: 0.45, duration: 4 });
      gsap.to(mood, { fall: 1, duration: 4 });
      await new Promise((ok) => setTimeout(ok, 1300));
    },
    resetGift() {
      gsap.killTweensOf(box);
      Object.assign(box, { hold: 0, open: 0, glow: 0 });
      mood.fall = 1;
      fly.t = -1;
    },
    setLights: (v, seconds) => void gsap.to(mood, { lit: v, warm: v * 0.72, moon: smooth(0.1, 0.55, v), duration: seconds, overwrite: 'auto' }),
    setLetter: (t) => void (letter = clamp(t)),
    lightStar: () => done(gsap.to(mood, { star: 1, warm: 1, lit: 1, moon: 1, duration: 3.2, ease: 'sine.inOut' })),
    darkenStar: () => void gsap.to(mood, { star: 0, duration: 1.5 }),
    flySleigh() {
      gsap.fromTo(fly, { t: 0 }, { t: 1, duration: 12, ease: 'none', onComplete: () => void (fly.t = -1) });
    },
    lanterns(on) {
      if (on && floats.show < 0.01) floats.since = time;
      if (!on) touched = [];
      gsap.to(floats, { show: on ? 1 : 0, duration: 2.5, overwrite: true });
    },
    touchSky: (x, y) => void (touched = [...touched.slice(-59), { x, y, born: time }]),
    async shootingStar() {
      await done(gsap.fromTo(wish, { t: 0 }, { t: 1, duration: 1.9, ease: 'sine.in' }));
      wish.t = 0;
    },
    setRunning(on) {
      if (on === running) return;
      running = on;
      last = 0;
      if (on) requestAnimationFrame(loop);
    },
  };
}
