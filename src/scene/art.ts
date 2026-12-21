/* 2D illustrations, drawn in code so nothing has to be downloaded. */
import { canvas, rng } from './util';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Fir twigs side by side: plain, snowy, then the same two seen from the tip. */
export function twigs() {
  const S = 256;
  const { c, g } = canvas(S * 4, S);
  const r = rng(11);
  const greens = ['#16402f', '#1d5239', '#266344', '#10352a', '#347a50'];
  const twig = (ox: number, x0: number, y0: number, angle: number, len: number, needle: number) => {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    g.strokeStyle = '#3a2a20';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(ox + x0, y0);
    g.lineTo(ox + x0 + dx * len, y0 + dy * len);
    g.stroke();
    for (let i = 0; i < len; i += 1.7) {
      const f = i / len;
      const nl = needle * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, f * 0.8 + 0.2))) * (0.8 + r() * 0.4);
      for (const side of [-1, 1]) {
        const a = angle + side * (0.62 + r() * 0.4);
        const px = ox + x0 + dx * i;
        const py = y0 + dy * i;
        g.strokeStyle = greens[(r() * greens.length) | 0];
        g.lineWidth = 2.1;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + Math.cos(a) * nl, py + Math.sin(a) * nl);
        g.stroke();
      }
    }
  };
  g.lineCap = 'round';
  for (const ox of [0, S]) {
    twig(ox, 70, 128, -0.72, 88, 24);
    twig(ox, 70, 128, 0.72, 88, 24);
    twig(ox, 120, 128, -0.6, 78, 22);
    twig(ox, 120, 128, 0.6, 78, 22);
    twig(ox, 6, 128, 0, 218, 30);
  }
  // A dusting of snow along the needles of the second twig
  const dust = (x0: number, angle: number, len: number, reach: number) => {
    for (let i = 8; i < len; i += 2.2) {
      if (r() < 0.3) continue;
      const side = r() > 0.5 ? 1 : -1;
      const a = angle + side * (0.6 + r() * 0.4);
      const from = r() * 4;
      const to = from + reach * (0.35 + r() * 0.55);
      const x = S + x0 + Math.cos(angle) * i;
      const y = 128 + Math.sin(angle) * i;
      g.strokeStyle = r() > 0.45 ? 'rgba(226,237,250,.92)' : 'rgba(170,194,224,.9)';
      g.lineWidth = 2.2 + r() * 2.6;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from);
      g.lineTo(x + Math.cos(a) * to, y + Math.sin(a) * to);
      g.stroke();
    }
  };
  dust(6, 0, 214, 20);
  dust(70, -0.72, 84, 15);
  dust(70, 0.72, 84, 15);
  dust(120, -0.6, 74, 14);
  dust(120, 0.6, 74, 14);

  for (const cell of [2, 3]) {
    const cx = S * (cell + 0.5);
    for (let i = 0; i < 620; i++) {
      const a = r() * TAU;
      const from = r() * 46;
      const to = Math.min(122, from + 24 + r() * 58);
      const snowy = cell === 3 && Math.sin(a) < 0.2 && r() < 0.4;
      g.strokeStyle = snowy ? 'rgba(214,228,246,.9)' : greens[(r() * greens.length) | 0];
      g.lineWidth = snowy ? 3 : 2.3;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * from, 128 + Math.sin(a) * from);
      g.lineTo(cx + Math.cos(a + 0.12) * to, 128 + Math.sin(a + 0.12) * to);
      g.stroke();
    }
  }
  return c;
}

/** Forest trees for the sides of the clearing. Three in a row. */
export function pines() {
  const W = 256;
  const H = 420;
  const { c, g } = canvas(W * 3, H);
  const r = rng(5);
  g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const cx = W * k + W / 2;
    const wide = [0.42, 0.34, 0.46][k] * W;
    g.fillStyle = '#1a1716';
    g.fillRect(cx - 5, H - 46, 10, 46);
    for (let y = H - 26; y > 14; y -= 5) {
      const f = (H - 26 - y) / (H - 40);
      const tier = 1 - 0.34 * ((f * 9 + k * 0.3) % 1);
      const half = wide * Math.pow(1 - f, 0.86) * tier + 3;
      for (let i = 0; i < 16; i++) {
        const u = r() * 2 - 1;
        const x = cx + u * half;
        const drop = 10 + 20 * Math.abs(u) + r() * 8;
        const shade = r();
        g.strokeStyle = shade > 0.72 ? '#1f4a45' : shade > 0.35 ? '#173a39' : '#0f2a2d';
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(cx + u * half * 0.72, y - 6);
        g.quadraticCurveTo(x, y - 2, x + u * 6, y + drop * 0.55);
        g.stroke();
        if (r() > 0.56 && tier > 0.72) {
          g.strokeStyle = r() > 0.5 ? 'rgba(214,230,246,.95)' : 'rgba(150,180,212,.9)';
          g.lineWidth = 3 + r() * 3.4;
          g.beginPath();
          g.moveTo(cx + u * half * 0.7, y - 9);
          g.quadraticCurveTo(cx + u * half * 0.9, y - 7, x, y);
          g.stroke();
        }
      }
    }
  }
  return c;
}

/** Village houses. `glow` holds only the windows so they can be lit one by one. */
export function houses() {
  const S = 256;
  const N = 4;
  const { c, g } = canvas(S * N, S);
  const { c: glow, g: w } = canvas(S * N, S);
  w.fillStyle = '#000';
  w.fillRect(0, 0, S * N, S);
  const win = (x: number, y: number, ww: number, hh: number) => {
    g.fillStyle = '#10161f';
    g.fillRect(x, y, ww, hh);
    w.fillStyle = '#fff';
    w.fillRect(x, y, ww, hh);
    for (const gg of [g, w]) {
      gg.fillStyle = gg === g ? '#26303d' : '#4a4a4a';
      gg.fillRect(x + ww / 2 - 1.5, y, 3, hh);
      gg.fillRect(x, y + hh / 2 - 1.5, ww, 3);
    }
  };
  const roof = (x0: number, x1: number, y0: number, peak: number, thick: number) => {
    const m = (x0 + x1) / 2;
    g.fillStyle = '#dbe8f5';
    g.beginPath();
    g.moveTo(x0 - 16, y0 + 4);
    g.quadraticCurveTo(x0 - 20, y0 - 10, x0 - 4, y0 - thick);
    g.lineTo(m, peak - thick);
    g.lineTo(x1 + 4, y0 - thick);
    g.quadraticCurveTo(x1 + 20, y0 - 10, x1 + 16, y0 + 4);
    g.lineTo(m, peak + 8);
    g.closePath();
    g.fill();
    g.fillStyle = '#a9c1da';
    g.beginPath();
    g.moveTo(m, peak + 8);
    g.lineTo(x1 + 16, y0 + 4);
    g.lineTo(x1 + 6, y0 - 6);
    g.lineTo(m, peak - 2);
    g.fill();
  };
  const walls = (x0: number, x1: number, y0: number, peak: number, col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x0, S);
    g.lineTo(x0, y0);
    g.lineTo((x0 + x1) / 2, peak);
    g.lineTo(x1, y0);
    g.lineTo(x1, S);
    g.fill();
  };
  const chimney = (x: number, y: number, h: number) => {
    g.fillStyle = '#4a3638';
    g.fillRect(x, y, 20, h);
    g.fillStyle = '#dbe8f5';
    g.fillRect(x - 3, y - 7, 26, 9);
  };
  // Cottage
  chimney(164, 78, 60);
  walls(48, 208, 150, 72, '#4b3a43');
  roof(48, 208, 150, 72, 18);
  win(72, 172, 38, 42);
  win(146, 172, 38, 42);
  win(114, 112, 28, 26);
  // Tall house
  let o = S;
  chimney(o + 84, 40, 60);
  walls(o + 66, o + 190, 104, 28, '#3c4356');
  roof(o + 66, o + 190, 104, 28, 18);
  win(o + 84, 122, 30, 36);
  win(o + 142, 122, 30, 36);
  win(o + 84, 188, 30, 36);
  win(o + 142, 188, 30, 36);
  win(o + 116, 70, 24, 24);
  // Long farmhouse
  o = S * 2;
  chimney(o + 176, 110, 50);
  walls(o + 22, o + 234, 172, 112, '#57403c');
  roof(o + 22, o + 234, 172, 112, 18);
  for (const x of [44, 96, 184]) win(o + x, 188, 32, 34);
  g.fillStyle = '#2b2022';
  g.fillRect(o + 144, 190, 26, 66);
  // Church
  o = S * 3;
  walls(o + 104, o + 232, 164, 100, '#565a68');
  roof(o + 104, o + 232, 164, 100, 16);
  g.fillStyle = '#4c505f';
  g.fillRect(o + 54, 92, 58, 164);
  g.fillStyle = '#dbe8f5';
  g.beginPath();
  g.moveTo(o + 46, 94);
  g.lineTo(o + 83, 14);
  g.lineTo(o + 120, 94);
  g.fill();
  g.fillStyle = '#a9c1da';
  g.beginPath();
  g.moveTo(o + 83, 14);
  g.lineTo(o + 120, 94);
  g.lineTo(o + 92, 94);
  g.fill();
  g.fillStyle = '#d8b46a';
  g.fillRect(o + 81.5, 0, 3, 16);
  g.fillRect(o + 77, 5, 12, 3);
  win(o + 71, 112, 24, 34);
  for (const x of [128, 166, 200]) win(o + x, 180, 18, 42);
  return { color: c, glow };
}

interface DeerLook {
  coat: string;
  dark: string;
  pale: string;
  antler: string;
  nose: string;
  harness?: string;
}

/** Side view of a reindeer facing right. `gait` is 0 to 1 through a gallop, or null to stand still. */
export function deer(g: G, x: number, y: number, size: number, gait: number | null, look: DeerLook) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const leg = (hx: number, hy: number, a: number, b: number, col: string) => {
    const kx = hx + Math.sin(a) * 0.27;
    const ky = hy + Math.cos(a) * 0.27;
    const fx = kx + Math.sin(b) * 0.29;
    const fy = ky + Math.cos(b) * 0.29;
    g.strokeStyle = col;
    g.lineWidth = 0.085;
    g.beginPath();
    g.moveTo(hx, hy);
    g.lineTo(kx, ky);
    g.stroke();
    g.lineWidth = 0.05;
    g.beginPath();
    g.moveTo(kx, ky);
    g.lineTo(fx, fy);
    g.stroke();
    g.strokeStyle = '#241a18';
    g.lineWidth = 0.062;
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(fx + 0.025, fy + 0.01);
    g.stroke();
  };
  const pose = (phase: number, front: boolean): [number, number] => {
    if (gait === null) return front ? [0.02, 0.0] : [-0.16, 0.14];
    const s = Math.sin((gait + phase) * TAU);
    const k = Math.cos((gait + phase) * TAU);
    return front
      ? [0.35 + s * 0.85, 0.15 + s * 0.75 - Math.max(0, k) * 1.1]
      : [-0.3 + s * 0.8, -0.35 + s * 0.6 - Math.max(0, k) * 0.7];
  };

  leg(0.32, 0.02, ...pose(0.12, true), look.dark);
  leg(-0.34, 0.0, ...pose(0.62, false), look.dark);

  const antler = (ox: number, col: string) => {
    g.strokeStyle = col;
    g.lineWidth = 0.034;
    g.beginPath();
    g.moveTo(0.5 + ox, -0.6);
    g.bezierCurveTo(0.36 + ox, -0.74, 0.3 + ox, -0.96, 0.46 + ox, -1.12);
    g.moveTo(0.4 + ox, -0.76);
    g.quadraticCurveTo(0.5 + ox, -0.82, 0.54 + ox, -0.92);
    g.moveTo(0.365 + ox, -0.9);
    g.quadraticCurveTo(0.26 + ox, -0.98, 0.25 + ox, -1.08);
    g.moveTo(0.385 + ox, -1.0);
    g.quadraticCurveTo(0.36 + ox, -1.1, 0.38 + ox, -1.18);
    g.moveTo(0.5 + ox, -0.62);
    g.quadraticCurveTo(0.6 + ox, -0.7, 0.68 + ox, -0.7);
    g.stroke();
  };
  antler(0.06, look.dark);

  // Body, neck and head
  g.fillStyle = look.coat;
  g.beginPath();
  g.moveTo(-0.48, -0.1);
  g.bezierCurveTo(-0.32, -0.24, 0.04, -0.13, 0.24, -0.2);
  g.bezierCurveTo(0.36, -0.27, 0.4, -0.44, 0.45, -0.56);
  g.quadraticCurveTo(0.5, -0.64, 0.58, -0.59);
  g.quadraticCurveTo(0.7, -0.52, 0.76, -0.45);
  g.quadraticCurveTo(0.77, -0.38, 0.68, -0.38);
  g.quadraticCurveTo(0.6, -0.39, 0.57, -0.36);
  g.bezierCurveTo(0.54, -0.2, 0.52, -0.06, 0.42, 0.05);
  g.bezierCurveTo(0.28, 0.14, -0.02, 0.08, -0.22, 0.07);
  g.bezierCurveTo(-0.38, 0.14, -0.52, 0.08, -0.48, -0.1);
  g.fill();
  // Pale ruff and tail
  g.fillStyle = look.pale;
  g.beginPath();
  g.moveTo(0.56, -0.36);
  g.bezierCurveTo(0.55, -0.2, 0.53, -0.06, 0.42, 0.06);
  g.bezierCurveTo(0.4, -0.06, 0.43, -0.22, 0.49, -0.38);
  g.fill();
  g.beginPath();
  g.ellipse(-0.49, -0.1, 0.055, 0.075, 0.4, 0, TAU);
  g.fill();
  // Ear, eye, nose
  g.fillStyle = look.dark;
  g.beginPath();
  g.ellipse(0.43, -0.6, 0.085, 0.034, 0.5, 0, TAU);
  g.fill();
  g.fillStyle = '#17110f';
  g.beginPath();
  g.arc(0.59, -0.515, 0.02, 0, TAU);
  g.fill();
  g.fillStyle = look.nose;
  g.beginPath();
  g.arc(0.755, -0.435, look.nose === '#17110f' ? 0.03 : 0.05, 0, TAU);
  g.fill();

  antler(0, look.antler);
  if (look.harness) {
    g.strokeStyle = look.harness;
    g.lineWidth = 0.04;
    g.beginPath();
    g.moveTo(0.27, -0.21);
    g.quadraticCurveTo(0.36, -0.08, 0.34, 0.08);
    g.moveTo(0.38, -0.36);
    g.quadraticCurveTo(0.48, -0.28, 0.55, -0.27);
    g.stroke();
  }
  leg(0.37, 0.01, ...pose(0, true), look.coat);
  leg(-0.38, 0.0, ...pose(0.5, false), look.coat);
  g.restore();
}

export const COAT: DeerLook = {
  coat: '#8d6146',
  dark: '#5f3f30',
  pale: '#dcc4a6',
  antler: '#d9bf95',
  nose: '#17110f',
};

/** Two reindeer resting at the edge of the forest. */
export function restingDeer() {
  const { c, g } = canvas(512, 384);
  deer(g, 170, 236, 168, null, { ...COAT, coat: '#7f583f' });
  g.save();
  g.translate(512, 0);
  g.scale(-1, 1);
  deer(g, 130, 270, 126, null, COAT);
  g.restore();
  return c;
}

export const SLEIGH_FRAMES = 6;

/** Santa, the sleigh and the team, one gallop frame per row. */
export function sleigh() {
  const W = 1024;
  const H = 240;
  const { c, g } = canvas(W, H * SLEIGH_FRAMES);
  for (let f = 0; f < SLEIGH_FRAMES; f++) {
    g.save();
    g.beginPath();
    g.rect(0, H * f, W, H);
    g.clip();
    g.translate(0, H * f);
    const gait = f / SLEIGH_FRAMES;
    const bob = (i: number) => Math.sin((gait + i * 0.23) * TAU) * 5;
    const team = [410, 560, 710, 860];

    // Reins
    g.strokeStyle = '#d8b46a';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(196, 116);
    g.quadraticCurveTo(300, 128, team[0], 118 + bob(0));
    for (let i = 1; i < 4; i++) g.lineTo(team[i], 118 + bob(i));
    g.stroke();

    team.forEach((x, i) => {
      const far = { ...COAT, coat: '#6d4a37', dark: '#4d3428', pale: '#a88f77' };
      deer(g, x + 14, 126 + bob(i + 0.4), 92, (gait + i * 0.21 + 0.1) % 1, far);
      const near = { ...COAT, harness: '#b3202c', nose: i === 3 ? '#ff4433' : '#17110f' };
      deer(g, x, 138 + bob(i), 100, (gait + i * 0.21) % 1, near);
    });

    g.translate(0, Math.sin(gait * TAU + 1) * 3);
    // Sack
    g.fillStyle = '#7b5538';
    g.beginPath();
    g.moveTo(44, 150);
    g.bezierCurveTo(10, 90, 40, 44, 82, 52);
    g.bezierCurveTo(128, 60, 124, 120, 112, 150);
    g.fill();
    g.fillStyle = '#b3202c';
    g.fillRect(52, 34, 30, 28);
    g.fillStyle = '#e9c777';
    g.fillRect(64, 34, 5, 28);
    g.fillStyle = '#2d6a4f';
    g.fillRect(84, 42, 22, 22);
    // Santa
    g.fillStyle = '#c62a35';
    g.beginPath();
    g.moveTo(118, 160);
    g.bezierCurveTo(108, 104, 126, 84, 152, 84);
    g.bezierCurveTo(182, 86, 190, 120, 186, 160);
    g.fill();
    g.strokeStyle = '#c62a35';
    g.lineCap = 'round';
    g.lineWidth = 22;
    g.beginPath();
    g.moveTo(156, 104);
    g.quadraticCurveTo(176, 122, 194, 114);
    g.stroke();
    g.fillStyle = '#fbf6ee';
    g.beginPath();
    g.arc(194, 114, 10, 0, TAU);
    g.fill();
    g.fillStyle = '#f0c3a0';
    g.beginPath();
    g.arc(156, 66, 19, 0, TAU);
    g.fill();
    g.fillStyle = '#fbf6ee';
    g.beginPath();
    g.moveTo(140, 66);
    g.bezierCurveTo(138, 104, 162, 112, 176, 92);
    g.bezierCurveTo(182, 80, 178, 72, 170, 72);
    g.quadraticCurveTo(156, 76, 140, 66);
    g.fill();
    g.fillStyle = '#c62a35';
    g.beginPath();
    g.moveTo(136, 58);
    g.bezierCurveTo(136, 26, 168, 24, 176, 54);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(140, 44);
    g.quadraticCurveTo(116, 34, 104, 52);
    g.quadraticCurveTo(122, 48, 140, 62);
    g.fill();
    g.strokeStyle = '#fbf6ee';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(138, 58);
    g.lineTo(176, 55);
    g.stroke();
    g.fillStyle = '#fbf6ee';
    g.beginPath();
    g.arc(103, 54, 8, 0, TAU);
    g.fill();
    // Sleigh
    g.fillStyle = '#8f1822';
    g.beginPath();
    g.moveTo(20, 104);
    g.bezierCurveTo(24, 150, 26, 190, 74, 194);
    g.lineTo(204, 194);
    g.bezierCurveTo(250, 192, 262, 160, 252, 132);
    g.bezierCurveTo(248, 118, 230, 120, 232, 134);
    g.bezierCurveTo(230, 152, 206, 152, 186, 150);
    g.bezierCurveTo(130, 146, 88, 152, 62, 134);
    g.bezierCurveTo(46, 122, 44, 104, 20, 104);
    g.fill();
    g.strokeStyle = '#e9c777';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(20, 104);
    g.bezierCurveTo(44, 104, 46, 122, 62, 134);
    g.bezierCurveTo(88, 152, 130, 146, 186, 150);
    g.bezierCurveTo(206, 152, 230, 152, 232, 134);
    g.stroke();
    g.beginPath();
    g.moveTo(24, 218);
    g.lineTo(224, 218);
    g.bezierCurveTo(272, 218, 286, 190, 274, 176);
    g.moveTo(80, 194);
    g.lineTo(72, 218);
    g.moveTo(190, 194);
    g.lineTo(198, 218);
    g.stroke();
    g.restore();
  }
  return c;
}

export function moon() {
  const S = 512;
  const { c, g } = canvas(S, S);
  const r = rng(3);
  const grad = g.createRadialGradient(S * 0.42, S * 0.4, 20, S / 2, S / 2, S * 0.48);
  grad.addColorStop(0, '#fffaf0');
  grad.addColorStop(0.7, '#f6e8cf');
  grad.addColorStop(1, '#e3cda9');
  g.beginPath();
  g.arc(S / 2, S / 2, S * 0.47, 0, TAU);
  g.clip();
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r()) * S * 0.42;
    const x = S / 2 + Math.cos(a) * d;
    const y = S / 2 + Math.sin(a) * d;
    const rad = 8 + r() * r() * 70;
    const soft = g.createRadialGradient(x, y, 0, x, y, rad);
    soft.addColorStop(0, 'rgba(178,152,120,.26)');
    soft.addColorStop(1, 'rgba(178,152,120,0)');
    g.fillStyle = soft;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return c;
}

/** How polished glass catches the light, painted once and shared by every ornament. */
export function glassShine() {
  const S = 256;
  const { c, g } = canvas(S, S);
  g.fillStyle = '#0c0d10';
  g.fillRect(0, 0, S, S);
  const body = g.createRadialGradient(S * 0.4, S * 0.34, 8, S * 0.5, S * 0.5, S * 0.52);
  body.addColorStop(0, '#d2d2d2');
  body.addColorStop(0.32, '#8e8e8e');
  body.addColorStop(0.72, '#3c3d41');
  body.addColorStop(0.93, '#1d1f25');
  body.addColorStop(1, '#5a6272');
  g.fillStyle = body;
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2, 0, TAU);
  g.fill();
  // Snow reflected from below
  const below = g.createLinearGradient(0, S * 0.62, 0, S);
  below.addColorStop(0, 'rgba(150,160,180,0)');
  below.addColorStop(0.35, 'rgba(150,160,180,.34)');
  below.addColorStop(1, 'rgba(120,130,150,.1)');
  g.fillStyle = below;
  g.fillRect(0, S * 0.62, S, S * 0.38);
  // Small warm lights and the moon
  for (const [x, y, rad, a] of [
    [0.33, 0.27, 0.085, 1], [0.62, 0.36, 0.04, 0.95], [0.73, 0.52, 0.03, 0.8], [0.24, 0.5, 0.032, 0.8],
    [0.48, 0.58, 0.022, 0.6], [0.58, 0.2, 0.026, 0.8], [0.4, 0.74, 0.02, 0.5],
  ]) {
    const spot = g.createRadialGradient(x * S, y * S, 0, x * S, y * S, rad * S * 1.7);
    spot.addColorStop(0, `rgba(255,252,244,${a})`);
    spot.addColorStop(0.45, `rgba(255,244,220,${a * 0.8})`);
    spot.addColorStop(1, 'rgba(255,230,190,0)');
    g.fillStyle = spot;
    g.fillRect(0, 0, S, S);
  }
  return c;
}

/** Wrapping paper, printed with small firs and snowflakes. */
export function wrappingPaper(base: string, ink: string) {
  const S = 512;
  const { c, g } = canvas(S, S);
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  const r = rng(9);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.045)';
    g.fillRect(r() * S, r() * S, 2 + r() * 5, 1.5);
  }
  g.fillStyle = ink;
  g.strokeStyle = ink;
  g.lineCap = 'round';
  const step = S / 4;
  const fir = (x: number, y: number) => {
    for (let i = 0; i < 3; i++) {
      const w = 11 + i * 7;
      const yy = y - 22 + i * 13;
      g.beginPath();
      g.moveTo(x, yy - 12);
      g.lineTo(x + w, yy + 8);
      g.quadraticCurveTo(x, yy + 3, x - w, yy + 8);
      g.fill();
    }
    g.fillRect(x - 2.5, y + 12, 5, 11);
  };
  const flake = (x: number, y: number) => {
    g.lineWidth = 3.4;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + ca * 21, y + sa * 21);
      for (const s of [-1, 1]) {
        g.moveTo(x + ca * 12, y + sa * 12);
        g.lineTo(x + ca * 12 + Math.cos(a + s * 0.8) * 8, y + sa * 12 + Math.sin(a + s * 0.8) * 8);
      }
      g.stroke();
    }
  };
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const x = (i + 0.5) * step;
      const y = (j + 0.5) * step;
      if ((i + j) % 2) fir(x, y);
      else flake(x, y);
      g.beginPath();
      g.arc(i * step, j * step, 4, 0, TAU);
      g.fill();
    }
  return c;
}
