/**
 * Gera os assets nativos do WealthFlow sem dependências externas.
 * Mantido no repositório para que o ícone e o splash possam ser regenerados
 * com `npm run assets` em qualquer máquina (inclusive no CI).
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = resolve(root, 'assets');
mkdirSync(assetsDir, { recursive: true });

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePNG(width, height, pixelAt) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filtro "none"
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = pixelAt(x, y);
      const offset = rowStart + 1 + x * 4;
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      raw[offset + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const CANVAS = [10, 14, 23, 255];
const EMERALD = [16, 185, 129, 255];
const WHITE = [248, 250, 252, 255];

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

/** Desenha um "W" com traços retos e espessura constante. */
function makeMark(centerX, centerY, size, thickness, color) {
  const s = size / 364;
  const points = [
    [-182, -132],
    [-92, 128],
    [0, -60],
    [92, 128],
    [182, -132],
  ].map(([x, y]) => [centerX + x * s, centerY + y * s]);
  return (x, y) => {
    for (let i = 0; i < points.length - 1; i += 1) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      if (distanceToSegment(x, y, x1, y1, x2, y2) <= thickness / 2) return color;
    }
    return null;
  };
}

function makeIcon(size, circleRadius) {
  const mark = makeMark(size / 2, size / 2, size * 0.72, size * 0.072, WHITE);
  const radius = (circleRadius / 1024) * size;
  return (x, y) => {
    const fromCenter = Math.hypot(x - size / 2, y - size / 2);
    if (fromCenter <= radius) return mark(x, y) ?? EMERALD;
    return CANVAS;
  };
}

function write(name, width, height, pixelAt) {
  writeFileSync(resolve(assetsDir, name), encodePNG(width, height, pixelAt));
  console.log(`assets/${name} (${width}x${height})`);
}

write('icon.png', 1024, 1024, makeIcon(1024, 306));
write('adaptive-icon.png', 1024, 1024, makeIcon(1024, 430));

const splashMark = makeMark(621, 1080, 214, 44, WHITE);
write('splash.png', 1242, 2436, (x, y) => {
  if (Math.hypot(x - 621, y - 1080) <= 170) return splashMark(x, y) ?? EMERALD;
  return CANVAS;
});

write('favicon.png', 48, 48, makeIcon(48, 15));
