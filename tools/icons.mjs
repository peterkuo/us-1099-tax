// Quarterly split ledger icon for 1099 Tax Splitter (four-quadrant tax split mark).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.18;
  const gap = n * 0.045;
  const mid = n * 0.5;
  const corner = n * 0.06;

  const inRoundedRect = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx;
    const dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  };

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const q1 = inRoundedRect(px, py, pad, pad, mid - gap, mid - gap, corner);
      const q2 = inRoundedRect(px, py, mid + gap, pad, n - pad, mid - gap, corner);
      const q3 = inRoundedRect(px, py, pad, mid + gap, mid - gap, n - pad, corner);
      const q4 = inRoundedRect(px, py, mid + gap, mid + gap, n - pad, n - pad, corner);
      // Q4 highlighted with warm sage/gold paper tone to represent quarterly tax reserve slice
      let color = 0x2f5241;
      if (q1 || q2 || q3) color = 0xf5f3ec;
      else if (q4) color = 0xd6c79c;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
