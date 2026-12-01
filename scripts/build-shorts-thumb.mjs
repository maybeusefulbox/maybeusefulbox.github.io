// よくあるショート動画メーカーの「トップのタイル画像」を作るスクリプト。
// 動画の1コマ（黒い背景・黄色いタイトル・テロップ・進み具合バー）に似せた 500×500 の JPEG を
// src/assets/menu05.jpg に保存する。OGP 画像（scripts/build-ogp.mjs）もこの画像を使う。
//
// 画像を作り直したいときだけ実行する：
//   node scripts/build-shorts-thumb.mjs
//
// なぜ文字をパス（図形）にするのか：作るパソコンに入っているフォントで見た目が変わらないように、
// 動画のタイトルと同じ Dela Gothic One（public/fonts/ にあるもの）で描くため。
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import opentype from 'opentype.js';

const S = 500;
const YELLOW = '#FFD60A';
const font = opentype.parse((await readFile('public/fonts/dela-gothic.woff')).buffer);

/**
 * 1行の文字を、中央寄せのパスにする。黒い縁取り（stroke）を先に描いてから、上に色を塗る。
 * parts は [文字, 色] の並び（テロップの一部だけ黄色にするため）
 */
function line(parts, cy, size) {
  const total = parts.reduce((w, [t]) => w + font.getAdvanceWidth(t, size), 0);
  let x = (S - total) / 2;
  const out = [];
  const upm = font.unitsPerEm;
  for (const [t, color] of parts) {
    // 大きさによっては opentype.js が壊れた図形（NaN）を出す（例：「た」を 72 で描くと壊れる）。
    // そのため、いつもフォント本来の大きさ（unitsPerEm）で図形にして、scale で縮める
    const d = font.getPath(t, 0, 0, upm).toPathData(1);
    if (d.includes('NaN')) throw new Error(`「${t}」をうまく図形にできませんでした`);
    const k = size / upm;
    const tr = `translate(${x.toFixed(2)} ${(cy + size * 0.36).toFixed(2)}) scale(${k})`;
    // 縁取りの太さも scale で縮むので、そのぶん大きくしておく
    out.push(`<path transform="${tr}" d="${d}" fill="none" stroke="#000" stroke-width="${(size * 0.22) / k}" stroke-linejoin="round"/>`);
    out.push(`<path transform="${tr}" d="${d}" fill="${color}"/>`);
    x += font.getAdvanceWidth(t, size);
  }
  return out.join('\n');
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
  <defs>
    <radialGradient id="g" cx="50%" cy="50%" r="70%">
      <stop offset="0" stop-color="#2c2b33"/><stop offset="1" stop-color="#0b0b0c"/>
    </radialGradient>
  </defs>
  <rect width="${S}" height="${S}" fill="url(#g)"/>
  ${line([['知ってた？', YELLOW]], 110, 72)}
  <rect x="170" y="162" width="160" height="7" fill="${YELLOW}" stroke="#000" stroke-width="3"/>
  ${line([['シャチは実は', '#fff']], 265, 50)}
  ${line([['イルカの仲間', YELLOW]], 335, 50)}
  <rect x="50" y="450" width="${S - 100}" height="8" rx="2" fill="#2a2930"/>
  <rect x="50" y="450" width="${(S - 100) * 0.35}" height="8" rx="2" fill="${YELLOW}"/>
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile('src/assets/menu05.jpg');
console.log('src/assets/menu05.jpg を作りました');
