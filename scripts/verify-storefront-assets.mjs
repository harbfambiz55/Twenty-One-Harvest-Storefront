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
if (!page.includes('aria-label="Seasonal garden produce, herbs and farm harvest arranged in warm natural light"')) {
  errors.push('Hero image is missing its descriptive accessible label.');
}
if (!page.includes('aria-label="White chickens standing in their sunlit farm coop"')) {
  errors.push('Our Farm chicken image is missing its descriptive accessible label.');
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
if (files.has('HarbauerFam-27_Original.webp')) {
  errors.push('Protected family portrait must not be present in public/images.');
}
if (errors.length) {
  console.error('Storefront asset verification failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Storefront asset verification passed: ${references.length} CSS image references resolve; key image descriptions are present; protected family portrait is absent.`);
}
