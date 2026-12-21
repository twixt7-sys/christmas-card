/* Everything that floats or flies: snow, sparks, the sleigh and the shooting star. */
import * as THREE from 'three';
import { SLEIGH_FRAMES, sleigh as sleighArt } from './art';
import { GIFT_AT, clamp, lerp, rng, shared, smooth, texture } from './shared';
import { TREE_TOP } from './tree';

export function buildSnow(quality: number) {
  const n = [1100, 2000, 3000][quality];
  const r = rng(1);
  const p = new Float32Array(n * 3);
  const s = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p.set([r(), r(), r()], i * 3);
    s.set([Math.pow(r(), 2.4), r(), r()], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(s, 3));
  const uniforms = { ...shared, uFall: { value: 0 }, uCentre: { value: new THREE.Vector3() }, uAmount: { value: 1 } };
  const points = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aSeed; uniform float uTime, uFall, uPointScale, uLit, uGift, uAmount; uniform vec3 uCentre;
        varying float vA; varying float vSoft; varying vec3 vC;
        void main() {
          vec3 box = vec3(26.0, 17.0, 26.0);
          vec3 q = position * box;
          float speed = 0.65 + aSeed.y * 0.7;
          q.y -= uFall * speed;
          q.x += uTime * 0.22 + sin(uTime * (0.35 + aSeed.y * 0.4) + aSeed.z * 40.0) * (0.35 + aSeed.z * 0.4);
          q.z += cos(uTime * 0.3 + aSeed.y * 50.0) * 0.35;
          vec3 w = mod(q - uCentre + box * 0.5, box) - box * 0.5;
          vec3 edge = smoothstep(vec3(0.5), vec3(0.4), abs(w) / box);
          w += uCentre;
          vec4 mv = viewMatrix * vec4(w, 1.0);
          float dist = -mv.z;
          float size = mix(0.035, 0.12, aSeed.x);
          float px = size * uPointScale / max(dist, 0.1);
          gl_PointSize = clamp(px, 1.4, 64.0);
          vSoft = smoothstep(10.0, 40.0, px);
          vA = edge.x * edge.y * edge.z * smoothstep(0.5, 2.2, dist) * mix(0.85, 0.2, vSoft) * min(1.0, px / 1.4) * step(aSeed.z, uAmount);
          float warm = uLit * exp(-dot(w.xz, w.xz) / 34.0) * smoothstep(9.0, 5.0, w.y);
          vec3 gd = w - vec3(${GIFT_AT.x.toFixed(1)}, 1.0, ${GIFT_AT.z.toFixed(1)});
          warm = min(1.0, warm + uGift * exp(-dot(gd, gd) / 5.0));
          vC = mix(vec3(0.62, 0.76, 1.0), vec3(1.0, 0.74, 0.42) * 1.5, warm);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; varying float vSoft; varying vec3 vC;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = smoothstep(1.0, mix(0.15, 0.55, vSoft), d) * vA;
          if (a < 0.004) discard;
          gl_FragColor = vec4(vC, a);
          #include <colorspace_fragment>
        }`,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 6;
  return { points, uniforms };
}

/** Golden sparks that leave the box, circle the tree and climb to the star. */
export function buildSparks(quality: number) {
  const n = quality > 0 ? 1300 : 700;
  const r = rng(6);
  const a = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) a[i] = r();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(a, 4));
  const uniforms = { ...shared, uBurst: { value: 0 } };
  const points = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: /* glsl */ `
        attribute vec4 aSeed; uniform float uBurst, uTime, uPointScale; varying float vA;
        const vec3 gift = vec3(${GIFT_AT.x.toFixed(2)}, 0.95, ${GIFT_AT.z.toFixed(2)});
        void main() {
          vec3 p; float fade;
          if (aSeed.w > 0.68) {
            // A fountain that falls back into the snow
            float t = clamp(uBurst * 3.4 - aSeed.x * 1.1, 0.0, 1.0) * 2.1;
            float an = aSeed.y * 6.2832;
            float sp = 0.35 + aSeed.z * 1.35;
            p = gift + vec3(cos(an) * sp * t, (4.6 + aSeed.x * 2.4) * t - 3.0 * t * t, sin(an) * sp * t);
            fade = smoothstep(0.0, 0.08, t) * smoothstep(2.1, 1.0, t) * step(0.0, p.y);
          } else {
            float t = clamp(uBurst * 1.75 - aSeed.x * 0.75, 0.0, 1.0);
            float k = smoothstep(0.0, 1.0, clamp((t - 0.14) / 0.86, 0.0, 1.0)) * 0.6 + clamp((t - 0.14) / 0.86, 0.0, 1.0) * 0.4;
            float y = mix(0.9, ${(TREE_TOP + 0.5).toFixed(2)}, pow(k, 0.92));
            float f = clamp((y - 0.75) / ${(TREE_TOP - 0.75).toFixed(2)}, 0.0, 1.0);
            float rad = 2.75 * pow(1.0 - f, 0.88) + 0.28 + 0.42 * aSeed.z * (1.0 - f * 0.6);
            float dir = aSeed.y > 0.5 ? 1.0 : -1.0;
            float an = 1.5708 + dir * k * 17.0 + (aSeed.z - 0.5) * 0.5;
            vec3 helix = vec3(cos(an) * rad, y + (aSeed.w - 0.34) * 0.5, sin(an) * rad);
            float up = clamp(t / 0.14, 0.0, 1.0);
            float an0 = aSeed.y * 6.2832 + up * 5.0;
            vec3 rise = gift + vec3(cos(an0) * 0.42 * up, up * 1.7, sin(an0) * 0.42 * up);
            p = mix(rise, helix, smoothstep(0.0, 0.16, k));
            fade = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.86, t);
          }
          float tw = 0.55 + 0.45 * sin(uTime * (7.0 + aSeed.z * 9.0) + aSeed.x * 80.0);
          vA = fade * tw;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = min(mix(0.07, 0.26, aSeed.z * aSeed.z) * uPointScale / -mv.z, 46.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float halo = pow(max(0.0, 1.0 - d), 2.4);
          vec3 c = vec3(1.0, 0.52, 0.14) * halo * 0.32 + vec3(1.0, 0.8, 0.46) * smoothstep(0.3, 0.1, d) * 0.85;
          gl_FragColor = vec4(c * vA * 0.5, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 5;
  points.visible = false;
  return { points, uniforms };
}

const dirAt = (right: number, above: number, out: THREE.Vector3) => {
  const a = THREE.MathUtils.degToRad(right);
  const e = THREE.MathUtils.degToRad(above);
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
};

/** Santa crossing the sky in front of the moon. */
export function buildSleigh() {
  const map = texture(sleighArt());
  map.repeat.set(1, 1 / SLEIGH_FRAMES);
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 240 / 1024), mat);
  mesh.visible = false;
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;

  const n = 170;
  const r = rng(12);
  const seeds = new Float32Array(n * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = r();
  const pos = new Float32Array(n * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const uA = { value: 0 };
  const trail = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...shared, uA },
      vertexShader: `attribute vec4 aSeed; uniform float uTime, uPointScale, uA; varying float vA; void main(){ vA = uA * pow(1.0 - aSeed.x, 1.4) * (0.4 + 0.6 * abs(sin(uTime * 3.0 + aSeed.w * 40.0))); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = mix(0.16, 0.6, aSeed.z * aSeed.z * aSeed.z) * uPointScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.66, 0.28) * (pow(max(0.0, 1.0 - d), 3.0) + 0.6 * smoothstep(0.35, 0.05, d)) * vA, 1.0);
        #include <colorspace_fragment>
      }`,
    }),
  );
  trail.frustumCulled = false;
  trail.visible = false;
  trail.renderOrder = 1;

  const flight = { on: false, start: 0, seconds: 13, right: 0, above: 0, spread: 24, size: 13 };
  const d = new THREE.Vector3();
  const place = (t: number, out: THREE.Vector3, cam: THREE.Vector3) => {
    const across = lerp(-flight.spread, flight.spread, t);
    const above = flight.above + 1.2 + 4.2 * (t - 0.5) - 3.4 * (t - 0.5) * (t - 0.5) * 4 * 0.5;
    return dirAt(flight.right + across, above, out).multiplyScalar(62).add(cam);
  };
  return {
    mesh,
    trail,
    fly(time: number, moonRight: number, moonAbove: number, spread: number, size: number) {
      Object.assign(flight, { on: true, start: time, right: moonRight, above: moonAbove, spread, size });
      mesh.visible = trail.visible = true;
    },
    stop() {
      flight.on = mesh.visible = trail.visible = false;
    },
    update(time: number, cam: THREE.Camera) {
      if (!flight.on) return;
      const t = (time - flight.start) / flight.seconds;
      if (t >= 1.25) return this.stop();
      place(t, mesh.position, cam.position);
      mesh.quaternion.copy(cam.quaternion);
      place(t + 0.01, d, cam.position).sub(mesh.position).applyQuaternion(cam.quaternion.clone().invert());
      mesh.rotateZ(Math.atan2(d.y, d.x));
      mesh.scale.setScalar(flight.size);
      mat.opacity = smooth(0, 0.08, t) * smooth(1.02, 0.94, t);
      map.offset.y = 1 - (1 + (Math.floor(time * 11) % SLEIGH_FRAMES)) / SLEIGH_FRAMES;
      uA.value = smooth(0, 0.08, t) * smooth(1.25, 1, t);
      for (let i = 0; i < n; i++) {
        const back = seeds[i * 4] * 0.3 + 0.045 * (flight.size / 13);
        place(clamp(t - back, -0.2, 1.05), d, cam.position);
        const spreadOut = seeds[i * 4];
        pos[i * 3] = d.x;
        pos[i * 3 + 1] = d.y - 0.5 - spreadOut * 2.4 * seeds[i * 4 + 1] + (seeds[i * 4 + 1] - 0.5) * (0.7 + spreadOut * 2);
        pos[i * 3 + 2] = d.z;
      }
      g.attributes.position.needsUpdate = true;
    },
  };
}

export function buildShootingStar() {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(12);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 0, 1, 1], 2));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  const uA = { value: 0 };
  const mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uA },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uA; void main(){
        float y = abs(vUv.y - 0.5) * 2.0; float x = vUv.x;
        x /= 0.86; float line = exp(-y * y * mix(200.0, 60.0, x)) * pow(min(x, 1.0), 2.6) * smoothstep(1.02, 0.98, x);
        float head = exp(-(pow((1.0 - x) * 15.0, 2.0) + y * y * 14.0) * 1.6);
        gl_FragColor = vec4((vec3(0.75, 0.86, 1.0) * line + vec3(1.0, 0.97, 0.9) * head * 1.4) * uA, 1.0);
        #include <colorspace_fragment>
      }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 7;
  const flight = { t: 0, from: [-20, 40], to: [14, 26] };
  const head = new THREE.Vector3();
  const tail = new THREE.Vector3();
  const side = new THREE.Vector3();
  return {
    mesh,
    flight,
    update(cam: THREE.Camera) {
      mesh.visible = flight.t > 0 && flight.t < 1;
      if (!mesh.visible) return;
      const at = (t: number, out: THREE.Vector3) =>
        dirAt(lerp(flight.from[0], flight.to[0], t), lerp(flight.from[1], flight.to[1], t) - 2 * t * t, out).multiplyScalar(140).add(cam.position);
      const t = flight.t;
      at(t, head);
      at(Math.max(-0.05, t - 0.34 * smooth(0, 0.35, t) - 0.02), tail);
      head.add(d2.copy(head).sub(tail).multiplyScalar(0.163));
      side.copy(head).sub(tail).cross(d2.copy(head).sub(cam.position)).normalize().multiplyScalar(2.4);
      pos.set([tail.x - side.x, tail.y - side.y, tail.z - side.z, tail.x + side.x, tail.y + side.y, tail.z + side.z], 0);
      pos.set([head.x - side.x, head.y - side.y, head.z - side.z, head.x + side.x, head.y + side.y, head.z + side.z], 6);
      g.attributes.position.needsUpdate = true;
      uA.value = smooth(0, 0.12, t) * smooth(1, 0.6, t);
    },
  };
}
const d2 = new THREE.Vector3();

/** Paper lanterns let go in the village. Each one drifts up at its own pace until it's lost among the stars. */
export function buildLanterns(quality: number) {
  const n = [18, 30, 44][quality];
  const r = rng(24);
  const seeds = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) seeds.set([(i + r() * 0.8) / n, r(), r(), r()], i * 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const uniforms = { ...shared, uAge: { value: 0 }, uShow: { value: 0 }, uSpread: { value: 30 } };
  const points = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: /* glsl */ `
        attribute vec4 aSeed; uniform float uAge, uTime, uPointScale, uShow, uSpread; varying float vA; varying float vFlame;
        void main() {
          float age = uAge - aSeed.x * 30.0;
          float t = max(age, 0.0) / (46.0 + aSeed.y * 24.0);
          t = fract(t);
          float z = mix(-22.0, -58.0, aSeed.z);
          float x = (fract(aSeed.w * 7.13 + floor(max(age, 0.0) / 60.0) * 0.37) - 0.5) * 2.0 * uSpread * mix(0.62, 1.1, aSeed.z);
          float y = 0.6 + 34.0 * (t * 0.72 + t * t * 0.28);
          x += sin(uTime * 0.17 + aSeed.w * 40.0) * 0.9 + t * 5.0;
          vec4 mv = viewMatrix * vec4(x, y, z, 1.0);
          vA = uShow * step(0.0, age) * smoothstep(0.0, 0.035, t) * smoothstep(1.0, 0.72, t);
          vFlame = 0.86 + 0.14 * sin(uTime * (2.3 + aSeed.y * 2.0) + aSeed.w * 60.0);
          gl_PointSize = clamp(mix(3.3, 4.4, aSeed.y) * uPointScale / -mv.z, 6.0, 190.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; varying float vFlame;
        void main() {
          vec2 p = (gl_PointCoord - 0.5) * vec2(2.0, -2.0) * 1.6;
          float wide = mix(0.17, 0.27, smoothstep(-0.34, 0.2, p.y)) * sqrt(max(0.0, 1.0 - pow(max(0.0, (p.y - 0.14) / 0.24), 2.0)));
          float body = smoothstep(0.035, -0.02, abs(p.x) - wide) * smoothstep(-0.36, -0.33, p.y) * step(p.y, 0.38);
          float flame = exp(-(p.x * p.x * 26.0 + (p.y + 0.27) * (p.y + 0.27) * 9.0));
          float round = 1.0 - 0.45 * pow(abs(p.x) / max(wide, 0.01), 2.0);
          vec3 paper = mix(vec3(0.86, 0.24, 0.05), vec3(1.0, 0.72, 0.3), clamp(flame * 1.25, 0.0, 1.0)) * round;
          float halo = exp(-dot(p, p) * 5.2) * 0.2 * smoothstep(1.5, 0.7, length(p));
          vec3 c = paper * body * (0.62 + flame * 0.7) + vec3(1.0, 0.45, 0.14) * halo;
          gl_FragColor = vec4(c * vA * vFlame, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 1;
  points.visible = false;
  return { points, uniforms };
}

/** Stars that people put in the sky themselves, each with a flash as it appears. */
export function buildTouches() {
  const n = 60;
  const make = (stays: boolean) => {
    const g = new THREE.BufferGeometry();
    const position = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    const born = new THREE.BufferAttribute(new Float32Array(n).fill(-1e4), 1);
    g.setAttribute('position', position);
    g.setAttribute('aBorn', born);
    const points = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: stays,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: shared.uTime, uPointScale: shared.uPointScale },
        vertexShader: /* glsl */ `
          attribute float aBorn; uniform float uTime, uPointScale; varying float vA; varying float vSpin;
          void main() {
            float age = uTime - aBorn;
            float flash = smoothstep(0.0, 0.09, age) * exp(-max(age, 0.0) * ${stays ? '1.6' : '2.6'});
            float alive = step(0.0, aBorn + 5e3) * step(0.0, age);
            float on = ${stays ? 'smoothstep(0.0, 0.7, age) * (0.72 + 0.28 * sin(uTime * 1.7 + aBorn * 9.0))' : '0.0'};
            vA = alive * (on + flash * 1.1);
            vSpin = aBorn * 3.7;
            gl_PointSize = uPointScale * (${stays ? '0.03' : '0.0'} + 0.085 * flash) * alive;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          varying float vA; varying float vSpin;
          void main() {
            vec2 p = (gl_PointCoord - 0.5) * 2.0;
            float d = length(p);
            float rays = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 3.6) + exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 3.6);
            float c = exp(-d * d * 60.0) * 1.3 + exp(-d * 6.5) * 0.4 + rays * 0.75;
            gl_FragColor = vec4(mix(vec3(1.0, 0.74, 0.4), vec3(1.0, 0.97, 0.9), exp(-d * 5.0)) * c * smoothstep(1.0, 0.55, d) * vA, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    );
    points.frustumCulled = false;
    points.renderOrder = stays ? -5 : 8;
    return { points, position, born };
  };
  const stars = make(true);
  const flashes = make(false);
  const next = { star: 0, flash: 0 };
  return {
    /** Both belong to the sky, which travels with the camera. */
    parts: [stars.points, flashes.points],
    add(dir: THREE.Vector3, time: number) {
      const put = (to: typeof stars, i: number) => {
        to.position.setXYZ(i, dir.x * 150, dir.y * 150, dir.z * 150);
        to.born.setX(i, time);
        to.position.needsUpdate = to.born.needsUpdate = true;
      };
      put(flashes, next.flash++ % n);
      if (dir.y > 0.02) put(stars, next.star++ % n);
    },
    clear() {
      stars.born.array.fill(-1e4);
      stars.born.needsUpdate = true;
    },
  };
}
