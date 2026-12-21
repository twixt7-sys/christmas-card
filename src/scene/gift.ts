import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wrappingPaper } from './art';
import { GIFT_AT, clamp, groundHeight, lerp, shared, smooth, texture } from './shared';

/** A flat strip of satin that can be bent into any shape. */
class Ribbon extends THREE.Mesh<THREE.BufferGeometry, THREE.Material> {
  private p = new THREE.Vector3();
  private side = new THREE.Vector3();

  constructor(
    private n: number,
    private width: number,
    material: THREE.Material,
  ) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3));
    const idx: number[] = [];
    for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    g.setIndex(idx);
    super(g, material);
    this.frustumCulled = false;
  }

  bend(shape: (s: number, p: THREE.Vector3, side: THREE.Vector3) => void) {
    const a = this.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i <= this.n; i++) {
      shape(i / this.n, this.p, this.side);
      this.side.normalize().multiplyScalar(this.width / 2);
      a.setXYZ(i * 2, this.p.x - this.side.x, this.p.y - this.side.y, this.p.z - this.side.z);
      a.setXYZ(i * 2 + 1, this.p.x + this.side.x, this.p.y + this.side.y, this.p.z + this.side.z);
    }
    a.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }
}

/** Lays the printed paper at the same scale on every side, so nothing looks stretched. */
function wrap<T extends THREE.BufferGeometry>(geo: T, perUnit: number): T {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    if (ay >= ax && ay >= az) uv.setXY(i, x * perUnit + 0.5, z * perUnit + 0.5);
    else if (ax > az) uv.setXY(i, z * perUnit + 0.5, y * perUnit + 0.5);
    else uv.setXY(i, x * perUnit + 0.5, y * perUnit + 0.5);
  }
  return geo;
}

/** Bow made of loops and two tails. `loose` 0 is tied, 1 is undone. */
function makeBow(material: THREE.Material, size: number) {
  const group = new THREE.Group();
  const loops = [0.45, Math.PI - 0.45, Math.PI + 0.55, -0.55].map((a) => ({ a, r: new Ribbon(26, size * 0.3, material) }));
  const tails = [1.25, 1.95].map((a) => ({ a, r: new Ribbon(18, size * 0.27, material) }));
  const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.17, 16, 12), material);
  knot.scale.set(1, 0.8, 1);
  knot.position.y = size * 0.13;
  loops.forEach((l) => group.add(l.r));
  tails.forEach((l) => group.add(l.r));
  group.add(knot);
  const shape = (loose: number) => {
    const L = size * lerp(1.02, 0.16, loose);
    const H = size * lerp(0.36, 0.06, loose);
    for (const { a, r } of loops) {
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      r.bend((s, p, side) => {
        const th = s * Math.PI * 2;
        const out = (1 - Math.cos(th)) / 2;
        const lift = Math.sin(th) * Math.sqrt(out) * H + out * size * lerp(0.42, 0.02, loose) + size * 0.1;
        p.set(dx * L * out, Math.max(0.01, lift), dz * L * out);
        side.set(-dz, 0.12, dx);
      });
    }
    for (const { a, r } of tails) {
      const len = size * lerp(0.95, 1.5, loose);
      r.bend((s, p, side) => {
        const curl = a + Math.sin(s * 5) * 0.16;
        const d = s * len;
        p.set(Math.cos(curl) * d, size * 0.1 * (1 - s) + 0.018 + Math.sin(s * 8) * 0.025 * size, Math.sin(curl) * d);
        side.set(-Math.sin(a), 0, Math.cos(a));
      });
    }
    knot.scale.setScalar(lerp(1, 0.35, loose));
  };
  shape(0);
  return { group, shape };
}

function paperMaterial(base: string, ink: string) {
  const map = texture(wrappingPaper(base, ink));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshPhongMaterial({ map, specular: '#4a3a34', shininess: 24 });
}

const satin = (hex: string) =>
  new THREE.MeshPhongMaterial({ color: hex, specular: '#ffe9bd', shininess: 34, side: THREE.DoubleSide });

/** The smaller presents under the tree. */
export function buildPresents() {
  const group = new THREE.Group();
  const cream = paperMaterial('#e6dcc6', '#9d2430');
  const green = paperMaterial('#1c5a45', '#e2c987');
  const red = paperMaterial('#a31c29', '#efe0c0');
  const gold = satin('#d9a441');
  const crimson = satin('#b3202c');
  const list: [number, number, number, number, number, number, THREE.Material, THREE.Material][] = [
    // x, z, turn, width, height, depth, paper, ribbon
    [-1.75, 2.55, 0.3, 0.95, 0.62, 0.8, green, gold],
    [1.8, 2.45, -0.35, 0.8, 0.88, 0.8, cream, crimson],
    [2.62, 1.75, 0.5, 0.72, 0.42, 0.95, red, gold],
    [-2.65, 1.75, -0.4, 0.66, 0.5, 0.66, cream, crimson],
    [-1.12, 3.1, 0.9, 0.5, 0.36, 0.5, red, gold],
  ];
  for (const [x, z, turn, w, h, d, paper, ribbon] of list) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(wrap(new RoundedBoxGeometry(w, h, d, 2, 0.025), 0.9), paper);
    box.position.y = h / 2;
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.1, h + 0.012, d + 0.012), ribbon);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.012, h + 0.012, 0.1), ribbon);
    a.position.y = b.position.y = h / 2;
    const bow = makeBow(ribbon, Math.min(w, d) * 0.36);
    bow.group.position.y = h;
    g.add(box, a, b, bow.group);
    g.position.set(x, groundHeight(x, z) - 0.04, z);
    g.rotation.y = turn;
    group.add(g);
  }
  return group;
}

const W = 1.36;
const H = 0.98;
const LID = 0.25;
const RIB = 0.2;

export function buildGift() {
  const group = new THREE.Group();
  group.position.copy(GIFT_AT);
  group.position.y = -0.03;
  const turn = new THREE.Group();
  turn.rotation.y = 0.42;
  group.add(turn);

  const paper = paperMaterial('#c4202f', '#f6e3b8');
  const gold = satin('#f0b850');
  const inside = new THREE.MeshBasicMaterial({ color: '#000' });

  const box = new THREE.Group();
  const wall = wrap(new RoundedBoxGeometry(W, H, 0.05, 2, 0.02), 0.56);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(wall, paper);
    const a = (i * Math.PI) / 2;
    m.position.set(Math.sin(a) * (W / 2 - 0.025), H / 2, Math.cos(a) * (W / 2 - 0.025));
    m.rotation.y = a;
    box.add(m);
  }
  const well = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.04, W - 0.1), inside);
  well.position.y = H - 0.14;
  box.add(well);
  // Bright rim seen through the gap as the lid lifts
  const rimMat = new THREE.MeshBasicMaterial({ color: '#000' });
  const rim = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, 0.26, W - 0.06), rimMat);
  rim.position.y = H + 0.02;
  box.add(rim);
  turn.add(box);

  const lid = new THREE.Group();
  const lidMesh = new THREE.Mesh(wrap(new RoundedBoxGeometry(W + 0.12, LID, W + 0.12, 3, 0.035), 0.56), paper);
  lidMesh.position.y = LID / 2;
  lid.add(lidMesh);
  const bow = makeBow(gold, 0.6);
  bow.group.position.y = LID + 0.01;
  bow.group.rotation.y = -0.42;
  lid.add(bow.group);
  turn.add(lid);

  /* Four straps that run up the sides and meet under the bow, then slide off into the snow. */
  const half = W / 2 + 0.075;
  const total = H + LID + half;
  const straps = [0, 1, 2, 3].map((i) => {
    const r = new Ribbon(34, RIB, gold);
    turn.add(r);
    return { r, a: (i * Math.PI) / 2, i };
  });
  const tied = new THREE.Vector3();
  const fallen = new THREE.Vector3();
  const bendStraps = (undone: number, lift: number) => {
    for (const { r, a, i } of straps) {
      const dx = Math.sin(a);
      const dz = Math.cos(a);
      const u = clamp(undone * 1.25 - (i % 3) * 0.1);
      r.bend((s, p, side) => {
        const d = s * total;
        const top = H + LID + 0.014 + lift;
        if (d < H + LID) tied.set(half + 0.012, d + (d > H ? lift : (lift * d) / H), 0);
        else tied.set(half - (d - H - LID), top, 0);
        const wave = Math.sin(s * 9 + i * 2);
        fallen.set(half + 0.04 + d * 0.78, 0.055 + 0.05 * Math.abs(Math.sin(s * 7 + i)), wave * 0.16 * s);
        const e = smooth(0, 1, clamp(u * 1.8 - (1 - s) * 0.8));
        const arc = Math.sin(Math.PI * e) * s;
        const out = lerp(tied.x, fallen.x, e) + arc * 0.45;
        const y = lerp(tied.y, fallen.y, e) + arc * 0.55;
        const z = lerp(0, fallen.z, e);
        p.set(dx * out - dz * -z, y, dz * out - dx * z);
        side.set(dz, 0, -dx);
      });
    }
  };

  /* Light escaping around the lid, then pouring out of the box. */
  const rays = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...shared, uLeak: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv * 2.0 - 1.0; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * 6.4; mv.z -= 0.2; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform float uLeak, uTime;
        float hash(float n){ return fract(sin(n) * 43758.5453); }
        float noise(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(hash(i), hash(i + 1.0), f); }
        void main() {
          float d = length(vUv);
          float a = atan(vUv.y, vUv.x) + 3.14159;
          float seam = smoothstep(0.0, 0.5, a) * smoothstep(6.28318, 5.78, a);
          float beams = mix(0.4, pow(noise(a * 6.0 + uTime * 0.35) * 0.6 + noise(a * 13.0 - uTime * 0.5) * 0.55, 2.0) * 1.7, seam);
          float fall = pow(max(0.0, 1.0 - d), 3.4);
          vec3 c = vec3(1.0, 0.6, 0.22) * fall * (0.25 + beams) + vec3(1.0, 0.88, 0.62) * exp(-d * d * 60.0) * 0.4;
          c *= smoothstep(-0.2, 0.16, vUv.y);
          gl_FragColor = vec4(c * uLeak, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  rays.position.y = H + 0.1;
  rays.frustumCulled = false;
  rays.renderOrder = 4;
  group.add(rays);

  const beamGeo = new THREE.CylinderGeometry(1.55, 0.6, 7, 40, 1, true);
  beamGeo.translate(0, 3.5, 0);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { ...shared, uBeam: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV; uniform float uBeam, uTime;
      void main() {
        float face = pow(abs(dot(vN, vV)), 1.6);
        float streak = 0.7 + 0.3 * sin(vUv.x * 60.0 + uTime * 0.6) * sin(vUv.x * 23.0 - uTime * 0.4);
        float a = pow(1.0 - vUv.y, 1.9) * face * streak * smoothstep(0.0, 0.04, vUv.y);
        gl_FragColor = vec4(vec3(1.0, 0.7, 0.34) * a * uBeam * 0.5, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = H - 0.1;
  beam.renderOrder = 4;
  group.add(beam);

  const lamp = new THREE.PointLight('#ffb35c', 0, 9, 1.6);
  lamp.position.set(0, H + 0.7, 0.2);
  group.add(lamp);

  const state = { hold: 0, open: 0, glow: 0, beam: 0 };
  const glowColor = new THREE.Color('#ffcf82');
  const leak = (rays.material as THREE.ShaderMaterial).uniforms.uLeak;

  return {
    group,
    state,
    update(time: number, calm: boolean) {
      const h = state.hold;
      const o = state.open;
      const bright = Math.max(h * h * 0.62, state.glow);
      shared.uGift.value = bright;

      const shiver = calm ? 0 : h * h * (1 - smooth(0, 0.08, o));
      turn.position.set(Math.sin(time * 47) * 0.014 * shiver, Math.abs(Math.sin(time * 31)) * 0.022 * shiver, Math.cos(time * 53) * 0.012 * shiver);
      turn.rotation.z = Math.sin(time * 41) * 0.013 * shiver;

      const lift = 0.075 * smooth(0.12, 1, h) * (1 - smooth(0, 0.1, o));
      // The lid rises, tips over and comes to rest behind the box
      const fly = smooth(0.04, 1, o);
      const rise = Math.sin(Math.PI * Math.pow(fly, 0.75)) * 2.1;
      lid.position.set(fly * -1.25, H + lift + rise - fly * (H - 0.42), fly * -0.85);
      lid.rotation.set(-0.95 * fly - (calm ? 0 : Math.sin(time * 37) * 0.012 * shiver), -0.5 * fly, 0.62 * fly + rise * 0.18);
      bow.shape(clamp(smooth(0.1, 1, h) * 0.72 + smooth(0, 0.25, o) * 0.28));
      bendStraps(Math.max(smooth(0.55, 1, h) * 0.16, smooth(0, 0.5, o)), lift * (1 - o));

      rimMat.color.copy(glowColor).multiplyScalar(smooth(0.05, 0.5, h) * 1.4);
      rim.visible = o < 0.05;
      inside.color.copy(glowColor).multiplyScalar(bright);
      leak.value = bright * lerp(0.75, 0.55, smooth(0, 1, o));
      rays.visible = bright > 0.004;
      beamMat.uniforms.uBeam.value = state.beam * smooth(0.03, 0.3, o) * (0.93 + 0.07 * Math.sin(time * 1.7));
      beam.visible = o > 0.04;
      lamp.intensity = bright * 9;
    },
  };
}
