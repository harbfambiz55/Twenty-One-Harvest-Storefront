import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const css = await readFile(path.join(root, 'src/app/globals.css'), 'utf8');
const page = await readFile(path.join(root, 'src/app/page.tsx'), 'utf8');
const imageDir = path.join(root, 'public/images');
const files = new Set(await readdir(imageDir));
const references = [...css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)]
  .map((match) => match[1])
  .filter((value) => value.startsWith('/images/'));

const errors = [];
for (const reference of references) {
  const filename = decodeURIComponent(reference.slice('/images/'.length));
  if (!files.has(filename)) errors.push(`Missing image referenced by CSS: ${filename}`);
}
if (references.length < 4) errors.push(`Expected at least 4 local image references; found ${references.length}`);
if (!page.includes('aria-label="Garden harvest of apples, peaches, tomatillos and fresh herbs arranged at sunset"')) {
  errors.push('Hero image is missing its descriptive accessible label.');
}
if (!page.includes('aria-label="The Twenty One Harvest Co. family together outdoors in a pine forest"')) {
  errors.push('Our Farm family image is missing its descriptive accessible label.');
}
if (!page.includes('Whole farm-raised chicken, prepared and packaged for farm pickup')) {
  errors.push('Chicken product image is missing its descriptive accessible label.');
}
if (!page.includes('https://my8q-mk61zz-2e.myshopify.com/products/farm-fresh-eggs') || !page.includes('https://my8q-mk61zz-2e.myshopify.com/products/whole-farm-raised-chicken-pre-order')) {
  errors.push('Farmstand purchase links must route to the corresponding Shopify product pages.');
}
if (page.includes('productEnquiryHref') || page.includes('Enquire ↗')) {
  errors.push('Farmstand product cards must not use email-only enquiry links.');
}
if (!css.includes('.hero h1{color:#FFFDF6}') || !css.includes('color:#FFFDF6;font-size:15px')) {
  errors.push('Hero heading and description must use a readable light text treatment.');
}
if (!css.includes('background-size:cover;background-position:center') || !css.includes('aspect-ratio:5/4') || !css.includes('border:16px solid var(--cream)')) {
  errors.push('Our Farm family portrait must fill the frame inside the framed editorial layout.');
}
if (!css.includes('background-color:var(--sage);background-image:linear-gradient(90deg') || !css.includes('background-size:78% auto;background-position:center 48%')) {
  errors.push('Desktop hero side bands must use the site sage palette and the more zoomed-out framing.');
}
if (!css.includes('background-size:78% auto;background-position:center 48%')) {
  errors.push('Desktop hero harvest image must use the more zoomed-out framing.');
}
if (!css.includes('background-size:72% auto;background-position:center center')) {
  errors.push('Mobile hero harvest image must use the more zoomed-out framing.');
}
if (!css.includes('grid-template-columns:minmax(0,1fr) minmax(0,1fr)') || !css.includes('max-width:500px')) {
  errors.push('Our Farm section must use balanced columns and a controlled copy width.');
}
if (!files.has('family-photo.webp')) {
  errors.push('Our Farm family photograph is missing from public/images.');
}
if (!files.has('hero-garden-harvest.png')) {
  errors.push('Garden harvest hero photograph is missing from public/images.');
}
if (errors.length) {
  console.error('Storefront asset verification failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Storefront asset verification passed: ${references.length} CSS image references resolve; key image descriptions are present; protected family portrait is absent.`);
}

if (!css.includes('--sage:#A0AE89') || !css.includes('--terra:#B85F43') || !css.includes('background:#4B593E') || !css.includes('background:#A0AE89') || !css.includes('background:#AAB694') || !css.includes('background:#303D2B;border-top:5px solid #B85F43')) {
  errors.push('The stronger approved olive, sage, terracotta, cream and harvest-green palette must be visibly represented across the page.');
}

if (!css.includes('background:#4B593E') || !css.includes('color:#F4EBDD')) {
  errors.push('Our Farm and Contact sections must use deep olive backgrounds with warm cream readable text.');
}
if (page.includes('✳') || page.includes('<i aria-hidden=\"true\">')) {
  errors.push('The wordmark must not include the decorative star/asterisk.');
}
if (!css.includes('@media(max-width:760px)') || !css.includes('background-color:#4B593E')) {
  errors.push('Mobile must retain the same deep-olive hero framing as desktop.');
}

if (!/\.farm-story\{[^}]*background:#303D2B/.test(css) || !/\.pickup-strip\{[^}]*background:#303D2B/.test(css)) {
  errors.push('Both Our Farm and Contact sections must use the specified deep-olive background.');
}

if (!css.includes('.farm-story-copy .text-link{color:#F4EBDD;border-color:#F4EBDD}')) {
  errors.push('Connect with the farm link must use warm-cream text and underline on the deep-olive section.');
}

if (!/\.farm-story-image\{[^}]*background-size:cover;[^}]*background-position:center 38%/.test(css)) {
  errors.push('The Our Farm family photo must use a moderate crop with the focal point positioned higher in frame.');
}

if (!/\.site-header\{[^}]*background:#A0AE89/.test(css)) {
  errors.push('The header behind the wordmark and navigation must use sage #A0AE89.');
}
if (!/\.farm-story\{[^}]*background:#4B593E/.test(css) || !/\.pickup-strip\{[^}]*background:#4B593E/.test(css)) {
  errors.push('Our Farm and Contact must use deep olive #4B593E.');
}

if (!css.includes('background-size:100% auto;background-position:center center') || !/\.farm-story\{grid-template-columns:1fr;[^}]*background:#A0AE89/.test(css)) {
  errors.push('Mobile hero must use the larger image scale and mobile Our Farm must use sage #A0AE89.');
}

if (!/\.farm-story\{[^}]*background:#A0AE89/.test(css) || !css.includes('background-size:100% auto;background-position:center 48%')) {
  errors.push('Desktop Our Farm must match the mobile sage foundation and larger hero image scale.');
}
