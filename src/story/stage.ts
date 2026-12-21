/* Small building blocks for putting words on the screen and waiting for people. */
import { gsap } from 'gsap';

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

export function shuffled<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A comfortable time to read something, for slower readers too. */
export const readingTime = (text: string) => Math.max(4300, 2700 + text.length * 66);
