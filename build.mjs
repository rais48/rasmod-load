// Сборка однофайловой версии экрана загрузки.
// Читает template.html (с путями к ассетам) и вшивает картинки (fon/, guys/)
// прямо в index.html как base64 data-URI. Музыка остаётся внешним файлом
// (music.mp3), чтобы не раздувать HTML.
//
// Запуск:  node build.mjs
// Результат: index.html — самодостаточный файл (картинки вшиты, музыка — рядом).

import { readFileSync, writeFileSync, existsSync } from 'fs';

const BG = [
  'fon/b1.jpg', 'fon/b2.jpg', 'fon/b3.jpg', 'fon/b4.jpg',
  'fon/b5.jpg', 'fon/b6.jpg', 'fon/b7.jpg', 'fon/b8.jpg'
];
const GUYS = [
  'guys/1rm.png', 'guys/2di.png', 'guys/dil3.png',
  'guys/sen5.png', 'guys/zig4.png'
];

const TEMPLATE = 'template.html';
const OUT = 'index.html';

if (!existsSync(TEMPLATE)) {
  console.error('Нет ' + TEMPLATE + '. Запускай build.mjs из корня репозитория.');
  process.exit(1);
}

const map = {};
for (const f of [...BG, ...GUYS]) {
  if (!existsSync(f)) {
    console.error('Не найден ассет: ' + f);
    process.exit(1);
  }
  const b64 = readFileSync(f).toString('base64');
  const mime = f.endsWith('.png') ? 'image/png' : 'image/jpeg';
  map[f] = `data:${mime};base64,${b64}`;
}

let html = readFileSync(TEMPLATE, 'utf8');
for (const [path, uri] of Object.entries(map)) {
  const need = `'${path}'`;
  const before = html.length;
  html = html.split(need).join(`'${uri}'`);
  if (html.length === before) console.warn('Путь не найден в шаблоне: ' + path);
}

writeFileSync(OUT, html);
console.log(`Готово: ${OUT} (${(html.length / 1024 / 1024).toFixed(1)} МБ, картинок вшито: ${Object.keys(map).length})`);
