/* Wishes – App-Icons erzeugen (ohne Zusatzpakete): grüner Grund, gestreiftes Geschenk mit gelbem Band.
   Aufruf im Ordner app:  node tools/gen-icons.mjs */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'icons');
const GREEN = [15, 76, 58], TOMATO = [255, 90, 54], TOMATO_L = [255, 138, 110], BUTTER = [255, 216, 77], KNOT = [240, 190, 40];

/* Farbe an einem Punkt im Einheitsquadrat (0..1) */
function colorAt(x, y) {
  const cx = 0.5, top = 0.36, size = 0.44, left = cx - size / 2, bottom = top + size, r = 0.06;
  let col = GREEN;
  /* Schleife: zwei gedrehte Ellipsen und ein Knoten */
  const loop = (ox, rot) => {
    const dx = x - (cx + ox), dy = y - (top - 0.075);
    const c = Math.cos(rot), s = Math.sin(rot);
    const u = dx * c + dy * s, v = -dx * s + dy * c;
    return (u * u) / (0.105 * 0.105) + (v * v) / (0.062 * 0.062) <= 1;
  };
  if (loop(-0.085, 0.45) || loop(0.085, -0.45)) col = BUTTER;
  /* Geschenk: abgerundetes Quadrat */
  const inBox = x >= left && x <= left + size && y >= top && y <= bottom;
  if (inBox) {
    const qx = Math.max(left + r - x, 0, x - (left + size - r)), qy = Math.max(top + r - y, 0, y - (bottom - r));
    if (qx * qx + qy * qy <= r * r) {
      col = ((x + y) % 0.11) < 0.055 ? TOMATO : TOMATO_L;
      if (Math.abs(x - cx) < 0.04 || Math.abs(y - (top + size * 0.42)) < 0.04) col = BUTTER;
    }
  }
  const kx = x - cx, ky = y - (top - 0.03);
  if (kx * kx + ky * ky <= 0.038 * 0.038) col = KNOT;
  return col;
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function png(size) {
  const SS = 4; /* Kantenglättung: 4×4 Abtastpunkte pro Pixel */
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const c = colorAt((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size);
        r += c[0]; g += c[1]; b += c[2];
      }
      const o = y * (size * 3 + 1) + 1 + x * 3;
      raw[o] = Math.round(r / (SS * SS)); raw[o + 1] = Math.round(g / (SS * SS)); raw[o + 2] = Math.round(b / (SS * SS));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const [name, size] of [['icon-180.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['icon-512-maskable.png', 512]]) {
  fs.writeFileSync(path.join(root, name), png(size));
}
console.log('Fertig: 4 Icons in', root);
