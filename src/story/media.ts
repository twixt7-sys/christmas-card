/* Finds whatever has been added to the your-files folder. Nothing needs to be listed by hand. */

const photoFiles = import.meta.glob<string>('/src/generated/photos/*.webp', { eager: true, query: '?url', import: 'default' });
const musicFiles = import.meta.glob<string>('/your-files/music/*.{mp3,m4a,aac,ogg,wav,MP3,M4A}', { eager: true, query: '?url', import: 'default' });

const photos = Object.values(photoFiles);
export const song: string | undefined = Object.values(musicFiles)[0];

export function shuffled<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Loads a photo ahead of time. Gives null if it can't be shown, so the card simply goes on without it. */
async function loadPhoto(url: string): Promise<HTMLImageElement | null> {
  const img = new Image();
  img.alt = '';
  img.draggable = false;
  img.src = url;
  try {
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

/** Starts loading a few photos, chosen at random. They join the list as they arrive, however slow the connection is. */
export function gatherPhotos(most = 6): HTMLImageElement[] {
  const ready: HTMLImageElement[] = [];
  for (const url of shuffled(photos).slice(0, most)) void loadPhoto(url).then((img) => img && ready.push(img));
  return ready;
}

export const photoCount = photos.length;
