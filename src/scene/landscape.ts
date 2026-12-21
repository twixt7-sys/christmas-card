import * as THREE from 'three';
import { houses, moon as moonArt, pines, restingDeer } from './art';
import { GIFT_AT, color, fogGlsl, groundHeight, lerp, rng, shared, texture } from './shared';

/** The first window that is lit, long before anything else. */
export const FIRST_HOUSE = new THREE.Vector3(-23, 0, -46);

const LANTERNS: [number, number][] = [
  [-2.7, 7.4],
  [2.9, 6.2],
  [-3.6, 11],
  [3.8, 9.8],
  [-3.9, 3.4],
  [4.4, 2.6],
];

/* ------------------------------ Sky ------------------------------ */

export function buildSky(quality: number) {
  const group = new THREE.Group();
  const uniforms = {
    ...shared,
    uMoonAt: { value: new THREE.Vector3(0, 0.2, -1) },
    uMoonOn: { value: 0 },
    cZen: { value: color('#050b1c') },
    cMid: { value: color('#0c1f3d') },
    cHor: { value: color('#1d3f63') },
    wZen: { value: color('#0d1536') },
    wMid: { value: color('#272d68') },
    wHor: { value: color('#8c5560') },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(180, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vDir; uniform vec3 cZen, cMid, cHor, wZen, wMid, wHor, uMoonAt; uniform float uWarm, uMoonOn;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          vec3 d = normalize(vDir);
          float h = max(d.y, 0.0);
          vec3 zen = mix(cZen, wZen, uWarm), mid = mix(cMid, wMid, uWarm), hor = mix(cHor, wHor, uWarm);
          vec3 c = mix(hor, mid, smoothstep(0.0, 0.2, h));
          c = mix(c, zen, smoothstep(0.14, 0.75, h));
          float m = max(dot(d, normalize(uMoonAt)), 0.0);
          c += vec3(0.62, 0.6, 0.72) * uMoonOn * (pow(m, 500.0) * 0.3 + pow(m, 90.0) * 0.055);
          c += (hash(gl_FragCoord.xy) - 0.5) / 180.0;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  group.add(dome);

  // Stars
  const r = rng(77);
  const count = quality > 0 ? 1500 : 900;
  const p = new Float32Array(count * 3);
  const s = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const y = 0.06 + Math.pow(r(), 0.8) * 0.94;
    const k = Math.sqrt(1 - y * y);
    p.set([Math.cos(a) * k * 170, y * 170, Math.sin(a) * k * 170], i * 3);
    s.set([0.35 + Math.pow(r(), 7) * 1.5, r()], i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('aStar', new THREE.BufferAttribute(s, 2));
  const stars = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: /* glsl */ `
        attribute vec2 aStar; uniform float uTime, uPointScale, uWarm; varying float vA;
        void main() {
          float tw = 0.72 + 0.28 * sin(uTime * (0.5 + aStar.y * 1.7) + aStar.y * 90.0);
          vA = tw * mix(0.62, 1.0, uWarm) * smoothstep(8.0, 45.0, position.y);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = max(1.6, aStar.x * 1.25 * uPointScale / 170.0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = smoothstep(1.0, 0.1, d);
          gl_FragColor = vec4(vec3(0.86, 0.91, 1.0) * a * a * vA, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  stars.renderOrder = -9;
  stars.frustumCulled = false;
  group.add(stars);

  const moonMat = new THREE.MeshBasicMaterial({ map: texture(moonArt()), transparent: true, depthWrite: false, fog: false });
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), moonMat);
  moon.renderOrder = -8;
  group.add(moon);

  return {
    group,
    /** Direction of the moon, given as degrees right of centre and degrees above the horizon. */
    placeMoon(right: number, above: number, size: number) {
      const a = THREE.MathUtils.degToRad(right);
      const e = THREE.MathUtils.degToRad(above);
      const dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
      uniforms.uMoonAt.value.copy(dir);
      moon.position.copy(dir).multiplyScalar(160);
      moon.scale.setScalar(size);
      moon.lookAt(0, 0, 0);
    },
    moonDirection: uniforms.uMoonAt.value,
    setMoon(on: number) {
      uniforms.uMoonOn.value = on;
      moonMat.opacity = on;
      moon.visible = on > 0.003;
    },
    /** The colour distant things fade into. */
    horizon(warm: number, out: THREE.Color) {
      out.copy(uniforms.cHor.value).lerp(uniforms.wHor.value, warm).lerp(uniforms.cMid.value, 0.28 * (1 - warm)).lerp(uniforms.wMid.value, 0.42 * warm);
    },
  };
}

/* ---------------------------- Snowfield ---------------------------- */

function buildGround(quality: number) {
  const seg = quality > 0 ? 110 : 80;
  const geo = new THREE.PlaneGeometry(150, 110, seg, seg);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -16);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, groundHeight(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  return new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uLanterns: { value: LANTERNS.map(([x, z]) => new THREE.Vector2(x, z)) }, uGiftAt: { value: GIFT_AT } },
      vertexShader: /* glsl */ `
        varying vec3 vP; varying vec3 vN; varying float vDepth;
        void main() { vP = position; vN = normal; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `
        varying vec3 vP; varying vec3 vN; varying float vDepth;
        uniform vec3 uMoonDir, uGiftAt; uniform float uTime, uWarm, uLit, uStar, uGift; uniform vec2 uLanterns[6];
        ${fogGlsl}
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        void main() {
          float e = 0.12;
          vec2 q = vP.xz * 1.1;
          float n0 = noise(q) + 0.5 * noise(q * 2.7), nx = noise(q + vec2(e, 0.0)) + 0.5 * noise((q + vec2(e, 0.0)) * 2.7), nz = noise(q + vec2(0.0, e)) + 0.5 * noise((q + vec2(0.0, e)) * 2.7);
          float g0 = noise(vP.xz * 9.0) + 0.6 * noise(vP.xz * 23.0), gx = noise(vP.xz * 9.0 + vec2(0.4, 0.0)) + 0.6 * noise(vP.xz * 23.0 + vec2(0.9, 0.0));
          vec3 n = normalize(vN + vec3(n0 - nx, 0.0, n0 - nz) * 0.7 + vec3(g0 - gx, 0.0, 0.0) * 0.2 * smoothstep(16.0, 4.0, vDepth));
          float moon = max(dot(n, uMoonDir), 0.0);
          vec3 snow = vec3(0.86, 0.91, 1.0);
          vec3 c = snow * (mix(vec3(0.02, 0.045, 0.11), vec3(0.07, 0.075, 0.16), uWarm) + vec3(0.12, 0.215, 0.42) * pow(moon, 1.7) * mix(0.62, 0.92, uWarm));
          float r = length(vP.xz);
          c *= mix(0.42, 1.0, smoothstep(0.6, 3.4, r));
          float facing = 0.75 + 0.5 * dot(n, normalize(vec3(-vP.x, 2.2, -vP.z)));
          c += snow * vec3(1.0, 0.47, 0.15) * uLit * 0.4 * exp(-r * r / 30.0) * facing;
          c += snow * vec3(1.0, 0.62, 0.3) * uStar * 0.13 * exp(-r * r / 130.0);
          vec2 gd = vP.xz - uGiftAt.xz;
          c *= 1.0 - 0.62 * exp(-pow(max(abs(gd.x), abs(gd.y)) * 1.12, 4.0));
          c += snow * vec3(1.0, 0.46, 0.13) * uGift * 0.6 * exp(-dot(gd, gd) / 4.2);
          float lamp = smoothstep(0.02, 0.2, uLit);
          for (int i = 0; i < 6; i++) { vec2 l = vP.xz - uLanterns[i]; c += snow * vec3(1.0, 0.52, 0.18) * lamp * 0.5 * exp(-dot(l, l) / 1.3); }
          vec2 grid = vP.xz * 34.0; vec2 cell = floor(grid); float dotted = smoothstep(0.32, 0.1, length(fract(grid) - 0.5));
          float spark = hash(cell);
          float tw = pow(max(0.0, sin(uTime * 0.8 + spark * 90.0 + dot(cameraPosition, vec3(2.0)))), 24.0);
          c += step(0.984, spark) * dotted * tw * (0.35 + uLit * 0.5) * smoothstep(17.0, 5.0, vDepth);
          gl_FragColor = vec4(applyFog(c, vDepth), 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
}

/* ----------------------- Hills, cut like paper ----------------------- */

const HILLS = [
  { z: -34, base: 1.1, amp: 1.5, f: 0.085, seed: 0.4, tone: '#5e86b8', trees: 34 },
  { z: -52, base: 3.6, amp: 2.4, f: 0.062, seed: 2.2, tone: '#4d74a6', trees: 40 },
  { z: -74, base: 8.0, amp: 4.2, f: 0.045, seed: 5.1, tone: '#3f6494', trees: 0 },
  { z: -104, base: 13, amp: 9.5, f: 0.036, seed: 7.7, tone: '#365684', trees: 0 },
];

function hillTop(i: number, x: number) {
  const h = HILLS[i];
  const jag = i === 3 ? 1.6 * Math.abs(Math.sin(x * 0.11 + 1)) + 0.9 * Math.abs(Math.sin(x * 0.27)) : 0;
  return h.base + h.amp * (0.6 * Math.sin(x * h.f + h.seed) + 0.4 * Math.sin(x * h.f * 2.3 + h.seed * 2)) + jag;
}

function buildHills() {
  const group = new THREE.Group();
  HILLS.forEach((h, i) => {
    const half = 40 + -h.z * 1.05;
    const n = 220;
    const v: number[] = [];
    const t: number[] = [];
    const idx: number[] = [];
    for (let k = 0; k <= n; k++) {
      const x = lerp(-half, half, k / n);
      v.push(x, hillTop(i, x), h.z, x, -6, h.z);
      t.push(1, 0);
      if (k) idx.push(k * 2 - 2, k * 2 - 1, k * 2, k * 2, k * 2 - 1, k * 2 + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.setAttribute('aTop', new THREE.Float32BufferAttribute(t, 1));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: { ...shared, uTone: { value: color(h.tone) } },
        vertexShader: `attribute float aTop; varying float vTop; varying vec3 vP; varying float vDepth; void main(){ vTop = aTop; vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: /* glsl */ `
          varying float vTop; varying vec3 vP; varying float vDepth; uniform vec3 uTone; uniform float uWarm;
          ${fogGlsl}
          void main() {
            vec3 c = uTone * mix(0.16, 0.52, smoothstep(0.35, 1.0, vTop));
            c += uTone * vec3(0.55, 0.65, 0.8) * smoothstep(0.93, 1.0, vTop) * 0.4;
            c = mix(c, c * vec3(1.35, 0.95, 0.95), uWarm);
            gl_FragColor = vec4(applyFog(c, vDepth), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    );
    mesh.frustumCulled = false;
    group.add(mesh);
  });
  return group;
}

/* ----------------------- Upright 2D cut-outs ----------------------- */

interface Card {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  cell: number;
  flip?: boolean;
  shade?: number;
}

/** Many upright pictures that share one sheet, drawn together. */
function cards(list: Card[], sheet: THREE.Texture, columns: number) {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const a = new Float32Array(list.length * 3);
  const mesh = new THREE.InstancedMesh(
    geo,
    new THREE.ShaderMaterial({
      alphaToCoverage: true,
      side: THREE.DoubleSide,
      uniforms: { ...shared, map: { value: sheet }, uCols: { value: columns } },
      vertexShader: /* glsl */ `
        attribute vec3 aCard; uniform float uCols; varying vec2 vUv; varying float vDepth, vShade, vH; varying vec3 vW;
        void main() {
          float u = mix(uv.x, 1.0 - uv.x, aCard.y);
          vUv = vec2((aCard.x + u) / uCols, uv.y); vShade = aCard.z; vH = uv.y;
          vec4 w = instanceMatrix * vec4(position, 1.0); vW = w.xyz;
          vec4 mv = modelViewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform float uWarm, uLit; varying vec2 vUv; varying float vDepth, vShade, vH; varying vec3 vW;
        ${fogGlsl}
        void main() {
          vec4 t = texture2D(map, vUv);
          float a = clamp((t.a - 0.4) / max(fwidth(t.a), 0.0001) + 0.5, 0.0, 1.0);
          if (a < 0.05) discard;
          vec3 c = t.rgb * mix(vec3(0.24, 0.35, 0.58), vec3(0.4, 0.38, 0.52), uWarm) * vShade * mix(0.75, 1.1, vH);
          float d = length(vW.xz);
          c += t.rgb * vec3(1.0, 0.58, 0.26) * uLit * 1.5 * exp(-d * d / 60.0);
          gl_FragColor = vec4(applyFog(c, vDepth), a);
          #include <colorspace_fragment>
        }`,
    }),
    list.length,
  );
  const m = new THREE.Matrix4();
  list.sort((p, q) => q.z - p.z);
  list.forEach((c, i) => {
    m.makeScale(c.w, c.h, 1).setPosition(c.x, c.y, c.z);
    mesh.setMatrixAt(i, m);
    a.set([c.cell, c.flip ? 1 : 0, c.shade ?? 1], i * 3);
  });
  geo.setAttribute('aCard', new THREE.InstancedBufferAttribute(a, 3));
  mesh.frustumCulled = false;
  return mesh;
}

function buildForest() {
  const r = rng(42);
  const list: Card[] = [];
  const add = (x: number, y: number, z: number, h: number, shade: number) =>
    list.push({ x, y: y - 0.25, z, h, w: h * 0.6, cell: (r() * 3) | 0, flip: r() > 0.5, shade });
  // Around the clearing, leaving the view to the village open
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1;
    const z = lerp(1, -25, r());
    const x = side * (6.6 + r() * 15 + Math.max(0, -z - 6) * 0.35);
    if (Math.abs(x + 22) < 6.5 && z > -30) continue;
    add(x, groundHeight(x, z), z, 4.2 + r() * 4.6, 0.8 + r() * 0.35);
  }
  HILLS.forEach((h, i) => {
    for (let k = 0; k < h.trees; k++) {
      const x = (r() * 2 - 1) * (44 + i * 18);
      if (Math.abs(x - FIRST_HOUSE.x) < 5) continue;
      add(x, hillTop(i, x) - 0.2, h.z - 0.1, 2.6 + r() * 3.4, 0.85);
    }
  });
  return cards(list, texture(pines()), 3);
}

/* ------------------------------ Village ------------------------------ */

function buildVillage() {
  const group = new THREE.Group();
  const r = rng(8);
  const art = houses();
  // x, z, size, which house, order in which its windows light up
  const spots: [number, number, number, number, number][] = [
    [FIRST_HOUSE.x, FIRST_HOUSE.z, 4.4, 0, -1],
    [-15.5, -45, 3.7, 1, 0.5],
    [-9.8, -47, 4.0, 2, 0.16],
    [-5.2, -44, 3.4, 1, 0.68],
    [5.6, -45, 5.4, 3, 0.86],
    [10.6, -44, 3.7, 0, 0.3],
    [15.4, -47, 3.9, 1, 0.76],
    [21, -45, 4.3, 2, 0.42],
    [28, -46, 3.8, 0, 0.58],
    [-31, -46, 3.9, 1, 0.8],
    [1.2, -48, 3.2, 0, 0.62],
    [35, -47, 3.6, 1, 0.94],
    [-39, -47, 3.7, 2, 0.36],
  ];
  const n = spots.length;
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const a = new Float32Array(n * 2);
  const glow = texture(art.glow, false);
  const mesh = new THREE.InstancedMesh(
    geo,
    new THREE.ShaderMaterial({
      alphaToCoverage: true,
      uniforms: { ...shared, map: { value: texture(art.color) }, uGlow: { value: glow } },
      vertexShader: /* glsl */ `
        attribute vec2 aHouse; varying vec2 vUv; varying float vDepth, vOrder;
        void main() { vUv = vec2((aHouse.x + uv.x) / 4.0, uv.y); vOrder = aHouse.y; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map, uGlow; uniform float uLit, uStar, uWarm; varying vec2 vUv; varying float vDepth, vOrder;
        ${fogGlsl}
        void main() {
          vec4 t = texture2D(map, vUv);
          float a = clamp((t.a - 0.4) / max(fwidth(t.a), 0.0001) + 0.5, 0.0, 1.0);
          if (a < 0.05) discard;
          float w = texture2D(uGlow, vUv).r;
          float on = max(step(vOrder, -0.5), smoothstep(vOrder, vOrder + 0.04, max(uLit * 0.92, uStar * 1.1)));
          vec3 c = applyFog(t.rgb * mix(vec3(0.22, 0.32, 0.54), vec3(0.4, 0.36, 0.5), uWarm), vDepth);
          c += vec3(1.0, 0.62, 0.24) * w * on * 1.25;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    }),
    n,
  );
  const m = new THREE.Matrix4();
  const gp = new Float32Array(n * 3);
  const go = new Float32Array(n * 2);
  spots.forEach(([x, z, s, kind, order], i) => {
    // Houses stand on the near hill or just in front of the second one
    const y = hillTop(1, x) * 0.62 + 0.6;
    m.makeScale(s, s, 1).setPosition(x, y, z);
    mesh.setMatrixAt(i, m);
    a.set([kind, order], i * 2);
    gp.set([x, y + s * 0.28, z + 0.3], i * 3);
    go.set([order, r()], i * 2);
    if (i === 0) FIRST_HOUSE.y = y;
  });
  geo.setAttribute('aHouse', new THREE.InstancedBufferAttribute(a, 2));
  mesh.frustumCulled = false;
  group.add(mesh);

  // A bank of snow for the village to stand on
  const v: number[] = [];
  const t: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k <= 160; k++) {
    const x = lerp(-90, 90, k / 160);
    v.push(x, hillTop(1, x) * 0.62 + 0.75, -43.6, x, -6, -43.6);
    t.push(1, 0);
    if (k) idx.push(k * 2 - 2, k * 2 - 1, k * 2, k * 2, k * 2 - 1, k * 2 + 1);
  }
  const bankGeo = new THREE.BufferGeometry();
  bankGeo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  bankGeo.setAttribute('aTop', new THREE.Float32BufferAttribute(t, 1));
  bankGeo.setIndex(idx);
  const bank = new THREE.Mesh(
    bankGeo,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: shared,
      vertexShader: `attribute float aTop; varying float vTop; varying float vDepth; void main(){ vTop = aTop; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `
        varying float vTop; varying float vDepth; uniform float uWarm, uLit, uStar;
        ${fogGlsl}
        void main() {
          vec3 c = vec3(0.1, 0.18, 0.34) * mix(0.35, 1.0, smoothstep(0.5, 1.0, vTop));
          c += vec3(0.5, 0.25, 0.1) * max(uLit * 0.4, uStar * 0.7) * smoothstep(0.8, 1.0, vTop);
          gl_FragColor = vec4(applyFog(c, vDepth), 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  bank.frustumCulled = false;
  group.add(bank);

  // Soft light around lit windows
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  pg.setAttribute('aHouse', new THREE.BufferAttribute(go, 2));
  const halos = new THREE.Points(
    pg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: shared,
      vertexShader: /* glsl */ `
        attribute vec2 aHouse; uniform float uLit, uStar, uPointScale, uTime; varying float vOn;
        void main() {
          float first = step(aHouse.x, -0.5);
          vOn = max(first * mix(1.25, 0.8, uLit), smoothstep(aHouse.x, aHouse.x + 0.04, max(uLit * 0.92, uStar * 1.1)));
          vOn *= 0.94 + 0.06 * sin(uTime * 2.1 + aHouse.y * 40.0) * sin(uTime * 3.7 + aHouse.y * 9.0);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = mix(10.0, 13.0, first) * uPointScale / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vOn;
        void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 4.0); gl_FragColor = vec4(vec3(1.0, 0.42, 0.1) * a * 0.34 * vOn, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  halos.frustumCulled = false;
  halos.renderOrder = 2;
  group.add(halos);
  return group;
}

/* ------------------------ Things in the clearing ------------------------ */

function buildLanterns() {
  const group = new THREE.Group();
  const iron = new THREE.MeshLambertMaterial({ color: '#1b1d22' });
  const pane = new THREE.MeshBasicMaterial({ color: '#000000', toneMapped: false });
  const lit = color('#ffb347');
  const unlit = color('#10161f');
  const post = new THREE.BoxGeometry(0.03, 0.42, 0.03);
  const plate = new THREE.BoxGeometry(0.36, 0.05, 0.36);
  const cap = new THREE.ConeGeometry(0.29, 0.2, 4);
  cap.rotateY(Math.PI / 4);
  const snow = new THREE.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const white = new THREE.MeshLambertMaterial({ color: '#cfe0f2' });
  LANTERNS.forEach(([x, z], i) => {
    const l = new THREE.Group();
    const base = new THREE.Mesh(plate, iron);
    base.position.y = 0.05;
    const top = new THREE.Mesh(plate, iron);
    top.position.y = 0.5;
    const roof = new THREE.Mesh(cap, iron);
    roof.position.y = 0.61;
    const cover = new THREE.Mesh(snow, white);
    cover.scale.set(1, 0.42, 1);
    cover.position.y = 0.63;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.4, 0.25), pane);
    glass.position.y = 0.28;
    l.add(base, top, roof, cover, glass);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const p = new THREE.Mesh(post, iron);
        p.position.set(sx * 0.145, 0.28, sz * 0.145);
        l.add(p);
      }
    l.position.set(x, groundHeight(x, z), z);
    l.rotation.y = i * 1.1;
    l.scale.setScalar(1.15);
    group.add(l);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(LANTERNS.flatMap(([x, z]) => [x, groundHeight(x, z) + 0.34, z]), 3));
  const halo = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: shared,
      vertexShader: `uniform float uLit, uPointScale, uTime; varying float vOn; void main(){ vOn = smoothstep(0.02, 0.2, uLit) * (0.92 + 0.08 * sin(uTime * 5.0 + position.x * 9.0) * sin(uTime * 2.3 + position.z)); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = 2.5 * uPointScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `varying float vOn; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.56, 0.2) * pow(max(0.0, 1.0 - d), 4.2) * 0.6 * vOn, 1.0);
        #include <colorspace_fragment>
      }`,
    }),
  );
  halo.renderOrder = 3;
  group.add(halo);
  return {
    group,
    update() {
      const on = Math.min(1, Math.max(0, (shared.uLit.value - 0.02) / 0.18));
      pane.color.copy(unlit).lerp(lit, on);
    },
  };
}

function buildSnowman() {
  const g = new THREE.Group();
  const snow = new THREE.MeshLambertMaterial({ color: '#dfeaf6' });
  const coal = new THREE.MeshLambertMaterial({ color: '#16161a' });
  const wool = new THREE.MeshLambertMaterial({ color: '#b3202c' });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  add(new THREE.SphereGeometry(0.62, 24, 18), snow, 0, 0.46, 0).scale.y = 0.9;
  add(new THREE.SphereGeometry(0.45, 24, 18), snow, 0, 1.2, 0);
  add(new THREE.SphereGeometry(0.32, 24, 18), snow, 0, 1.78, 0);
  const scarf = add(new THREE.TorusGeometry(0.29, 0.085, 10, 26), wool, 0, 1.53, 0);
  scarf.rotation.x = Math.PI / 2 + 0.08;
  const tail = add(new THREE.BoxGeometry(0.15, 0.5, 0.05), wool, 0.19, 1.28, 0.38);
  tail.rotation.set(-0.12, 0, 0.12);
  add(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 24), coal, 0, 2.02, 0).rotation.z = -0.1;
  add(new THREE.CylinderGeometry(0.22, 0.24, 0.36, 24), coal, 0.02, 2.2, 0).rotation.z = -0.1;
  add(new THREE.CylinderGeometry(0.245, 0.245, 0.07, 24), wool, 0.005, 2.07, 0).rotation.z = -0.1;
  const nose = add(new THREE.ConeGeometry(0.045, 0.32, 10), new THREE.MeshLambertMaterial({ color: '#d9702b' }), 0, 1.77, 0.44);
  nose.rotation.x = Math.PI / 2;
  const dot = new THREE.SphereGeometry(0.034, 8, 8);
  add(dot, coal, -0.11, 1.87, 0.28);
  add(dot, coal, 0.11, 1.87, 0.28);
  for (let i = 0; i < 5; i++) add(dot, coal, (i - 2) * 0.062, 1.655 + Math.abs(i - 2) * 0.017, 0.295).scale.setScalar(0.62);
  for (let i = 0; i < 3; i++) add(dot, coal, 0, 1.36 - i * 0.16, 0.425 + (i ? 0.02 : 0));
  const stick = new THREE.CylinderGeometry(0.016, 0.026, 0.85, 6);
  const bark = new THREE.MeshLambertMaterial({ color: '#3d2b22' });
  add(stick, bark, -0.72, 1.42, 0.05).rotation.z = 1.05;
  add(stick, bark, 0.74, 1.4, 0.05).rotation.z = -0.95;
  g.position.set(3.6, groundHeight(3.6, 1.0) - 0.05, 1.0);
  g.rotation.y = -0.25;
  return g;
}

export function buildLandscape(quality: number) {
  const group = new THREE.Group();
  const lanterns = buildLanterns();
  const herd = cards(
    [{ x: -4.7, y: groundHeight(-4.7, -1.4) - 0.12, z: -1.4, w: 3.7, h: 2.78, cell: 0, shade: 1.15 }],
    texture(restingDeer()),
    1,
  );
  group.add(buildGround(quality), buildHills(), buildForest(), buildVillage(), lanterns.group, buildSnowman(), herd);
  return { group, update: lanterns.update };
}
