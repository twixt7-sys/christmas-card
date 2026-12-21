import '@fontsource-variable/alegreya/wght.css';
import '@fontsource-variable/alegreya/wght-italic.css';
import '@fontsource-variable/grenze-gotisch/wght.css';
import './style.css';
import { gsap } from 'gsap';
import type { World } from './scene/types';
import { askName, finale, gift, greeting, letter, messages, opening, star } from './story/chapters';
import { drawCard, drawOpening, remembered } from './story/memory';
import { Sound } from './story/sound';
import { el, wait } from './story/stage';
import { ui } from './words';

const canvas = document.getElementById('world') as HTMLCanvasElement;

function has3D() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** Tries again when the connection drops for a moment, for example between Wi-Fi and mobile data. */
async function patiently<T>(load: () => Promise<T>): Promise<T> {
  for (const pause of [600, 1500, 3000, 5000]) {
    try {
      return await load();
    } catch {
      await wait(pause);
    }
  }
  return load();
}

/** The 3D valley, or a drawn one where 3D isn't available. */
async function buildWorld(): Promise<World> {
  if (has3D() && !new URLSearchParams(location.search).has('flat')) {
    try {
      const { createWorld } = await patiently(() => import('./scene/world'));
      return await createWorld(canvas);
    } catch (err) {
      console.warn('The 3D scene could not start. Showing the drawn one.', err);
    }
  }
  // A canvas that has been used for 3D can't be used for drawing, so start with a new one
  const plain = canvas.cloneNode() as HTMLCanvasElement;
  canvas.replaceWith(plain);
  document.querySelector('.veil')?.remove();
  const { createFlatWorld } = await patiently(() => import('./scene/flat'));
  return createFlatWorld(plain);
}

function soundButton(sound: Sound) {
  const button = el('button', { className: 'sound', type: 'button' });
  button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><g class="waves"><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.2 6.4a8 8 0 0 1 0 11.2"/></g><path class="slash" d="m16 9.5 5 5m0-5-5 5"/></svg>`;
  const paint = () => {
    button.setAttribute('aria-pressed', String(sound.muted));
    button.setAttribute('aria-label', sound.muted ? ui.soundOff : ui.soundOn);
  };
  button.addEventListener('click', () => {
    sound.setMuted(!sound.muted);
    remembered.muted = sound.muted;
    paint();
  });
  paint();
  return button;
}

/** Keeps a phone from dimming while someone is reading and not touching it. */
async function stayLit() {
  try {
    await navigator.wakeLock?.request('screen');
  } catch {
    /* Not allowed right now, for example when the battery is low */
  }
}

async function main() {
  try {
    sessionStorage.removeItem('tries'); // The page has loaded. See the script in index.html
  } catch {
    /* Storage is turned off */
  }
  const started = performance.now();
  // While working on the scenery: /?scenery shows the valley alone
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('scenery')) {
    Object.assign(window, { valley: await buildWorld() });
    return;
  }

  const sound = new Sound(remembered.muted);
  const building = buildWorld();
  // The slanted letters are only needed for the signature. Loading them now means they're ready by then.
  void document.fonts.load('italic 500 32px "Alegreya Variable"').catch(() => {});
  await Promise.race([Promise.all([document.fonts.load('500 32px "Alegreya Variable"'), document.fonts.load('500 32px "Grenze Gotisch Variable"')]), wait(2500)]);

  // While editing: /?from=letter starts there. Also gift, messages, star and finale.
  let from = import.meta.env.DEV ? new URLSearchParams(location.search).get('from') : null;

  if (!from) await opening(drawOpening(), building, started);
  const world = await building;

  document.addEventListener('visibilitychange', () => {
    world.setRunning(!document.hidden);
    sound.setAwake(!document.hidden);
    if (!document.hidden) void stayLit();
  });

  let name = remembered.name || 'Maria';
  if (from) {
    world.reveal(0);
    if (from === 'gift') await world.go('gift', 0.1);
  } else {
    name = await askName(world, sound);
    void stayLit();
    await greeting(world, name);
  }

  let speaker: HTMLButtonElement | null = null;
  for (;;) {
    const card = drawCard();
    const steps: [string, () => Promise<void>][] = [
      ['gift', () => gift(world, sound)],
      ['messages', () => messages(world, name, card.set)],
      ['letter', () => letter(world, name, card.set)],
      ['star', () => star(world, sound, name, card.closing)],
      ['finale', () => finale(world, sound, name, card.set)],
    ];
    for (const [id, run] of steps) {
      if (from && id !== from) continue;
      from = null;
      if (!speaker && id !== 'gift') {
        speaker = soundButton(sound);
        document.body.append(speaker);
        gsap.to(speaker, { opacity: 0.85, duration: 1.5, delay: 2 });
      }
      await run();
    }
  }
}

void main();
