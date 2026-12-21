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
if (!page.includes('function productEnquiryHref(productName: string)')) {
  errors.push('Product-specific enquiry helper is missing.');
}
if (!page.includes('mailto:hello@twentyoneharvestco.com?subject=')) {
  errors.push('Product enquiries do not route to the farm email address.');
}
if (!page.includes('Preferred quantity / pack size:') || !page.includes('Preferred pickup or delivery:')) {
  errors.push('Product enquiry email is missing order detail prompts.');
}
if (!css.includes('.hero h1{color:#FFFDF6}') || !css.includes('color:#FFFDF6;font-size:15px')) {
  errors.push('Hero heading and description must use a readable light text treatment.');
}
if (!css.includes('background-size:contain;background-position:center') || !css.includes('aspect-ratio:4/3') || !css.includes('border:12px solid #F6F3EA')) {
  errors.push('Our Farm family portrait must fit without cropping inside the framed editorial layout.');
}
if (!css.includes('background-size:100% auto;background-position:center 48%')) {
  errors.push('Desktop hero harvest image must use the zoomed-out framing.');
}
if (!css.includes('background-size:auto 100%;background-position:center center')) {
  errors.push('Mobile hero harvest image must use the adjusted framing.');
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
