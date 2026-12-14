// Generate product photos for every crystal in src/data/catalogue.json that does
// not have one yet, using Google Gemini.
//
//   node scripts/generate_gemini_images.js                                   # everything missing
//   node scripts/generate_gemini_images.js --form mala,silver                # some forms
//   node scripts/generate_gemini_images.js --form mala --crystal Ruby --force  # redo one
//
// Needs GEMINI_API_KEY in .env (create one at https://aistudio.google.com/apikey).
// Optional: GEMINI_IMAGE_MODEL (default gemini-2.5-flash-image).
//
// Bracelets are made first; each crystal's bracelet picture is then sent along as
// a reference so its colour and character match across forms. What each stone
// looks like is described in scripts/crystal_looks.json.

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { setTimeout as sleep } from 'timers/promises';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const IMG_DIR = path.join(ROOT, 'public', 'images', 'crystals');
const MANIFEST = path.join(ROOT, 'scripts', 'gemini-manifest.json');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));

const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
const KEY = process.env.GEMINI_API_KEY;
const OUT_SIZE = 600;
const CONCURRENCY = 4;

const CATALOGUE = readJson('src/data/catalogue.json');
const LOOKS = readJson('scripts/crystal_looks.json');

// A form is drawn for a crystal when it is on sale, or listed as price on request.
const UNPRICED = readJson('src/data/on_request.json');
const offered = (form, c) => Boolean(c.prices[form]) || Boolean(UNPRICED[form]?.includes(c.slug));

const FORMS = {
  bracelets:
    'exactly one stretch bracelet of round 8mm {c} beads resting on a low round white stone pedestal, ' +
    'with a few small raw {c} stones around the base and a sheer white curtain behind; no label or card',
  mala:
    'a {c} japa mala of many small round 8mm beads with a larger guru bead and a silk tassel, arranged in loose coils so the whole mala is visible',
  silver:
    'a polished {c} oval cabochon pendant in a sterling silver bezel on a fine silver chain, next to a matching sterling silver ring set with the same {c} cabochon',
  tumbles:
    'a small group of three or four smooth, glossy tumbled {c} pocket stones, irregular rounded shapes about 3cm each',
  wands:
    'a single polished six-sided {c} crystal point (wand), about 8cm tall, standing upright on its flat base',
  spheres:
    'a single flawless polished {c} sphere about 5.5cm across, resting on a small turned wooden ring stand'
};

const STYLE =
  'Photorealistic e-commerce product photograph, square 1:1 composition, the subject centred and filling about 60% of the frame, ' +
  'resting on a pale marble tray with a soft blurred warm cream background and gentle bokeh, soft natural window light, ' +
  'a sharp specular highlight, realistic natural stone texture and slight imperfections. ' +
  'No text, no watermark, no people, no hands. It must look like a real photograph, not an illustration or 3D render.';

function parseArgs() {
  const a = process.argv.slice(2);
  const get = (flag) => {
    const i = a.indexOf(flag);
    return i >= 0 ? a[i + 1] : null;
  };
  const form = get('--form') || 'all';
  const forms = form === 'all' ? Object.keys(FORMS) : form.split(',').map((s) => s.trim());
  for (const f of forms) if (!FORMS[f]) throw new Error(`Unknown form "${f}". Use: ${Object.keys(FORMS).join(', ')}, all`);
  const wanted = get('--crystal')?.split(',').map((s) => s.trim());
  for (const w of wanted || [])
    if (!CATALOGUE.some((c) => c.name === w || c.slug === w)) throw new Error(`Unknown crystal "${w}"`);
  const crystals = wanted ? CATALOGUE.filter((c) => wanted.includes(c.name) || wanted.includes(c.slug)) : CATALOGUE;
  return { forms, crystals, force: a.includes('--force') };
}

const imagePath = (form, crystal) => path.join(IMG_DIR, form, `${crystal.slug}.webp`);

function buildPrompt(form, crystal, hasReference) {
  const subject = FORMS[form].replaceAll('{c}', crystal.name);
  const prompt = `${STYLE}\n\nSubject: ${subject}. The ${crystal.name} is ${LOOKS[crystal.name]}.`;
  return hasReference
    ? `${prompt} The attached photo shows the same stone as a bracelet — match its colour, translucency and mineral character, but not its composition.`
    : prompt;
}

async function generate(form, crystal) {
  const refPath = imagePath('bracelets', crystal);
  const hasReference = form !== 'bracelets' && fs.existsSync(refPath);
  const parts = [{ text: buildPrompt(form, crystal, hasReference) }];
  if (hasReference) {
    parts.push({ inline_data: { mime_type: 'image/webp', data: fs.readFileSync(refPath).toString('base64') } });
  }
  const body = {
    contents: [{ parts }],
    generationConfig: { responseModalities: ['IMAGE'] }
  };
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify(body)
    });
    if (res.status === 429 || res.status >= 500) {
      const wait = 5000 * attempt;
      console.log(`  ${res.status} — retrying in ${wait / 1000}s`);
      await sleep(wait);
      continue;
    }
    const json = await res.json();
    if (!res.ok) throw new Error(`${res.status}: ${json.error?.message || JSON.stringify(json)}`);
    const out = json.candidates?.[0]?.content?.parts || [];
    const img = out.find((p) => (p.inlineData || p.inline_data)?.data);
    if (!img) {
      const why = json.candidates?.[0]?.finishReason || json.promptFeedback?.blockReason || 'no image returned';
      throw new Error(`No image (${why})`);
    }
    return Buffer.from((img.inlineData || img.inline_data).data, 'base64');
  }
  throw new Error('Gave up after repeated rate-limit/server errors');
}

// Gemini stamps a small sparkle logo in the bottom-right corner. Crop it off
// (keeping a square from the top-left), then shrink to the size the site needs.
async function finish(buf) {
  const { width, height } = await sharp(buf).metadata();
  const side = Math.round(Math.min(width, height) * 0.92);
  return sharp(buf)
    .extract({ left: 0, top: 0, width: side, height: side })
    .resize(OUT_SIZE, OUT_SIZE)
    .webp({ quality: 82 })
    .toBuffer();
}

async function main() {
  if (!KEY) {
    console.error('GEMINI_API_KEY is not set. Add it to .env (key from https://aistudio.google.com/apikey).');
    process.exit(1);
  }
  const { forms, crystals, force } = parseArgs();
  const manifest = fs.existsSync(MANIFEST) ? readJson('scripts/gemini-manifest.json') : {};
  let done = 0, failed = 0;

  async function make([form, crystal]) {
    const id = `${form}/${crystal.slug}`;
    try {
      const image = await finish(await generate(form, crystal));
      fs.mkdirSync(path.dirname(imagePath(form, crystal)), { recursive: true });
      fs.writeFileSync(imagePath(form, crystal), image);
      manifest[id] = { model: MODEL, at: new Date().toISOString(), bytes: image.length };
      fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
      console.log(`ok    ${id} (${Math.round(image.length / 1024)} KB)`);
      done++;
    } catch (e) {
      console.log(`FAILED ${id} — ${e.message}`);
      failed++;
      if (/API key|PERMISSION_DENIED|403|401/.test(e.message)) process.exit(1);
    }
  }

  // Bracelets go first because the other forms use them as their reference.
  const groups = [forms.filter((f) => f === 'bracelets'), forms.filter((f) => f !== 'bracelets')];
  for (const group of groups) {
    const queue = group.flatMap((form) =>
      crystals
        .filter((c) => offered(form, c) && (force || !fs.existsSync(imagePath(form, c))))
        .map((c) => [form, c])
    );
    console.log(`Model: ${MODEL} — ${queue.length} image(s) to make for: ${group.join(', ') || '-'}`);
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        while (queue.length) await make(queue.shift());
      })
    );
  }
  console.log(`\nDone: ${done} generated, ${failed} failed.`);
}

main();
