/* Small building blocks for putting words on the screen and waiting for people. */
import { gsap } from 'gsap';

/**
 * A gentler version without camera movement, for friends who get dizzy from motion: add ?calm to the link.
 * It isn't switched on by a phone's own setting, because many people have that on without knowing it.
 */
export const calm = new URLSearchParams(location.search).has('calm');

const story = document.getElementById('story')!;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { attrs?: Record<string, string> } = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  const { attrs, ...rest } = props;
  Object.assign(node, rest);
  for (const [k, v] of Object.entries(attrs ?? {})) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

/** A full-screen layer for one part of the story. */
export function scene(kind: string, ...children: (Node | string)[]) {
  const node = el('section', { className: `scene ${kind}` }, ...children);
  story.append(node);
  return node;
}

const finished = (t: gsap.core.Tween) => new Promise<void>((ok) => t.eventCallback('onComplete', () => ok()));

/** Words appear as if a light passes over them. */
export function light(node: HTMLElement, seconds = 1.8, delay = 0) {
  if (calm) return finished(gsap.fromTo(node, { opacity: 0 }, { opacity: 1, duration: 0.7, delay }));
  node.classList.add('lit');
  node.classList.remove('whole');
  node.style.setProperty('--p', '0');
  return finished(
    gsap.to(node, {
      '--p': 1,
      duration: seconds,
      delay,
      ease: 'sine.inOut',
    }),
  ).then(() => node.classList.add('whole')); // Done, so phones can stop masking it
}

export const appear = (node: Element, seconds = 1, delay = 0) =>
  finished(gsap.fromTo(node, { autoAlpha: 0 }, { autoAlpha: 1, duration: seconds, delay, ease: 'sine.inOut' }));

export const fade = (node: Element, seconds = 0.9) =>
  finished(gsap.to(node, { autoAlpha: 0, duration: seconds, ease: 'sine.inOut', overwrite: true }));

export async function leave(node: Element, seconds = 0.9) {
  await fade(node, seconds);
  node.remove();
}

export const wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

/** Waits, but goes on early if the person taps or presses a key. */
export function waitOrTap(ms: number) {
  return new Promise<void>((ok) => {
    const end = () => {
      clearTimeout(timer);
      removeEventListener('pointerup', end);
      removeEventListener('keydown', key);
      ok();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') end();
    };
    const timer = setTimeout(end, ms);
    addEventListener('pointerup', end);
    addEventListener('keydown', key);
  });
}

/** A comfortable time to read something, for slower readers too. */
export const readingTime = (text: string) => Math.max(4300, 2700 + text.length * 66);
