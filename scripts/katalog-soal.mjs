// Run "node scripts/katalog-soal.mjs" to refresh the offline R03 catalogue.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (file, encoding='utf8') => readFileSync(new URL(file, root), encoding);
const source = ['vocab.js', 'scenarios.js', 'drill-transfer.js', 'drill-bank.js']
  .map(file => read('rung/dist/' + file)).join('\n');
if (/<\/script/i.test(source)) throw Error('Periksa isi skrip sebelum menyisipkannya ke katalog.');
const html = read('scripts/katalog-soal.html')
  .replace('__FONT__', () => read('rung/dist/assets/jakarta.woff2', 'base64'))
  .replace('__LOGO__', () => read('rung/dist/assets/rung.svg'))
  .replace('__DATA__', () => source)
  .replace('26 Des 2026', () => new Date().toLocaleDateString('id-ID', {dateStyle:'medium'}));

const dir = new URL('tmp/', root);
mkdirSync(dir, {recursive:true});
const target = new URL('Katalog-Soal-RUNG.html', dir);
writeFileSync(target, html);
console.log(fileURLToPath(target));
