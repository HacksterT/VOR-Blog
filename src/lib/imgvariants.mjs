// Responsive WebP variants for the photos and covers in public/images.
// The originals stay where they are (og:image, RSS and old links keep working);
// <Img> adds a srcset that points at the generated -<width>w.webp copies.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

export const WIDTHS = [320, 480, 640, 960, 1280, 1600];
export const QUALITY = 82;
const SRC_RE = /^\/images\/.+\.(jpe?g|png)$/i;
const cache = new Map();

export const isOptimizable = (src) => SRC_RE.test(src);
export const variantUrl = (src, w) => src.replace(/\.(jpe?g|png)$/i, `-${w}w.webp`);

export function widthsFor(naturalWidth) {
  const smaller = WIDTHS.filter((w) => w < naturalWidth);
  const top = Math.min(naturalWidth, WIDTHS[WIDTHS.length - 1]);
  return smaller.includes(top) ? smaller : [...smaller, top];
}

// Natural size of a file under public/ as the browser displays it (EXIF rotation applied).
const dimsCache = new Map();
export function dimensionsFor(src, root = process.cwd()) {
  if (!dimsCache.has(src)) {
    dimsCache.set(
      src,
      (async () => {
        if (typeof src !== 'string' || !src.startsWith('/')) return null;
        const file = path.join(root, 'public', src);
        if (!fs.existsSync(file)) return null;
        const { width, height, orientation } = await sharp(file).metadata();
        if (!width || !height) return null;
        return orientation && orientation >= 5 ? { width: height, height: width } : { width, height };
      })(),
    );
  }
  return dimsCache.get(src);
}

export async function variantsFor(src, root = process.cwd()) {
  if (!cache.has(src)) {
    cache.set(
      src,
      (async () => {
        const dims = await dimensionsFor(src, root);
        if (!dims) return null;
        const widths = widthsFor(dims.width);
        return { widths, srcset: widths.map((w) => `${variantUrl(src, w)} ${w}w`).join(', ') };
      })(),
    );
  }
  return cache.get(src);
}

export async function writeVariants(publicDir, outDir) {
  const written = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const file of walk(path.join(publicDir, 'images'))) {
    const src = '/' + path.relative(publicDir, file).split(path.sep).join('/');
    if (!isOptimizable(src)) continue;
    const { widths } = (await variantsFor(src, path.dirname(publicDir))) ?? {};
    for (const w of widths ?? []) {
      const dest = path.join(outDir, variantUrl(src, w));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      await sharp(file).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 5 }).toFile(dest);
      written.push(dest);
    }
  }
  return written;
}
