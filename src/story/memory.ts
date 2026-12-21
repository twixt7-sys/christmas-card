/* What this device remembers. Nothing here is ever sent anywhere. */
import { closings, openings, sets, type MessageSet } from '../words';

const KEY = 'christmas-card';

interface Saved {
  name?: string;
  muted?: boolean;
  seen: Record<string, string[]>;
}

const read = (): Saved => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
    return { ...saved, seen: saved.seen ?? {} };
  } catch {
    return { seen: {} };
  }
};

// Kept here too, because some in-app browsers don't allow storage
let state = read();

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* The card still works, it just won't remember next time. */
  }
};

export const remembered = {
  get name() {
    return state.name ?? '';
  },
  set name(v: string) {
    state.name = v;
    save();
  },
  get muted() {
    return state.muted ?? false;
  },
  set muted(v: boolean) {
    state.muted = v;
    save();
  },
};

/** Picks one at random that hasn't been shown on this device. Starts over once all have been seen. */
function fresh<T>(pile: string, all: T[], id: (item: T) => string): T {
  const seen = state.seen[pile] ?? [];
  let left = all.filter((item) => !seen.includes(id(item)));
  let keep = seen;
  if (!left.length) {
    const latest = seen[seen.length - 1];
    left = all.length > 1 ? all.filter((item) => id(item) !== latest) : all;
    keep = [];
  }
  const pick = left[Math.floor(Math.random() * left.length)];
  state.seen[pile] = [...keep, id(pick)];
  save();
  return pick;
}

export interface Card {
  set: MessageSet;
  closing: string;
}

const text = (s: string) => s;
export const drawOpening = () => fresh('openings', openings, text);
export const drawCard = (): Card => ({
  set: fresh('sets', sets, (s) => s.id),
  closing: fresh('closings', closings, text),
});
