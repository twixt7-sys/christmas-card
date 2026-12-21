/* Each part of the card, in the order it happens. */
import { gsap } from 'gsap';
import type { World } from '../scene/types';
import { replies, secretNotes, signedBy, signOff, typingSpeed, ui, type MessageSet } from '../words';
import { remembered } from './memory';
import type { Sound } from './sound';
import { appear, el, fade, leave, light, readingTime, scene, shuffled, wait, waitOrTap } from './stage';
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
  w.reveal(4.5);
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

  void world.go('name', 9);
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

/** Phones that can, vibrate. */
function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* Not available on this device */
  }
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
    let nextKnock = 0;

    const press = () => {
      if (done || holding) return;
      holding = true;
      gsap.to(how, { opacity: 0, duration: 0.5, overwrite: true });
    };
    const release = () => {
      if (done || !holding || hands) return;
      holding = false;
      buzz(0);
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
      // Small knocks from inside, closer together as it's about to open
      if (holding && now > nextKnock) {
        buzz(6 + 16 * p);
        nextKnock = now + 420 - 330 * p;
      }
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

  buzz([30, 60, 120]);
  sound.unlock();
  sound.start();
  s.remove();
  const flash = el('div', { className: 'flash' });
  document.body.append(flash);
  gsap.timeline({ onComplete: () => flash.remove() }).to(flash, { opacity: 0.75, duration: 0.18 }).to(flash, { opacity: 0, duration: 1.9, ease: 'power2.out' });
  world.setLights(0.16, 6);
  await world.openGift();
}

/* 5. Short messages, one at a time. Each one lights more of the tree. */
export async function messages(world: World, name: string, set: MessageSet) {
  const lines = set.messages.map((m) => withName(m, name));
  const last = Math.max(1, lines.length - 1);

  await world.go('messages', 6.5);
  const holder = el('div', { attrs: { 'aria-live': 'polite' } });
  holder.style.display = 'contents';
  const hint = el('button', { className: 'hint', type: 'button' }, ui.tapHint);
  const s = scene('messages', holder, hint);
  void appear(hint, 1, 2);

  let i = 0;
  while (i < lines.length) {
    world.setLights(0.2 + 0.52 * (i / last), 2.6);
    world.orbit(i / last, 7);
    const node = el('p', { className: 'line' }, lines[i]);
    holder.replaceChildren(node);
    void light(node, 1.5);
    const step = await turn(s, readingTime(lines[i]), i > 0);
    if (i >= 1) void fade(hint, 0.6);
    await fade(node, step === 'waited' ? 0.8 : 0.35);
    i += step === 'back' ? -1 : 1;
  }
  s.remove();
}

/** Goes on by itself or on a tap anywhere. Holding pauses it. The left arrow key goes back, if there is something to go back to. */
function turn(area: HTMLElement, ms: number, canGoBack: boolean) {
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
    // The times come from the touches themselves, so a busy phone doesn't mistake a tap for a hold
    area.addEventListener('pointerdown', (e) => void (pressed = e.timeStamp), o);
    area.addEventListener('pointercancel', () => void (pressed = 0), o);
    area.addEventListener('contextmenu', (e) => e.preventDefault(), o);
    area.addEventListener(
      'pointerup',
      (e) => {
        const quick = pressed && e.timeStamp - pressed < 500;
        pressed = 0;
        if (quick) end('on');
      },
      o,
    );
    addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'ArrowLeft') {
          if (canGoBack) end('back');
        } else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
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
      if (!held && !document.hidden) left -= Math.min(100, now - last);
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

/** The letter, put together. `button` stands below the signature. */
function writeLetter(name: string, set: MessageSet, button: HTMLElement) {
  const body = set.letter.trim().split(/\n\s*\n/).map((p) => el('p', {}, withName(p.trim(), name)));
  const secret = secretNotes.find((n) => n.names.some((x) => plain(x) === plain(name)));
  const article = el(
    'article',
    {},
    el('p', { className: 'dear' }, withName(ui.dear, name)),
    ...body,
    el('p', { className: 'signed' }, signOff),
    el('p', { className: 'signed from' }, signedBy),
    ...(secret ? [el('div', { className: 'secret' }, el('p', {}, ui.secretIntro), el('p', {}, withName(secret.note, name)))] : []),
    button,
  );
  const s = scene('letter', article);
  s.tabIndex = 0;
  s.setAttribute('aria-label', withName(ui.dear, name));
  return { s, article };
}

/** The whole letter at once, for someone who wants to go back to it. */
async function letterAgain(world: World, name: string, set: MessageSet) {
  const back = el('button', { className: 'tag more', type: 'button' }, ui.letterClose);
  const { s, article } = writeLetter(name, set, back);
  article.querySelector('.secret')?.classList.add('begun');
  article.append(el('div', { className: 'margin' }));
  s.addEventListener('scroll', () => world.setLetter((s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight)) * 0.6), { passive: true });
  s.focus({ preventScroll: true });
  void appear(s, 1.4);
  await new Promise<void>((ok) => {
    back.addEventListener('click', () => ok(), { once: true });
    s.addEventListener('keydown', (e) => e.key === 'Escape' && ok());
  });
  await leave(s, 0.7);
}

/* 6. The letter types itself out against the stars. Reading on brings the view slowly back down to the tree. */
export async function letter(world: World, name: string, set: MessageSet) {
  world.setLights(0.78, 5);
  await world.go('sky', 5.5);

  const more = el('button', { className: 'tag more', type: 'button' }, ui.letterDone);
  const { s, article } = writeLetter(name, set, more);
  article.append(el('div', { className: 'drop' }));
  const hint = el('p', { className: 'hint' }, ui.letterHint);
  const over = scene('', hint);
  over.style.pointerEvents = 'none';
  void appear(s, 2.2);
  void appear(hint, 1.2, 3.5);
  s.focus({ preventScroll: true });
  gsap.set(more, { autoAlpha: 0 });

  let typed = false;
  const typing = typeOut(s, [...article.querySelectorAll('p')], typingSpeed);
  // The hint has been read by then, and the page should be quiet
  setTimeout(() => !typed && void fade(hint, 0.8), 11_000);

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
      gsap.to(s, { scrollTop: end, duration: 4.2, ease: 'sine.inOut', overwrite: true });
    });
  });
  over.remove();
  world.setLights(0.985, 2.5);
  await leave(s, 0.5);
}

/* 7. One light is left, and it's theirs. */
export async function star(world: World, sound: Sound, name: string, closing: string) {
  await world.go('star', 2.4);
  const p = el('p', {}, withName(ui.lastLight, name));
  const button = el('button', { className: 'tag', type: 'button' }, ui.lastLightButton);
  const touch = el('button', { className: 'touch', type: 'button', tabIndex: -1, attrs: { 'aria-hidden': 'true' } });
  const s = scene('star', p, touch, button);
  void light(p, 1.8);
  void appear(button, 1.2, 1.7);
  await new Promise<void>((ok) => {
    const lit = () => {
      sound.chime();
      sound.carols();
      ok();
    };
    button.addEventListener('click', lit, { once: true });
    touch.addEventListener('click', lit, { once: true });
  });
  void leave(s, 0.7);
  void world.lightStar();
  await wait(1900);
  const wide = world.go('finale', 7.5);
  setTimeout(() => {
    world.flySleigh();
    sound.jingle();
  }, 3800);
  await wait(3600);

  world.lanterns(true);
  const words = el('p', {}, withName(closing, name));
  const c = scene('closing', words);
  await light(words, 3);
  await wide;
  await waitOrTap(readingTime(closing) + 3500);
  await leave(c, 1.4);
}

/* 8. The scene stays alive for as long as they do. Resolves when they want another gift. */
export async function finale(world: World, sound: Sound, name: string, set: MessageSet) {
  const status = el('p', { className: 'status', attrs: { role: 'status' } });
  const wishButton = el('button', { type: 'button' }, ui.wish);
  const read = el('button', { type: 'button' }, ui.readAgain);
  const reply = el('button', { type: 'button' }, ui.reply);
  const again = el('button', { type: 'button' }, ui.again);
  const h = carol(ui.finale);
  const invite = el('p', { className: 'invite' }, ui.touchSky);
  const nav = el('nav', {}, wishButton, read, reply, again);
  const s = scene('finale', h, invite, status, nav);
  const over = new AbortController();
  void light(h, 2.6);
  void appear(nav, 1.6, 2.4);
  void appear(invite, 1.6, 5);
  world.lanterns(true);

  // Every touch puts a star in the sky. The buttons step aside when nobody needs them.
  let resting = 0;
  const wake = () => {
    clearTimeout(resting);
    if (nav.style.pointerEvents) {
      nav.style.pointerEvents = '';
      gsap.to(nav, { opacity: 1, duration: 0.5, overwrite: true });
    }
    resting = window.setTimeout(() => {
      if (s.dataset.away || nav.contains(document.activeElement)) return wake();
      nav.style.pointerEvents = 'none';
      gsap.to(nav, { opacity: 0, duration: 2, overwrite: true });
    }, 14_000);
  };
  wake();
  addEventListener('pointermove', wake, { signal: over.signal });
  addEventListener('keydown', wake, { signal: over.signal });
  addEventListener(
    'pointerdown',
    (e) => {
      wake();
      if (s.dataset.away || (e.target as Element).closest('button')) return;
      world.touchSky(e.clientX / innerWidth, e.clientY / innerHeight);
      sound.twinkle(1 - e.clientY / innerHeight);
      void fade(invite, 1.2);
    },
    { signal: over.signal },
  );

  const sleighs = setInterval(() => {
    if (document.hidden || s.dataset.away) return;
    world.flySleigh();
    sound.jingle();
  }, 70_000);

  wishButton.addEventListener('click', async () => {
    s.dataset.away = 'yes';
    await fade(s, 0.7);
    void world.go('wish', 3.4);
    // The music goes quiet, and they take as long as they need
    sound.hush(true);
    const lines = ui.wishWords.map((text) => el('p', {}, text));
    const done = el('button', { className: 'tag', type: 'button' }, ui.wishDone);
    const w = scene('wish', el('div', {}, ...lines), done);
    gsap.set([...lines, done], { autoAlpha: 0 });
    await wait(700);
    for (const line of lines) {
      gsap.set(line, { autoAlpha: 1 });
      await light(line, 1.5);
      await waitOrTap(900);
    }
    void appear(done, 1.2);
    gsap.set(done, { visibility: 'visible' }); // Something hidden can't be focused
    done.focus({ preventScroll: true });
    await new Promise<void>((ok) => done.addEventListener('click', () => ok(), { once: true }));
    await Promise.all([...lines, done].map((node) => fade(node, 0.9)));

    sound.hush(false);
    sound.fallingStar();
    await world.shootingStar();
    const p = el('p', { attrs: { role: 'status' } }, ui.wishGone);
    w.replaceChildren(p);
    await light(p, 1.4);
    await wait(2600);
    await leave(w, 0.9);
    void world.go('finale', 3.4);
    await appear(s, 1.4, 1.2);
    delete s.dataset.away;
    wishButton.focus({ preventScroll: true });
  });

  read.addEventListener('click', async () => {
    s.dataset.away = 'yes';
    await fade(s, 0.7);
    await world.go('sky', 3);
    await letterAgain(world, name, set);
    void world.go('finale', 4);
    await appear(s, 1.4, 1.6);
    delete s.dataset.away;
    read.focus({ preventScroll: true });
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
  clearTimeout(resting);
  over.abort();
  sound.stop(3);
  world.lanterns(false);
  world.darkenStar();
  world.setLights(0, 3.2);
  await leave(s, 1);
  await wait(1600);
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
