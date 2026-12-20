// X実況モードの「トップのタイル画像」を作るスクリプト。
// ページの見本（赤い帯・暗い画面にポストが流れる・黄色い「実況モード中」）に似せた 500×500 の JPEG を
// src/assets/menu06.jpg に保存する。OGP 画像（scripts/build-ogp.mjs）もこの画像を使う。
//
// 画像を作り直したいときだけ実行する：
//   node scripts/build-jikkyo-thumb.mjs
//
// 文字をパス（図形）にするのは、作るパソコンのフォントで見た目が変わらないようにするため
// （build-shorts-thumb.mjs と同じ考え方）。
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import opentype from 'opentype.js';

const S = 500;
const RED = '#e3342f';
const GOLD = '#f5b800';
const INK = '#1f1a14';
const title = opentype.parse((await readFile('public/fonts/dela-gothic.woff')).buffer);
const body = opentype.parse((await readFile('public/fonts/zen-maru.woff')).buffer);

/** 文字をパスにする。align: 'left' | 'center' | 'right'。opentype.js の NaN 対策で unitsPerEm で作って縮める */
function text(font, str, x, y, size, fill, align = 'left') {
  const w = font.getAdvanceWidth(str, size);
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  const upm = font.unitsPerEm;
  const d = font.getPath(str, 0, 0, upm).toPathData(1);
  if (d.includes('NaN')) throw new Error(`「${str}」をうまく図形にできませんでした`);
  return `<path transform="translate(${left.toFixed(2)} ${y.toFixed(2)}) scale(${size / upm})" d="${d}" fill="${fill}"/>`;
}

// 流れてくるポスト（下ほど新しい・上は画面の外へ消えかけ）
const posts = ['敗者復活、レベル高くない？', 'いまの間（ま）好き', 'ネタの入り、天才すぎる', 'ここで泣くの反則'];
const postSvg = posts
  .map((p, i) => {
    const y = 192 + i * 62;
    return `<rect x="52" y="${y}" width="396" height="50" rx="12" fill="#2b241d"/>` + text(body, p, 72, y + 33, 22, '#f6eedd');
  })
  .join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${INK}" stop-opacity="1"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="screen"><rect x="36" y="172" width="428" height="292" rx="18"/></clipPath>
  </defs>
  <rect width="${S}" height="${S}" fill="${RED}"/>
  ${text(title, 'X実況モード', S / 2, 128, 66, '#fff', 'center')}
  <rect x="36" y="172" width="428" height="292" rx="18" fill="${INK}"/>
  <g clip-path="url(#screen)">
    ${postSvg}
    <rect x="36" y="172" width="428" height="40" fill="url(#fade)"/>
  </g>
  <rect x="236" y="410" width="210" height="38" rx="19" fill="${GOLD}"/>
  ${text(body, '実況モード中', 341, 436, 20, INK, 'center')}
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile('src/assets/menu06.jpg');
console.log('src/assets/menu06.jpg を作りました');
