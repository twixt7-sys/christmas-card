import * as THREE from 'three';
import { canvas, clamp, lerp, rng, smooth } from './util';

export { canvas, clamp, lerp, rng, smooth };

export const color = (hex: string) => new THREE.Color(hex);

export const GIFT_AT = new THREE.Vector3(0, 0, 4.3);

/** Shape of the snowfield. Level around the tree, rolling further out. */
export function groundHeight(x: number, z: number) {
  const r = Math.hypot(x, z - 2);
  const roll =
    0.55 * Math.sin(x * 0.16 + 1.3) * Math.cos(z * 0.13) +
    0.24 * Math.sin(x * 0.39 + z * 0.27) +
    0.1 * Math.sin(x * 0.9 - z * 0.7);
  return roll * smooth(4, 13, r);
}

/** Values every material reads, so the whole valley warms up together. */
export const shared = {
  uTime: { value: 0 },
  uWarm: { value: 0 },
  uLit: { value: 0 },
  uStar: { value: 0 },
  uGift: { value: 0 },
  uFogColor: { value: new THREE.Color() },
  uFogDensity: { value: 0.0175 },
  uMoonDir: { value: new THREE.Vector3(0.45, 0.6, 0.55).normalize() },
  /** Turns world sizes into pixels for points. */
  uPointScale: { value: 800 },
};

export const fogGlsl = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  vec3 applyFog(vec3 c, float depth) {
    float d = depth * uFogDensity;
    return mix(c, uFogColor, 1.0 - exp(-d * d));
  }
`;

export function texture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
