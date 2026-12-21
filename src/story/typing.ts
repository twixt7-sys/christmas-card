/* Types the letter out. The whole text is in place from the start, only unseen, so lines never jump. */
import { calm, el } from './stage';

/** Short rests after a sentence or a comma, in milliseconds, like someone thinking while they write. */
const RESTS: Record<string, number> = { '.': 240, '!': 240, '?': 280, ',': 80, ';': 120, ':': 160 };
const BETWEEN_PARAGRAPHS = 420;

/** How far down the screen the typing stays, once it gets there. */
const LINE = 0.6;

/**
 * Types `parts` one after another inside `page`, which scrolls along.
 * A tap or Enter shows the rest at once. Scrolling by hand always wins over the typing.
 * Resolves with true if the page was still following along at the end.
 */
export function typeOut(page: HTMLElement, parts: HTMLElement[], perSecond: number) {
  if (calm) return Promise.resolve(false);

  const rows = parts.map((node) => {
    const text = node.textContent ?? '';
    const shown = document.createTextNode('');
    const rest = el('span', { className: 'rest' }, text);
    node.replaceChildren(shown, rest);
    return { node, text, shown, rest };
  });

  return new Promise<boolean>((ok) => {
    const off = new AbortController();
    const o = { signal: off.signal, passive: true };
    let row = 0;
    let n = 0;
    let owed = 0;
    let rest = 0;
    let last = performance.now();
    let following = true;
    let byHand = 0; // when the person last scrolled
    let pos = page.scrollTop;
    let over = false;

    const end = (follow: boolean) => {
      over = true;
      off.abort();
      ok(follow);
    };

    const begin = () => {
      rows[row].rest.classList.add('now');
      rows[row].node.parentElement?.classList.add('begun');
    };

    /** Finishes the current paragraph and moves to the next. */
    const settle = () => {
      const r = rows[row];
      r.node.textContent = r.text;
      row++;
      n = 0;
      if (row < rows.length) begin();
    };

    const showAll = () => {
      for (const r of rows.slice(row)) {
        r.node.parentElement?.classList.add('begun');
        r.rest.classList.remove('now');
        r.rest.classList.add('in');
      }
      end(false);
    };

    page.addEventListener('click', (e) => !(e.target as Element).closest('button') && showAll(), o);
    page.addEventListener('keydown', (e) => (e.key === 'Enter' ? showAll() : hands()), o);
    const hands = () => {
      following = false;
      byHand = performance.now();
    };
    page.addEventListener('wheel', hands, o);
    page.addEventListener('touchmove', hands, o);
    // Any movement the typing didn't make itself counts too, such as a screen reader or a scroll wheel click
    page.addEventListener('scroll', () => (!following || Math.abs(page.scrollTop - pos) > 3) && hands(), o);

    const tick = (now: number) => {
      if (over) return;
      const ms = Math.min(now - last, 100);
      last = now;

      if (rest > 0) rest -= ms;
      else owed += (ms * perSecond) / 1000;
      while (owed >= 1 && rest <= 0 && row < rows.length) {
        owed--;
        const { text } = rows[row];
        const code = text.charCodeAt(n);
        n += code >= 0xd800 && code <= 0xdbff ? 2 : 1; // keeps emoji whole
        if (n >= text.length) {
          settle();
          rest = BETWEEN_PARAGRAPHS;
        } else if (text[n] === ' ') rest = RESTS[text[n - 1]] ?? 0;
      }

      // Someone who scrolls ahead finds the words already there
      const tall = page.clientHeight;
      if (!following) while (row < rows.length && rows[row].node.getBoundingClientRect().bottom < tall * 0.55) settle();
      if (row >= rows.length) return end(following);

      const r = rows[row];
      if (r.shown.length !== n) {
        r.shown.data = r.text.slice(0, n);
        r.rest.textContent = r.text.slice(n);
      }

      const y = r.rest.getBoundingClientRect().top;
      if (following) {
        const want = page.scrollTop + y - tall * LINE;
        if (want > pos + 0.5) {
          pos += (want - pos) * (1 - Math.exp(-ms / 420));
          page.scrollTop = pos;
        }
      } else if (now - byHand > 900 && y > 0 && y < tall * 0.9) {
        // They're back where the typing is, so the page goes along with it again
        pos = page.scrollTop;
        following = true;
      }
      requestAnimationFrame(tick);
    };
    begin();
    requestAnimationFrame(tick);
  });
}
