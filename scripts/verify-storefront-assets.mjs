import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const css = await readFile(path.join(root, 'src/app/globals.css'), 'utf8');
const page = await readFile(path.join(root, 'src/app/page.tsx'), 'utf8');
const files = new Set(await readdir(path.join(root, 'public/images')));
const errors = [];
const references = [...css.matchAll(/url\\(['"]?([^'")]+)['"]?\\)/g)]
  .map((match) => match[1]).filter((value) => value.startsWith('/images/'));

for (const reference of references) {
  const filename = decodeURIComponent(reference.slice('/images/'.length));
  if (!files.has(filename)) errors.push(`Missing CSS image: ${filename}`);
}
if (references.length < 4) errors.push(`Expected at least 4 local CSS image references; found ${references.length}`);
for (const [needle, message] of [
  ['aria-label="Garden harvest of apples, peaches, tomatillos and fresh herbs arranged at sunset"', 'Hero image accessible label is missing.'],
  ['aria-label="The Twenty One Harvest Co. family together outdoors in a pine forest"', 'Family image accessible label is missing.'],
  ['Whole farm-raised chicken, prepared and packaged for farm pickup', 'Chicken image accessible label is missing.'],
  ['https://my8q-mk61zz-2e.myshopify.com/products/farm-fresh-eggs', 'Egg purchase link is missing.'],
  ['https://my8q-mk61zz-2e.myshopify.com/products/whole-farm-raised-chicken-pre-order', 'Chicken purchase link is missing.']
]) if (!page.includes(needle)) errors.push(message);
if (page.includes('productEnquiryHref') || page.includes('Enquire ↗')) errors.push('Product cards must not use email-only enquiry links.');
if (page.includes('✳')) errors.push('Decorative star must not appear beside the wordmark.');
if (!css.includes('--sage:#A0AE89') || !css.includes('--cream:#F4EBDD')) errors.push('Approved sage and warm cream tokens are missing.');
if (!/\\.site-header\\{[^}]*background:#A0AE89/.test(css)) errors.push('Header must use sage #A0AE89.');
if (!/\\.section-wrap\\{[^}]*background:#A0AE89/.test(css)) errors.push('Farmstand foundation must use sage #A0AE89.');
if (!/\\.farm-story\\{[^}]*background:#A0AE89/.test(css)) errors.push('Our Farm must use sage #A0AE89 on desktop.');
if (!/\\.pickup-strip\\{[^}]*background:#4B593E/.test(css)) errors.push('Contact must use deep olive #4B593E.');
if (!css.includes('background-size:100% auto;background-position:center 48%')) errors.push('Desktop hero image scale must remain 100%.');
if (!css.includes('background-size:100% auto;background-position:center center')) errors.push('Mobile hero image scale must remain 100%.');
if (!css.includes('background-size:cover;background-position:center 38%') || !css.includes('aspect-ratio:5/4')) errors.push('Family photo must fill its 5:4 frame with the approved moderate crop.');
if (!css.includes('.farm-story-copy .text-link{color:#303D2B;border-color:#B85F43}')) errors.push('Connect with the farm link contrast styling is missing.');
if (!files.has('family-photo.webp') || !files.has('hero-garden-harvest.png')) errors.push('Required authentic farm/family photography is missing.');
if (errors.length) {
  console.error('Storefront asset verification failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Storefront verification passed: ${references.length} local images resolve; approved colors, responsive hero sizing, photo framing, accessibility labels and purchase links are present.`);
}
