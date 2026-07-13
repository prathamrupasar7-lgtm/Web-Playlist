// Generates extension icons as minimal PNG files (no dependencies)
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const sizes = [16, 48, 128];
const outDir = path.join(__dirname, '..', 'extension', 'icons');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let v = n;
    for (let k = 0; k < 8; k++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1;
    table[n] = v;
  }
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function createPNG(width, height, pixels) {
  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const typeAndData = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(typeAndData));
    return Buffer.concat([len, typeAndData, crc]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = y * (1 + width * 4) + 1 + x * 4;
      raw[di] = pixels[si];
      raw[di + 1] = pixels[si + 1];
      raw[di + 2] = pixels[si + 2];
      raw[di + 3] = pixels[si + 3];
    }
  }

  const compressed = zlib.deflateSync(raw);

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function generateIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 1;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= radius) {
        // Blue circle
        pixels[i] = 59;   // R
        pixels[i + 1] = 130; // G
        pixels[i + 2] = 246; // B
        pixels[i + 3] = 255; // A

        // Music note: simple white circle in center (quarter size)
        const noteRadius = size * 0.18;
        const noteDist = Math.sqrt((x - cx) * (x - cx) + (y - (cy + size * 0.05)) * (y - (cy + size * 0.05)));
        if (noteDist <= noteRadius) {
          pixels[i] = 255;
          pixels[i + 1] = 255;
          pixels[i + 2] = 255;
          pixels[i + 3] = 255;
        }
        // Stem
        if (x >= cx + noteRadius * 0.5 && x <= cx + noteRadius * 0.5 + Math.max(1, size * 0.06) &&
            y >= cy - size * 0.15 && y <= cy + noteRadius) {
          pixels[i] = 255;
          pixels[i + 1] = 255;
          pixels[i + 2] = 255;
          pixels[i + 3] = 255;
        }
        // Flag
        if (y >= cy - size * 0.18 && y <= cy - size * 0.05 &&
            x >= cx + noteRadius * 0.5 && x <= cx + noteRadius * 0.5 + size * 0.12) {
          pixels[i] = 255;
          pixels[i + 1] = 255;
          pixels[i + 2] = 255;
          pixels[i + 3] = 255;
        }
      } else if (dist <= radius + 1) {
        // Anti-alias edge
        const alpha = Math.max(0, Math.min(255, Math.round((radius + 1 - dist) * 255)));
        pixels[i] = 59;
        pixels[i + 1] = 130;
        pixels[i + 2] = 246;
        pixels[i + 3] = alpha;
      } else {
        pixels[i] = 0;
        pixels[i + 1] = 0;
        pixels[i + 2] = 0;
        pixels[i + 3] = 0;
      }
    }
  }

  return createPNG(size, size, pixels);
}

for (const size of sizes) {
  const png = generateIcon(size);
  const out = path.join(outDir, `icon${size}.png`);
  fs.writeFileSync(out, png);
  console.log(`Generated icon${size}.png (${png.length} bytes)`);
}
