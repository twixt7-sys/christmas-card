import { gsap } from 'gsap';
import * as THREE from 'three';
import { buildLanterns, buildShootingStar, buildSleigh, buildSnow, buildSparks, buildTouches } from './air';
import { buildGift, buildPresents } from './gift';
import { buildLandscape, buildSky } from './landscape';
import { clamp, lerp, shared, smooth } from './shared';
import { TREE_TOP, buildTree } from './tree';
import type { Shot, World } from './types';

/**
 * One camera position. The camera sits `d` away from a target, turned `az` degrees around it
 * and raised `el` degrees. `sx` and `sy` move the target away from the middle of the screen,
 * which keeps the scenery clear of the text on any screen shape.
 */
interface Frame {
  tx: number;
  ty: number;
  tz: number;
  az: number;
  el: number;
  d: number;
  fov: number;
  sx: number;
  sy: number;
}
const f = (tx: number, ty: number, tz: number, az: number, el: number, d: number, fov: number, sx: number, sy: number): Frame => ({
  tx, ty, tz, az, el, d, fov, sx, sy,
});

/** Each shot framed for a tall phone and for a wide screen. */
const SHOTS: Record<Shot, [Frame, Frame]> = {
  opening: [f(-23, 5, -46, 0, 2, 58, 46, 0.02, 0.27), f(-23, 5, -46, 0, 2, 56, 42, -0.1, 0.24)],
  name: [f(-23, 5, -46, 0, 2, 50, 46, 0, 0.29), f(-23, 5, -46, 0, 2, 50, 42, -0.1, 0.26)],
  gift: [f(0, 0.72, 4.3, 0, 13, 7.4, 44, 0, 0.12), f(0, 0.72, 4.3, 0, 10, 6.2, 40, 0, 0.14)],
  messages: [f(0, 3.6, 0, 0, 5, 15.5, 48, 0, 0.21), f(0, 3.7, 0, 0, 4, 13, 44, 0.2, 0.05)],
  sky: [f(0, 24, -12, 0, -34, 26, 50, 0, 0.1), f(0, 24, -12, 0, -34, 26, 46, 0, 0.1)],
  star: [f(0, TREE_TOP, 0, 13, 1, 11.5, 48, 0, 0.0), f(0, TREE_TOP, 0, 0, 1, 11, 42, 0, 0.02)],
  finale: [f(0, 3.3, 0, 4, 5, 21, 48, -0.02, 0.24), f(0, 3.2, 0, 3, 5, 20.5, 42, 0, 0.26)],
  wish: [f(0, 10, -6, 8, -14, 27, 52, 0, 0.26), f(0, 9, -6, 3, -12, 25, 46, 0, 0.24)],
};

/** Where the moon stands, in degrees from the middle and above the horizon: tall screens, wide screens. */
const MOON: [number, number, number][] = [
  [1.4, 12, 14],
  [15, 13, 19],
];

const mixFrame = (a: Frame, b: Frame, t: number): Frame => {
  const out = { ...a };
  for (const k of Object.keys(a) as (keyof Frame)[]) out[k] = lerp(a[k], b[k], t);
  return out;
};

function quality() {
  const touch = matchMedia('(pointer: coarse)').matches;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 6;
  const cores = navigator.hardwareConcurrency ?? 6;
  if (memory <= 3 || cores <= 4) return 0;
  return touch ? 1 : 2;
}

/** While developing, shows how long each part takes to build. */
function timed<T>(name: string, make: () => T): T {
  const start = performance.now();
  const out = make();
  if (import.meta.env.DEV) performance.measure(name, { start, end: performance.now() });
  return out;
}

/** Lets the opening words keep moving while the valley is being built. */
const breathe = () => new Promise<void>((ok) => setTimeout(ok, 0));

export async function createWorld(canvas: HTMLCanvasElement): Promise<World> {
  const level = quality();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  let ratio = Math.min(devicePixelRatio || 1, [1.25, 1.75, 2][level]);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
  scene.fog = new THREE.FogExp2('#000', shared.uFogDensity.value);

  const sky = timed('sky', () => buildSky(level));
  await breathe();
  const land = timed('land', () => buildLandscape(level));
  await breathe();
  const tree = timed('tree', () => buildTree(level));
  await breathe();
  const gift = timed('gift', buildGift);
  await breathe();
  const snow = buildSnow(level);
  const sparks = buildSparks(level);
  const sleigh = timed('sleigh', buildSleigh);
  const wishStar = buildShootingStar();
  const lights = buildLanterns(level);
  const touches = buildTouches();
  sky.group.add(...touches.parts);
  scene.add(lights.points, sky.group, land.group, tree.group, gift.group, buildPresents(), snow.points, sparks.points, sleigh.mesh, sleigh.trail, wishStar.mesh);

  const hemi = new THREE.HemisphereLight('#6f93cf', '#1b2c4c', 0.9);
  const moonlight = new THREE.DirectionalLight('#a9c6ff', 1.5);
  moonlight.position.copy(shared.uMoonDir.value).multiplyScalar(20);
  const treeLight = new THREE.PointLight('#ffa552', 0, 16, 1.5);
  treeLight.position.set(0, 2.6, 3.1);
  // A little lantern light on the front of the gift, so it is the first thing you notice
  const front = new THREE.PointLight('#ffd2a0', 7, 7, 1.4);
  front.position.set(1.1, 2.3, 7.4);
  scene.add(hemi, moonlight, treeLight, front);

  /* ---- State that animations move ---- */
  const mood = { lit: 0, warm: 0, moon: 0, star: 0, fall: 1 };
  let shot: Shot = 'opening';
  let orbit = 0;
  let letter = 0;
  let letterNow = 0;
  let inLetter = false;
  let w = 1;
  let h = 1;
  let wide = 0;

  const framed = (s: Shot): Frame => {
    const [tall, broad] = SHOTS[s];
    const fr = mixFrame(tall, broad, wide);
    if (s === 'messages') {
      fr.az += lerp(-24, 22, orbit);
      fr.d *= lerp(1.04, 0.92, Math.sin(orbit * Math.PI));
      fr.el += lerp(0, 5, orbit);
    }
    return fr;
  };
  const cam: Frame = { ...SHOTS.opening[0] };

  const resize = () => {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    wide = smooth(0.7, 1.35, w / h);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const [a, b] = MOON;
    lights.uniforms.uSpread.value = lerp(15, 40, wide);
    sky.placeMoon(lerp(a[0], b[0], wide), lerp(a[1], b[1], wide), lerp(a[2], b[2], wide));
    if (!gsap.isTweening(cam) && !inLetter) Object.assign(cam, framed(shot));
  };

  /* ---- Drawing ---- */
  const target = new THREE.Vector3();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / innerHeight) * 2 - 1;
    });
  }
  const fogColor = shared.uFogColor.value;
  let time = 0;
  let last = 0;
  let running = true;
  const pace: number[] = [];
  let drops = 0;

  const draw = (now: number) => {
    const raw = last ? now - last : 16;
    last = now;
    const dt = Math.min(raw, 60) / 1000;
    time += dt;

    if (inLetter) {
      letterNow = lerp(letterNow, letter, 1 - Math.exp(-dt * 4));
      const t = smooth(0.62, 1, letterNow);
      Object.assign(cam, mixFrame(framed('sky'), framed('star'), t));
      cam.ty -= letterNow * 1.5 * (1 - t);
    }

    shared.uTime.value = time;
    shared.uLit.value = mood.lit;
    shared.uWarm.value = mood.warm;
    shared.uStar.value = mood.star;
    sky.horizon(mood.warm, fogColor);
    (scene.fog as THREE.FogExp2).color.copy(fogColor);
    sky.setMoon(mood.moon);
    hemi.intensity = lerp(0.75, 1.0, mood.warm);
    treeLight.intensity = mood.lit * 20 + mood.star * 10;

    pointer.x = lerp(pointer.x, pointer.tx, 0.03);
    pointer.y = lerp(pointer.y, pointer.ty, 0.03);
    const az = THREE.MathUtils.degToRad(cam.az + Math.sin(time * 0.17) * 0.5 + pointer.x * 1.4);
    const el = THREE.MathUtils.degToRad(cam.el + Math.sin(time * 0.13 + 1) * 0.3 + pointer.y * 0.7);
    target.set(cam.tx, cam.ty, cam.tz);
    camera.position.set(
      cam.tx + cam.d * Math.sin(az) * Math.cos(el),
      cam.ty + cam.d * Math.sin(el),
      cam.tz + cam.d * Math.cos(az) * Math.cos(el),
    );
    camera.lookAt(target);
    if (camera.fov !== cam.fov) camera.fov = cam.fov;
    camera.setViewOffset(w, h, -cam.sx * w, -cam.sy * h, w, h);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    shared.uPointScale.value = (h * ratio) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));

    sky.group.position.copy(camera.position);
    camera.getWorldDirection(target);
    snow.uniforms.uCentre.value.copy(camera.position).addScaledVector(target, 10);
    snow.uniforms.uFall.value += dt * mood.fall * 0.95;

    if (lights.points.visible) lights.uniforms.uAge.value += dt;
    gift.update(time);
    tree.update(time);
    land.update();
    sleigh.update(time, camera);
    wishStar.update(camera);
    renderer.render(scene, camera);

    // Lower the resolution if this device can't keep up. Typical frames decide, so a short hiccup doesn't count.
    if (raw < 250) pace.push(raw);
    if (pace.length >= 80) {
      const typical = pace.sort((a, b) => a - b)[40];
      pace.length = 0;
      if (typical > 23 && drops < 4) {
        drops++;
        ratio = Math.max(Math.min(1, devicePixelRatio || 1), ratio * 0.84);
        snow.uniforms.uAmount.value = 1 - drops * 0.14;
        resize();
      }
    }
  };

  const veil = document.createElement('div');
  veil.className = 'veil';
  canvas.after(veil);

  resize();
  addEventListener('resize', resize);

  const done = (t: gsap.core.Animation) => new Promise<void>((ok) => t.eventCallback('onComplete', () => ok()));

  const go = (next: Shot, seconds: number) => {
    shot = next;
    tree.showOnlyFront(false);
    inLetter = next === 'sky';
    if (inLetter) letter = letterNow = 0;
    gsap.killTweensOf(cam);
    if (inLetter) {
      inLetter = false;
      return done(gsap.to(cam, { ...framed(next), duration: seconds, ease: 'sine.inOut' })).then(() => {
        inLetter = shot === 'sky';
      });
    }
    return done(gsap.to(cam, { ...framed(next), duration: seconds, ease: 'sine.inOut' })).then(() => {
      if (shot === 'gift') tree.showOnlyFront(true);
    });
  };

  const world: World = {
    flat: false,
    reveal: (seconds) => void gsap.to(veil, { opacity: 0, duration: seconds, ease: 'sine.inOut' }),
    go,
    orbit(progress, seconds) {
      orbit = progress;
      if (shot !== 'messages') return;
      gsap.to(cam, { ...framed('messages'), duration: seconds, ease: 'sine.inOut', overwrite: true });
    },
    setHold(progress) {
      gift.state.hold = progress;
      // The snow slows, stops and begins to rise while the gift is held
      mood.fall = lerp(1, -1.5, smooth(0.05, 0.85, progress));
    },
    async openGift() {
      gsap.to(gift.state, { open: 1, duration: 2.9, ease: 'power2.out' });
      gsap.fromTo(gift.state, { glow: 0.55 }, { glow: 0.72, duration: 0.5, ease: 'power2.out' });
      gsap.to(gift.state, { glow: 0.36, duration: 5, delay: 0.7, ease: 'sine.inOut' });
      gsap.fromTo(gift.state, { beam: 0 }, { beam: 0.24, duration: 0.9, ease: 'power2.out' });
      gsap.to(gift.state, { beam: 0.1, duration: 6, delay: 1.6, ease: 'sine.inOut' });
      gsap.to(mood, { fall: 1, duration: 4, delay: 0.8, ease: 'sine.inOut' });
      sparks.points.visible = true;
      gsap.fromTo(sparks.uniforms.uBurst, { value: 0 }, {
        value: 1,
        duration: 8.5,
        ease: 'none',
        onComplete: () => void (sparks.points.visible = false),
      });
      await new Promise((ok) => setTimeout(ok, 1300));
    },
    resetGift() {
      gsap.killTweensOf([gift.state, sparks.uniforms.uBurst]);
      sparks.points.visible = false;
      Object.assign(gift.state, { hold: 0, open: 0, glow: 0, beam: 0 });
      orbit = 0;
      mood.fall = 1;
      sleigh.stop();
    },
    setLights(v, seconds) {
      gsap.to(mood, {
        lit: v,
        warm: v * 0.72,
        moon: smooth(0.1, 0.55, v),
        duration: seconds,
        ease: 'sine.inOut',
        overwrite: 'auto',
      });
    },
    setLetter(progress) {
      letter = clamp(progress);
    },
    lightStar() {
      gsap.to(mood, { star: 1, duration: 3.2, ease: 'power2.out' });
      return done(gsap.to(mood, { warm: 1, moon: 1, lit: 1, duration: 3.6, ease: 'sine.inOut' }));
    },
    darkenStar: () => void gsap.to(mood, { star: 0, duration: 1.5 }),
    flySleigh() {
      const [a, b] = MOON;
      const spread = lerp(23, 42, wide);
      sleigh.fly(time, lerp(a[0], b[0], wide) - lerp(1.5, 6, wide), lerp(a[1], b[1], wide), spread, lerp(11.5, 15, wide));
    },
    async shootingStar() {
      Object.assign(wishStar.flight, { t: 0, from: [lerp(-15, -30, wide), lerp(40, 33, wide)], to: [lerp(12, 22, wide), lerp(25, 19, wide)] });
      await done(gsap.to(wishStar.flight, { t: 1, duration: 1.9, ease: 'sine.in' }));
      wishStar.flight.t = 0;
    },
    lanterns(on) {
      const { uShow, uAge } = lights.uniforms;
      if (on && !lights.points.visible) {
        uAge.value = 0;
        lights.points.visible = true;
      }
      gsap.to(uShow, { value: on ? 1 : 0, duration: 2.5, overwrite: true, onComplete: () => void (lights.points.visible = on) });
      if (!on) touches.clear();
    },
    touchSky(x, y) {
      target.set(x * 2 - 1, 1 - y * 2, 0.5).unproject(camera).sub(camera.position).normalize();
      touches.add(target, time);
    },
    setRunning(on) {
      if (on === running) return;
      running = on;
      last = 0;
      renderer.setAnimationLoop(on ? draw : null);
    },
  };

  // Compile everything now so nothing stutters when it first appears
  sleigh.mesh.visible = sleigh.trail.visible = sparks.points.visible = lights.points.visible = true;
  const start = performance.now();
  await renderer.compileAsync(scene, camera);
  if (import.meta.env.DEV) performance.measure('compile', { start, end: performance.now() });
  sleigh.stop();
  sparks.points.visible = lights.points.visible = false;
  renderer.setAnimationLoop(draw);
  return world;
}
