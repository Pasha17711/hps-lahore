// Deploy the same two MP4s that were reviewed, without transcoding.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const cuts = {
  wide: '483c60a139f61f07948774d6bf00de0481ea951e664a0c64927e0a910f7140f4',
  phone: 'f457b7e570a9bb1ae4a34132579d2ec58bd84309b6c9bc5fba66749c379b42b7'
};

mkdirSync('dist', { recursive: true });
for (const asset of [
  'index.html', 'admissions.html', 'hero-concept.html', 'school.css', 'journal.css',
  'school.js', 'robots.txt', 'sitemap.xml', 'fonts', 'images', 'videos'
]) {
  cpSync(asset, 'dist/' + asset, { recursive: true });
}

for (const [cut, digest] of Object.entries(cuts)) {
  const parts = [0, 1].map(i => readFileSync('film-source/' + cut + '.part' + i));
  const video = Buffer.concat(parts);
  if (createHash('sha256').update(video).digest('hex') !== digest) {
    throw new Error('Film verification failed for ' + cut);
  }
  writeFileSync('dist/videos/life-at-hps-' + cut + '.mp4', video);
}
