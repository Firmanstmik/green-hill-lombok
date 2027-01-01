/**
 * Upright crops of the homepage hero photographs for phones.
 * A phone only ever shows the middle of a wide photograph; this keeps exactly
 * the pixels it shows, at full height, in a third of the download.
 * The crop sits at the same share as the focal point in heroData.ts, so
 * `object-position` gives the same picture as with the wide original.
 *
 * Run: node scripts/build-hero-phone.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/assets/greenhill/hero-masters');
const PHOTOS = [
  ['green-hill-hero-garden', 0.46],
  ['green-hill-hero-section-1', 0.62],
  ['green-hill-hero-development', 0.3],
];
const ASPECT = 0.72;

for (const [name, focus] of PHOTOS) {
  const source = sharp(path.join(dir, `${name}.webp`));
  const { width, height } = await source.metadata();
  const crop = Math.round(height * ASPECT);
  const out = path.join(dir, 'phone', `${name}-phone.webp`);
  const info = await source
    .extract({ left: Math.round((width - crop) * focus), top: 0, width: crop, height })
    .webp({ quality: 76, effort: 6 })
    .toFile(out);
  console.log(path.basename(out), `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
