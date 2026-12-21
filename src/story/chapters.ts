/* Each part of the card, in the order it happens. */
import { gsap } from 'gsap';
import type { World } from '../scene/types';
import { replies, secretNotes, signedBy, signOff, typingSpeed, ui, type MessageSet } from '../words';
import { photoCount, shuffled } from './media';
import { remembered } from './memory';
import type { Sound } from './sound';
import { appear, calm, el, fade, leave, light, readingTime, scene, wait, waitOrTap } from './stage';
import { typeOut } from './typing';

const NAME_LIMIT = 40;
const withName = (text: string, name: string) => text.replaceAll('{name}', name);

const BLACK = 3000; // milliseconds of nothing at all before the first line

/* 1. Silent and black. One line. Then a single window, far away. */
export async function opening(line: string, world: Promise<World>, started: number) {
  await wait(Math.max(0, BLACK - (performance.now() - started)));
  const p = el('p', {}, line);
  const s = scene('opening', p);
  await light(p, 3.2);
  const [w] = await Promise.all([world, waitOrTap(1500)]);
  w.reveal(calm ? 0.8 : 4.5);
  await waitOrTap(Math.max(4200, readingTime(line)));
  await leave(s, 1.4);
}

/* 2. Their name. */
export function askName(world: World, sound: Sound): Promise<string> {
  const input = el('input', {
    id: 'their-name',
    type: 'text',
    maxLength: NAME_LIMIT,
    autocomplete: 'given-name',
    value: remembered.name,
    enterKeyHint: 'go',
    spellcheck: false,
    attrs: { 'aria-describedby': 'name-problem', autocapitalize: 'words' },
  });
  const label = el('label', { htmlFor: 'their-name' }, ui.askName);
  const problem = el('p', { className: 'problem', id: 'name-problem', attrs: { role: 'alert' } });
  const button = el('button', { className: 'tag', type: 'submit' }, ui.nameButton);
  const form = el('form', { noValidate: true, autocomplete: 'on' }, label, input, problem, button);
  const s = scene('name', form);

  void world.go('name', calm ? 0 : 9);
  void light(label, 1.6);
  void appear(input, 1, 0.9);
  void appear(button, 1, 1.3);
  // On a computer the field is ready to type in. On a phone, opening the keyboard unasked would hide the view.
  if (matchMedia('(hover: hover)').matches) setTimeout(() => input.focus({ preventScroll: true }), 1000);
  input.addEventListener('input', () => (problem.textContent = ''));

  return new Promise((ok) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = input.value.replace(/\s+/g, ' ').trim();
      if (!name) {
        problem.textContent = ui.nameMissing;
        input.focus();
        return;
      }
      sound.unlock();
      button.disabled = true;
      remembered.name = name;
      input.blur();
      await leave(s, 0.9);
      window.scrollTo(0, 0);
      ok(name);
    });
  });
}

const carol = (text: string, name = '') => el('h1', { className: name.length > 14 ? 'carol long' : 'carol' }, text);

/* 3. The greeting, while the view travels to the gift. */
export async function greeting(world: World, name: string) {
  const h = carol(withName(ui.greeting, name), name);
  const sub = el('p', { className: 'sub' }, ui.greetingSub);
  const s = scene('greeting', h, sub);
  const arrive = world.go('gift', 8.5);
  sub.style.opacity = '0';
  await light(h, 2.2, 0.4);
  await wait(900);
  sub.style.opacity = '';
  await light(sub, 1.4);
  await arrive;
  await wait(700);
  await leave(s, 0.9);
}

/* 4. Hold the gift for three seconds. */
export async function gift(world: World, sound: Sound) {
  const how = el('p', { className: 'how', id: 'how' }, ui.hold);
  const button = el('button', { className: 'hold', type: 'button', attrs: { 'aria-labelledby': 'how' } });
  const s = scene('gift', how, button);
  void light(how, 1.3);

  await new Promise<void>((opened) => {
    let holding = false;
    let hands = false; // true while the hold runs by itself, for people using a screen reader
    let p = 0;
    let last = performance.now();
    let done = false;

    const press = () => {
      if (done || holding) return;
      holding = true;
      gsap.to(how, { opacity: 0, duration: 0.5, overwrite: true });
    };
    const release = () => {
      if (done || !holding || hands) return;
      holding = false;
      if (p > 0.12) how.textContent = ui.holdAgain;
      gsap.to(how, { opacity: 1, duration: 0.7, delay: 0.25, overwrite: true });
    };

    button.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      button.setPointerCapture?.(e.pointerId);
      press();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'] as const) button.addEventListener(type, release);
    // A long press must not select text, open a menu or scroll
    for (const type of ['contextmenu', 'selectstart', 'dragstart']) s.addEventListener(type, (e) => e.preventDefault());
    s.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    button.addEventListener('keydown', (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      press();
    });
    button.addEventListener('keyup', release);
    button.addEventListener('click', (e) => {
      // Screen readers send a click without a press, so the hold happens for them
      if (e.detail === 0 && !holding && p < 0.02) {
        press();
        hands = true;
      }
    });

    const tick = (now: number) => {
      const dt = Math.min(now - last, 500) / 1000;
      last = now;
      p = holding ? Math.min(1, p + dt / 3) : Math.max(0, p - dt / 0.9);
      world.setHold(p);
      if (p >= 1) {
        done = true;
        opened();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  try {
    navigator.vibrate?.([30, 60, 120]);
  } catch {
    /* Not available on this device */
  }
  sound.unlock();
  sound.start();
  s.remove();
  const flash = el('div', { className: 'flash' });
  document.body.append(flash);
  gsap.timeline({ onComplete: () => flash.remove() }).to(flash, { opacity: calm ? 0.3 : 0.75, duration: 0.18 }).to(flash, { opacity: 0, duration: 1.9, ease: 'power2.out' });
  world.setLights(0.16, 6);
  await world.openGift();
}

/* 5. Short messages, one at a time. Each one lights more of the tree. */
export async function messages(world: World, name: string, set: MessageSet, prints: HTMLImageElement[]) {
  type Beat = { line: number; text?: string; photo?: HTMLImageElement; tilt?: number };
  const beats: Beat[] = set.messages.map((m, line) => ({ line, text: withName(m, name) }));
  const last = Math.max(1, beats.length - 1);
  const wanted = Math.min(photoCount, 6, last - 1);
  let used = 0;
  let asked = -1;

  /** Photos are spread evenly between the messages. One that isn't loaded yet gets its turn later. */
  const maybePhoto = (i: number) => {
    const { line } = beats[i];
    if (line <= asked || line >= last) return;
    asked = line;
    if (used < Math.floor(((line + 1) / last) * wanted) && prints[used]) beats.splice(i + 1, 0, { line, photo: prints[used], tilt: used++ % 2 ? 1.6 : -1.8 });
  };

  await world.go('messages', 6.5);
  const holder = el('div', { attrs: { 'aria-live': 'polite' } });
  holder.style.display = 'contents';
  const hint = el('button', { className: 'hint', type: 'button' }, calm ? ui.tapHintCalm : ui.tapHint);
  const s = scene('messages', holder, hint);
  void appear(hint, 1, 2);

  let i = 0;
  while (i < beats.length) {
    const beat = beats[i];
    world.setLights(0.2 + 0.52 * (beat.line / last), 2.6);
    world.orbit(beat.line / last, 7);

    let node: HTMLElement;
    let ms = 5600;
    if (beat.text) {
      node = el('p', { className: 'line' }, beat.text);
      holder.replaceChildren(node);
      ms = readingTime(beat.text);
      void light(node, 1.5);
    } else {
      node = el('figure', {}, beat.photo!);
      node.style.rotate = `${beat.tilt}deg`;
      holder.replaceChildren(node);
      void appear(node, 1.1);
    }
    const step = await turn(s, ms);
    if (i >= 1 && !calm) void fade(hint, 0.6);
    await fade(node, step === 'waited' ? 0.8 : 0.35);
    if (step !== 'back') maybePhoto(i);
    i = step === 'back' ? Math.max(0, i - 1) : i + 1;
  }
  s.remove();
}

/** Goes on by itself, on a tap, or back with a tap on the left. Holding pauses it. */
function turn(area: HTMLElement, ms: number) {
  return new Promise<'waited' | 'on' | 'back'>((ok) => {
    let left = ms;
    let last = performance.now();
    let pressed = 0;
    let over = false;
    const off = new AbortController();
    const end = (how: 'waited' | 'on' | 'back') => {
      if (over) return;
      over = true;
      off.abort();
      ok(how);
    };
    const o = { signal: off.signal };
    area.addEventListener('pointerdown', () => void (pressed = performance.now()), o);
    area.addEventListener('pointercancel', () => void (pressed = 0), o);
    area.addEventListener('contextmenu', (e) => e.preventDefault(), o);
    area.addEventListener(
      'pointerup',
      (e) => {
        const quick = pressed && performance.now() - pressed < 400;
        pressed = 0;
        const onHint = (e.target as Element).closest('.hint');
        if (quick) end(!onHint && e.clientX < innerWidth * 0.28 ? 'back' : 'on');
      },
      o,
    );
    addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'ArrowLeft') end('back');
        else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          end('on');
        }
      },
      o,
    );
    // Screen readers press the hint without a pointer
    area.addEventListener('click', (e) => e.detail === 0 && end('on'), o);
    const tick = (now: number) => {
      if (over) return;
      const held = pressed && now - pressed > 250;
      if (!held && !calm && !document.hidden) left -= Math.min(100, now - last);
      last = now;
      if (left <= 0) end('waited');
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/* 6. The letter types itself out against the stars. Reading on brings the view slowly back down to the tree. */
export async function letter(world: World, name: string, set: MessageSet) {
  world.setLights(0.78, 5);
  await world.go('sky', 5.5);

  const body = set.letter.trim().split(/\n\s*\n/).map((p) => el('p', {}, withName(p.trim(), name)));
  const secret = secretNotes.find((n) => n.names.some((x) => plain(x) === plain(name)));
  const more = el('button', { className: 'tag more', type: 'button' }, ui.letterDone);
  const article = el(
    'article',
    {},
    el('p', { className: 'dear' }, withName(ui.dear, name)),
    ...body,
    el('p', { className: 'signed' }, signOff),
    el('p', { className: 'signed from' }, signedBy),
    ...(secret ? [el('div', { className: calm ? 'secret begun' : 'secret' }, el('p', {}, ui.secretIntro), el('p', {}, withName(secret.note, name)))] : []),
    more,
    el('div', { className: 'drop' }),
  );
  const s = scene('letter', article);
  s.tabIndex = 0;
  s.setAttribute('aria-label', withName(ui.dear, name));
  const hint = el('p', { className: 'hint' }, calm ? ui.scrollHint : ui.letterHint);
  const over = scene('', hint);
  over.style.pointerEvents = 'none';
  void appear(s, 2.2);
  void appear(hint, 1.2, 3.5);
  s.focus({ preventScroll: true });
  if (!calm) gsap.set(more, { autoAlpha: 0 });

  let typed = calm;
  const typing = typeOut(s, [...article.querySelectorAll('p')], typingSpeed);
  // The hint has been read by then, and the page should be quiet
  if (!calm) setTimeout(() => !typed && void fade(hint, 0.8), 11_000);

  await new Promise<void>((ok) => {
    let sliding = false;
    const check = () => {
      const end = s.scrollHeight - s.clientHeight;
      const t = s.scrollTop / Math.max(1, end);
      if (typed && s.scrollTop > 60) void fade(hint, 0.5);
      // The tree only comes into view once the last words have left the screen
      const lastWords = more.offsetTop + article.offsetTop - s.clientHeight * 0.55;
      const u = s.scrollTop < lastWords ? (s.scrollTop / lastWords) * 0.6 : 0.6 + ((s.scrollTop - lastWords) / Math.max(1, end - lastWords)) * 0.4;
      world.setLetter(u);
      if (typed && t > 0.985) {
        s.removeEventListener('scroll', check);
        ok();
      }
    };
    s.addEventListener('scroll', check, { passive: true });
    void typing.then((following) => {
      typed = true;
      if (calm) return;
      void appear(more, 1.2, 0.4);
      const below = more.getBoundingClientRect().bottom - s.clientHeight * 0.8;
      if (following) {
        void fade(hint, 0.5);
        if (below > 0) gsap.to(s, { scrollTop: s.scrollTop + below, duration: 1.6, ease: 'sine.inOut', overwrite: true });
      } else if (below > 0) {
        hint.textContent = ui.scrollHint;
        void appear(hint, 0.8);
      } else void fade(hint, 0.5);
      check();
    });
    more.addEventListener('click', () => {
      if (sliding) return;
      sliding = true;
      const end = s.scrollHeight - s.clientHeight;
      if (calm) s.scrollTop = end;
      else gsap.to(s, { scrollTop: end, duration: 4.2, ease: 'sine.inOut', overwrite: true });
    });
  });
  over.remove();
  world.setLights(0.985, 2.5);
  await leave(s, 0.5);
}

/* 7. One light is left, and it's theirs. */
export async function star(world: World, sound: Sound, name: string, closing: string) {
  await world.go('star', calm ? 1 : 2.4);
  const p = el('p', {}, withName(ui.lastLight, name));
  const button = el('button', { className: 'tag', type: 'button' }, ui.lastLightButton);
  const touch = el('button', { className: 'touch', type: 'button', tabIndex: -1, attrs: { 'aria-hidden': 'true' } });
  const s = scene('star', p, touch, button);
  void light(p, 1.8);
  void appear(button, 1.2, 1.7);
  await new Promise<void>((ok) => {
    button.addEventListener('click', () => ok(), { once: true });
    touch.addEventListener('click', () => ok(), { once: true });
  });
  void leave(s, 0.7);
  sound.chime();
  void world.lightStar();
  await wait(calm ? 800 : 1900);
  const wide = world.go('finale', 7.5);
  setTimeout(() => {
    world.flySleigh();
    sound.jingle();
  }, calm ? 0 : 3800);
  await wait(calm ? 1200 : 3600);

  const words = el('p', {}, withName(closing, name));
  const c = scene('closing', words);
  await light(words, 3);
  await wide;
  await waitOrTap(readingTime(closing) + 3500);
  await leave(c, 1.4);
}

/* 8. The scene stays alive for as long as they do. Resolves when they want another gift. */
export async function finale(world: World, sound: Sound) {
  const status = el('p', { className: 'status', attrs: { role: 'status' } });
  const wishButton = el('button', { type: 'button' }, ui.wish);
  const reply = el('button', { type: 'button' }, ui.reply);
  const again = el('button', { type: 'button' }, ui.again);
  const h = carol(ui.finale);
  const nav = el('nav', {}, wishButton, reply, again);
  const s = scene('finale', h, status, nav);
  void light(h, 2.6);
  void appear(nav, 1.6, 2.4);

  const sleighs = setInterval(() => {
    if (document.hidden || s.dataset.away) return;
    world.flySleigh();
    sound.jingle();
  }, 70_000);

  wishButton.addEventListener('click', async () => {
    s.dataset.away = 'yes';
    await fade(s, 0.7);
    void world.go('wish', 3.4);
    const p = el('p', { attrs: { 'aria-live': 'polite' } }, ui.wishThink);
    const w = scene('wish', p);
    await light(p, 1.8, 0.6);
    await wait(4200);
    await fade(p, 0.9);
    await world.shootingStar();
    p.textContent = ui.wishGone;
    gsap.set(p, { autoAlpha: 1 });
    await light(p, 1.4);
    await wait(2600);
    await leave(w, 0.9);
    void world.go('finale', 3.4);
    await appear(s, 1.4, 1.2);
    delete s.dataset.away;
    wishButton.focus({ preventScroll: true });
  });

  reply.addEventListener('click', async () => {
    const text = shuffled(replies)[0];
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return; // They closed it themselves
      }
    }
    const copied = await copy(text);
    status.textContent = copied ? ui.replyCopied : text;
    await appear(status, 0.4);
    await wait(copied ? 4000 : 15_000);
    await fade(status, 0.6);
    status.textContent = '';
  });

  await new Promise<void>((ok) => again.addEventListener('click', () => ok(), { once: true }));
  clearInterval(sleighs);
  sound.stop(3);
  world.darkenStar();
  world.setLights(0, 3.2);
  await leave(s, 1);
  await wait(calm ? 500 : 1600);
  world.resetGift();
  await world.go('gift', 5);
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = el('textarea', { value: text, readOnly: true });
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      /* Shown on screen instead */
    }
    area.remove();
    return ok;
  }
}
