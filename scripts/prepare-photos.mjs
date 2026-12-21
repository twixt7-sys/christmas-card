// Makes small web copies of the photos in your-files/photos and removes hidden data
// such as the place a picture was taken. Runs by itself before "npm run dev" and "npm run build".
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const from = 'your-files/photos';
const to = 'src/generated/photos';
const readable = /\.(jpe?g|png|webp|avif|tiff?|gif)$/i;
const phoneOnly = /\.(heic|heif)$/i;

const list = async (dir) => (await readdir(dir).catch(() => [])).filter((f) => !f.startsWith('.'));
const originals = (await list(from)).filter((f) => readable.test(f)).sort();
const skipped = (await list(from)).filter((f) => phoneOnly.test(f));

for (const f of skipped) {
  console.warn(`Photo skipped: ${f}. Browsers can't show this format. Export it as JPG and add it again.`);
}

// On GitHub the originals aren't there, so the copies that were already made are used as they are.
if (originals.length) {
  const { default: sharp } = await import('sharp');
  await mkdir(to, { recursive: true });
  const wanted = new Map(originals.map((f) => [`${path.parse(f).name}.webp`, f]));

  for (const old of await list(to)) if (old.endsWith('.webp') && !wanted.has(old)) await rm(path.join(to, old));

  for (const [name, original] of wanted) {
    const src = path.join(from, original);
    const out = path.join(to, name);
    const [a, b] = await Promise.all([stat(src), stat(out).catch(() => null)]);
    if (b && b.mtimeMs > a.mtimeMs) continue;
    try {
      await sharp(src).rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
      console.log(`Photo ready: ${original}`);
    } catch (err) {
      console.warn(`Photo skipped: ${original}. ${err.message}`);
    }
  }
}
