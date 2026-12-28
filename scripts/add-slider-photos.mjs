// One-time helper: adds the photos in deploy/ad-photos/ (the photos used in the running Meta ads)
// to the front-page photo slider, after the photos that are already there.
// Safe to run again: a photo that was already added is skipped.
//   node scripts/add-slider-photos.mjs        (run from the project folder, DATA_DIR from .env)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const UPLOADS = path.join(DATA_DIR, 'uploads');
const FILE = path.join(DATA_DIR, 'settings.json');
const SRC = path.join(ROOT, 'deploy', 'ad-photos');
const MAX_SLIDES = 8;

if (!fs.existsSync(FILE)) { console.error('settings.json nahi mili: ' + FILE + ' (pehle admin mein ek baar Save karein)'); process.exit(1); }
fs.mkdirSync(UPLOADS, { recursive: true });

const settings = JSON.parse(fs.readFileSync(FILE, 'utf8'));
settings.top = settings.top || {};
const slides = Array.isArray(settings.top.slides) ? settings.top.slides.filter(Boolean) : [];
const files = fs.readdirSync(SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();

let added = 0;
for (const f of files) {
  const raw = fs.readFileSync(path.join(SRC, f));
  // Same name every time for the same photo, so running again does not add it twice
  const name = 'ad' + crypto.createHash('sha256').update(raw).digest('hex').slice(0, 14) + '.webp';
  const url = '/uploads/' + name;
  if (slides.includes(url) || settings.top.photos?.includes?.(url)) { console.log('Pehle se hai: ' + f); continue; }
  if (slides.length >= MAX_SLIDES) { console.log('Slider bhar gaya (' + MAX_SLIDES + ' photos), ye nahi juda: ' + f); continue; }
  const out = path.join(UPLOADS, name);
  if (!fs.existsSync(out)) {
    // Same processing as an admin upload of a slider photo
    const buf = await sharp(raw).rotate().resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    fs.writeFileSync(out + '.tmp', buf); fs.renameSync(out + '.tmp', out);
  }
  slides.push(url); added++;
  console.log('Juda: ' + f + ' -> ' + url);
}

if (added) {
  settings.top.slides = slides;
  fs.copyFileSync(FILE, FILE + '.bak-' + Date.now());
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(settings, null, 2)); fs.renameSync(FILE + '.tmp', FILE);
}
console.log(added + ' nayi photo slider mein judi. Slider mein ab ' + (slides.length + 1) + ' photos hain (pehli main photo ko milakar).');
