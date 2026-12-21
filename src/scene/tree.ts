import * as THREE from 'three';
import { glassShine, twigs } from './art';
import { color, fogGlsl, lerp, rng, shared, texture } from './shared';

export const TREE_TOP = 7.3;
const BASE = 0.75;

/** The dark inside of the tree. Twigs further in than this are never drawn. */
const HEART = 2.05;
const HEART_TOP = TREE_TOP - 1.15;
const heartRadius = (y: number) => HEART * Math.max(0, 1 - (y - BASE) / (HEART_TOP - BASE));

export const treeRadius = (y: number) => {
  const f = Math.min(1, Math.max(0, (y - BASE) / (TREE_TOP - BASE)));
  return 2.75 * Math.pow(1 - f, 0.88) + 0.04;
};

const BULBS = ['#ffd08a', '#ffd08a', '#ffc36e', '#ff5a48', '#ffd08a', '#ffb54f', '#7fe0b0', '#ffd08a', '#ff7a4a'];

export function buildTree(quality: number) {
  const group = new THREE.Group();
  const r = rng(24);

  /* ---- String lights, wound from the ground up ---- */
  const bulbCount = quality > 0 ? 300 : 210;
  const turns = 10;
  const path: THREE.Vector3[] = [];
  for (let i = 0; i <= 4000; i++) {
    const f = i / 4000;
    const y = lerp(BASE + 0.1, TREE_TOP - 0.35, f);
    const a = f * turns * Math.PI * 2;
    const rad = treeRadius(y) * 1.05 + 0.3 * Math.min(1, (TREE_TOP - y) / 1.6);
    path.push(new THREE.Vector3(Math.cos(a) * rad, y - 0.12 + 0.05 * Math.sin(a * 7), Math.sin(a) * rad));
  }
  const along = [0];
  for (let i = 1; i < path.length; i++) along.push(along[i - 1] + path[i].distanceTo(path[i - 1]));
  const total = along[along.length - 1];
  const bulbs: { p: THREE.Vector3; t: number; c: THREE.Color }[] = [];
  for (let i = 0, j = 0; i < bulbCount; i++) {
    const want = ((i + 0.5) / bulbCount) * total;
    while (along[j] < want) j++;
    const p = path[j].clone();
    p.x += (r() - 0.5) * 0.12;
    p.y += (r() - 0.5) * 0.12;
    p.z += (r() - 0.5) * 0.12;
    bulbs.push({ p, t: (p.y - BASE) / (TREE_TOP - BASE), c: color(BULBS[(r() * BULBS.length) | 0]) });
  }

  /* ---- Boughs ---- */
  interface Sprig {
    m: THREE.Matrix4;
    p: THREE.Vector3;
    n: THREE.Vector3;
    out: number;
    snow: number;
    tint: number;
  }
  const sprigs: Sprig[] = [];
  const tips: THREE.Vector3[] = [];
  const layers = quality > 0 ? 30 : 25;
  const up = new THREE.Vector3(0, 1, 0);
  const xAxis = new THREE.Vector3();
  const yAxis = new THREE.Vector3();
  const zAxis = new THREE.Vector3();
  for (let k = 0; k < layers; k++) {
    const f = Math.pow(k / layers, 0.94);
    const y0 = lerp(BASE, TREE_TOP - 0.16, f);
    const boughs = Math.round(lerp(17, 5, f));
    const spin = r() * 6.28;
    for (let b = 0; b < boughs; b++) {
      const a = spin + ((b + (r() - 0.5) * 0.5) / boughs) * Math.PI * 2;
      const len = treeRadius(y0) * (0.8 + r() * 0.36) + 0.12;
      const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const size = lerp(0.98, 0.36, f);
      const steps = Math.max(2, Math.ceil(len / (size * 0.52)));
      const droop = lerp(0.5, 0.2, f) * (len / 2.4);
      const at = (s: number) =>
        new THREE.Vector3(dir.x * len * s, y0 + 0.16 * s - droop * s * s, dir.z * len * s);
      for (let i = 0; i < steps; i++) {
        const s = (i + 0.35) / steps;
        // The far side and the inside are never seen, so phones don't have to draw them
        if (s < 0.22 || (dir.z < -0.6 && f < 0.85)) continue;
        const p = at(s);
        const fwd = at(s + 0.05).sub(p).normalize();
        for (const side of i === steps - 1 ? [0, -1, 1] : [-1, 1]) {
          const yaw = side * (0.45 + r() * 0.35) + (r() - 0.5) * 0.2;
          xAxis.copy(fwd).applyAxisAngle(up, yaw);
          xAxis.y -= 0.12 * Math.abs(side) + r() * 0.1 - Math.max(0, f - 0.78) * 3.2;
          xAxis.normalize();
          zAxis.crossVectors(xAxis, up).normalize().applyAxisAngle(xAxis, (r() - 0.5) * 1.1);
          yAxis.crossVectors(zAxis, xAxis);
          const sc = size * (0.82 + r() * 0.36) * (side ? 0.92 : 1);
          const m = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis).scale(new THREE.Vector3(sc, sc, sc));
          m.setPosition(p);
          const mid = p.clone().addScaledVector(xAxis, sc * 0.55);
          if (Math.hypot(mid.x, mid.z) < heartRadius(mid.y) * 0.9) continue;
          sprigs.push({
            m,
            p: mid,
            n: new THREE.Vector3(mid.x, 0, mid.z).normalize().multiplyScalar(0.75).setY(0.66).normalize(),
            out: Math.min(1, Math.hypot(mid.x, mid.z) / treeRadius(mid.y)),
            snow: s > 0.4 && r() < 0.36 ? 1 : 0,
            tint: 0.8 + r() * 0.4,
          });
        }
      }
      if (r() < 0.5) tips.push(at(1).addScaledVector(dir, 0.34 * (1 - f * 0.5)));
    }
  }

  // Nearest first: whatever is hidden behind them can then be skipped while drawing
  sprigs.sort((p, q) => q.p.z - p.p.z);

  const quad = new THREE.BufferGeometry();
  const w = 0.42;
  const pos = [0, -w, 0, 1, -w, 0, 1, w, 0, 0, w, 0].flatMap((v) => v);
  // Two crossed blades: one lying flat along the bough, one tilted
  const verts: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  [0.15, 1.25].forEach((tilt, q) => {
    for (let i = 0; i < 4; i++) {
      const x = pos[i * 3];
      const v = pos[i * 3 + 1];
      verts.push(x, Math.sin(tilt) * v, Math.cos(tilt) * v);
      uvs.push(x, v / (2 * w) + 0.5);
    }
    index.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
  });
  // A small fan facing outward, so boughs that point at you don't disappear
  [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]].forEach(([z, y], i) => {
    verts.push(0.66, y, z);
    uvs.push(i === 1 || i === 2 ? 3 : 2, i > 1 ? 1 : 0);
  });
  index.push(8, 9, 10, 8, 10, 11);
  quad.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  quad.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  quad.setIndex(index);

  const n = sprigs.length;
  const aInfo = new Float32Array(n * 3);
  const aNormal = new Float32Array(n * 3);
  const aGlow = new Float32Array(n * 4);
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: { ...shared, map: { value: texture(twigs()) } },
    vertexShader: /* glsl */ `
      attribute vec3 aInfo; attribute vec3 aNormal; attribute vec4 aGlow;
      varying vec2 vUv; varying vec3 vInfo; varying vec3 vN; varying vec4 vGlow; varying float vDepth; varying float vTip; varying float vY;
      uniform float uTime;
      void main() {
        vUv = vec2((uv.x + aInfo.y) * 0.25, uv.y);
        vInfo = aInfo; vN = aNormal; vGlow = aGlow; vTip = min(uv.x, 1.0);
        vec4 p = instanceMatrix * vec4(position, 1.0);
        p.y += sin(uTime * 0.7 + p.x * 1.3 + p.z) * 0.012 * vTip;
        vY = p.y;
        vec4 mv = modelViewMatrix * p;
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform vec3 uMoonDir; uniform float uLit, uWarm, uStar, uGift;
      varying vec2 vUv; varying vec3 vInfo; varying vec3 vN; varying vec4 vGlow; varying float vDepth; varying float vTip; varying float vY;
      ${fogGlsl}
      void main() {
        vec4 t = texture2D(map, vUv);
        float a = clamp((t.a - 0.35) / max(fwidth(t.a), 0.0001) + 0.5, 0.0, 1.0);
        if (a < 0.05) discard;
        vec3 albedo = t.rgb * vInfo.z;
        float moon = max(dot(vN, uMoonDir), 0.0);
        float hollow = mix(0.22, 1.0, smoothstep(0.35, 1.0, vInfo.x)) * mix(0.7, 1.15, vTip);
        vec3 light = mix(vec3(0.07, 0.12, 0.25), vec3(0.2, 0.23, 0.4), uWarm) + vec3(0.34, 0.5, 0.84) * moon * mix(0.42, 0.8, uWarm);
        vec3 c = albedo * light * hollow;
        float on = smoothstep(vGlow.a - 0.03, vGlow.a + 0.05, uLit * 1.1);
        vec3 near = albedo * vGlow.rgb * on * 2.6 * mix(0.45, 1.0, hollow);
        c += near / (1.0 + near * 1.9);
        c += albedo * vec3(1.0, 0.72, 0.35) * uStar * 0.9 * smoothstep(4.6, 7.4, vY);
        c += albedo * vec3(1.0, 0.62, 0.28) * uGift * 1.15 * smoothstep(4.6, 0.6, vY) * max(vN.z, 0.0);
        gl_FragColor = vec4(applyFog(c, vDepth), a);
        #include <colorspace_fragment>
      }`,
  });
  const boughs = new THREE.InstancedMesh(quad, mat, n);
  sprigs.forEach((s, i) => {
    boughs.setMatrixAt(i, s.m);
    aInfo.set([s.out, s.snow, s.tint], i * 3);
    aNormal.set([s.n.x, s.n.y, s.n.z], i * 3);
    let R = 0;
    let G = 0;
    let B = 0;
    let when = 0;
    let sum = 0;
    for (const b of bulbs) {
      const d2 = b.p.distanceToSquared(s.p);
      if (d2 > 1.1) continue;
      const k = 1 / (0.05 + d2 * 3.2) - 0.26;
      R += b.c.r * k;
      G += b.c.g * k;
      B += b.c.b * k;
      when += b.t * k;
      sum += k;
    }
    const e = 0.085;
    aGlow.set([R * e, G * e, B * e, sum ? when / sum : 2], i * 4);
  });
  quad.setAttribute('aInfo', new THREE.InstancedBufferAttribute(aInfo, 3));
  quad.setAttribute('aNormal', new THREE.InstancedBufferAttribute(aNormal, 3));
  quad.setAttribute('aGlow', new THREE.InstancedBufferAttribute(aGlow, 4));
  boughs.frustumCulled = false;
  group.add(boughs);

  /* ---- Trunk and a dark heart so the sky doesn't show through ---- */
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.26, 1.3, 10),
    new THREE.MeshLambertMaterial({ color: '#3b2a22' }),
  );
  trunk.position.y = 0.55;
  group.add(trunk);
  const heart = new THREE.Mesh(
    new THREE.ConeGeometry(HEART, HEART_TOP - BASE, 24),
    new THREE.MeshBasicMaterial({ color: '#04100f' }),
  );
  const heartDark = color('#04100f');
  const heartLit = color('#1b3a22');
  heart.position.y = (BASE + HEART_TOP) / 2;
  group.add(heart);

  /* ---- Bulbs ---- */
  const bp = new Float32Array(bulbCount * 3);
  const bc = new Float32Array(bulbCount * 3);
  const bi = new Float32Array(bulbCount * 2);
  bulbs.forEach((b, i) => {
    bp.set([b.p.x, b.p.y, b.p.z], i * 3);
    bc.set([b.c.r, b.c.g, b.c.b], i * 3);
    bi.set([b.t, r()], i * 2);
  });
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bg.setAttribute('aColor', new THREE.BufferAttribute(bc, 3));
  bg.setAttribute('aInfo', new THREE.BufferAttribute(bi, 2));
  const bulbMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: shared,
    vertexShader: /* glsl */ `
      attribute vec3 aColor; attribute vec2 aInfo;
      uniform float uTime, uLit, uPointScale;
      varying vec3 vColor; varying float vOn;
      void main() {
        float edge = uLit * 1.1 - aInfo.x;
        float on = smoothstep(0.0, 0.03, edge);
        float flash = on * exp(-max(edge, 0.0) * 14.0) * step(uLit, 0.995);
        float twinkle = 0.86 + 0.14 * sin(uTime * (0.8 + aInfo.y * 1.6) + aInfo.y * 60.0);
        vOn = on * twinkle * (1.0 + flash * 1.2) + 0.012;
        vColor = aColor;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = 0.7 * (1.0 + flash * 0.7) * uPointScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vOn;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float core = smoothstep(0.23, 0.12, d);
        float halo = pow(1.0 - d, 4.2) * 0.32;
        vec3 c = (vColor * halo * 1.25 + mix(vColor, vec3(1.0, 0.95, 0.85), 0.62) * core * 1.2) * vOn;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const bulbPoints = new THREE.Points(bg, bulbMat);
  bulbPoints.frustumCulled = false;
  bulbPoints.renderOrder = 3;
  group.add(bulbPoints);

  /* ---- Glass ornaments ---- */
  const glass = new THREE.MeshMatcapMaterial({ matcap: texture(glassShine()) });
  const shown = tips.filter((p) => p.y < TREE_TOP - 1).slice(0, 96);
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, quality > 0 ? 20 : 14, 14), glass, shown.length);
  const paint = ['#c0202e', '#d9a441', '#c0202e', '#e9e2d3', '#1f6b50', '#d9a441', '#8f1822'].map(color);
  const mm = new THREE.Matrix4();
  shown.forEach((p, i) => {
    const s = lerp(0.18, 0.09, p.y / TREE_TOP) * (0.8 + r() * 0.5);
    mm.makeScale(s, s, s).setPosition(p.x, p.y - s * 0.9, p.z);
    balls.setMatrixAt(i, mm);
    balls.setColorAt(i, paint[(r() * paint.length) | 0]);
  });
  balls.frustumCulled = false;
  group.add(balls);

  /* ---- The star ---- */
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const rad = i % 2 ? 0.17 : 0.42;
    if (i) shape.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else shape.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  const starMat = new THREE.MeshPhongMaterial({
    color: '#d9a441',
    specular: '#ffe2a8',
    shininess: 30,
    flatShading: true,
    emissive: '#ffbf5e',
    emissiveIntensity: 0,
  });
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 1 }),
    starMat,
  );
  star.position.set(0, TREE_TOP + 0.22, 0);
  group.add(star);

  const flare = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: shared,
      vertexShader: /* glsl */ `
        varying vec2 vUv; uniform float uStar;
        void main() {
          vUv = uv * 2.0 - 1.0;
          vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          mv.xy += position.xy * (3.5 + 3.0 * uStar);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform float uStar, uTime;
        void main() {
          float d = length(vUv);
          float fall = pow(max(0.0, 1.0 - d), 3.0);
          float breathe = 0.93 + 0.07 * sin(uTime * 1.3);
          float rays = exp(-abs(vUv.x) * 46.0) * pow(max(0.0, 1.0 - abs(vUv.y)), 3.0)
                     + exp(-abs(vUv.y) * 46.0) * pow(max(0.0, 1.0 - abs(vUv.x)), 3.0);
          vec3 c = vec3(1.0, 0.6, 0.2) * pow(fall, 1.4) * 0.55 + vec3(1.0, 0.9, 0.7) * (exp(-d * d * 90.0) * 0.8 + rays * 0.5);
          gl_FragColor = vec4(c * uStar * breathe, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  flare.position.copy(star.position);
  flare.renderOrder = 5;
  flare.frustumCulled = false;
  group.add(flare);

  return {
    group,
    /** Up close only the front of the tree can be seen. */
    showOnlyFront(on: boolean) {
      let k = n;
      if (on) for (k = 0; k < n && sprigs[k].p.z > 0.15; k++);
      boughs.count = k;
    },
    update(time: number) {
      const lit = shared.uLit.value;
      heart.material.color.copy(heartDark).lerp(heartLit, lit * 0.8);
      glass.color.setScalar(0.62 + lit * 1.5);
      starMat.emissiveIntensity = 0.02 + shared.uStar.value * 2.4;
      star.rotation.y = Math.sin(time * 0.25) * 0.25;
      flare.visible = shared.uStar.value > 0.002;
    },
  };
}
