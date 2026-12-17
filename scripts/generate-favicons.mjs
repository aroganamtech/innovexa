import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// CRC32 implementation
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcPayload = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcPayload), 0);
  return Buffer.concat([lenBuf, crcPayload, crcBuf]);
}

function encodePng(width, height, rgbaBuffer) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  const scanlines = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 4 + 1);
    scanlines[rowOffset] = 0;
    rgbaBuffer.copy(scanlines, rowOffset + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(scanlines, { level: 9 });
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

function decodePng(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 8, width, height, idatChunks = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    if (type === 'IHDR') {
      width = buf.readUInt32BE(pos + 8);
      height = buf.readUInt32BE(pos + 12);
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(pos + 8, pos + 8 + len));
    }
    pos += 12 + len;
  }
  const decompressed = zlib.inflateSync(Buffer.concat(idatChunks));
  const raw = Buffer.alloc(width * height * 4);
  const bpp = 4;
  const stride = width * bpp;
  let srcPos = 0, dstPos = 0;
  for (let y = 0; y < height; y++) {
    const filter = decompressed[srcPos++];
    for (let x = 0; x < width; x++) {
      for (let c = 0; c < 4; c++) {
        const rawByte = decompressed[srcPos++];
        let left = x > 0 ? raw[dstPos - 4] : 0;
        let up = y > 0 ? raw[dstPos - stride] : 0;
        let upleft = (x > 0 && y > 0) ? raw[dstPos - stride - 4] : 0;
        let val = 0;
        if (filter === 0) val = rawByte;
        else if (filter === 1) val = (rawByte + left) & 0xff;
        else if (filter === 2) val = (rawByte + up) & 0xff;
        else if (filter === 3) val = (rawByte + Math.floor((left + up) / 2)) & 0xff;
        else if (filter === 4) {
          const p = left + up - upleft;
          const pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - upleft);
          let pr = left;
          if (pb < pa) pr = up;
          if (pc < Math.min(pa, pb)) pr = upleft;
          val = (rawByte + pr) & 0xff;
        }
        raw[dstPos++] = val;
      }
    }
  }
  return { width, height, raw };
}

function resizeRgba(srcWidth, srcHeight, srcRaw, dstWidth, dstHeight) {
  const dstRaw = Buffer.alloc(dstWidth * dstHeight * 4);
  const xRatio = srcWidth / dstWidth;
  const yRatio = srcHeight / dstHeight;

  for (let dy = 0; dy < dstHeight; dy++) {
    const syStart = dy * yRatio;
    const syEnd = (dy + 1) * yRatio;

    for (let dx = 0; dx < dstWidth; dx++) {
      const sxStart = dx * xRatio;
      const sxEnd = (dx + 1) * xRatio;

      let rSum = 0, gSum = 0, bSum = 0, aSum = 0, weightSum = 0;

      const y0 = Math.floor(syStart);
      const y1 = Math.min(Math.ceil(syEnd), srcHeight);
      const x0 = Math.floor(sxStart);
      const x1 = Math.min(Math.ceil(sxEnd), srcWidth);

      for (let sy = y0; sy < y1; sy++) {
        const yWeight = Math.min(sy + 1, syEnd) - Math.max(sy, syStart);
        if (yWeight <= 0) continue;

        for (let sx = x0; sx < x1; sx++) {
          const xWeight = Math.min(sx + 1, sxEnd) - Math.max(sx, sxStart);
          if (xWeight <= 0) continue;

          const weight = xWeight * yWeight;
          const srcIdx = (sy * srcWidth + sx) * 4;
          const a = srcRaw[srcIdx + 3] / 255;
          const r = srcRaw[srcIdx] * a;
          const g = srcRaw[srcIdx + 1] * a;
          const b = srcRaw[srcIdx + 2] * a;

          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          aSum += (srcRaw[srcIdx + 3]) * weight;
          weightSum += weight;
        }
      }

      const dstIdx = (dy * dstWidth + dx) * 4;
      if (weightSum > 0 && aSum > 0) {
        const avgA = aSum / weightSum;
        const alphaFrac = avgA / 255;
        dstRaw[dstIdx] = Math.round(Math.min(255, Math.max(0, (rSum / weightSum) / (alphaFrac || 1))));
        dstRaw[dstIdx + 1] = Math.round(Math.min(255, Math.max(0, (gSum / weightSum) / (alphaFrac || 1))));
        dstRaw[dstIdx + 2] = Math.round(Math.min(255, Math.max(0, (bSum / weightSum) / (alphaFrac || 1))));
        dstRaw[dstIdx + 3] = Math.round(Math.min(255, Math.max(0, avgA)));
      } else {
        dstRaw[dstIdx] = 0;
        dstRaw[dstIdx + 1] = 0;
        dstRaw[dstIdx + 2] = 0;
        dstRaw[dstIdx + 3] = 0;
      }
    }
  }

  return dstRaw;
}

function encodeIco(pngBuffers, sizes) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngBuffers.length, 4);

  const dirLen = 16 * pngBuffers.length;
  let currentOffset = 6 + dirLen;
  const dirEntries = [];

  for (let i = 0; i < pngBuffers.length; i++) {
    const entry = Buffer.alloc(16);
    const w = sizes[i].width >= 256 ? 0 : sizes[i].width;
    const h = sizes[i].height >= 256 ? 0 : sizes[i].height;
    entry.writeUInt8(w, 0);
    entry.writeUInt8(h, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(pngBuffers[i].length, 8);
    entry.writeUInt32LE(currentOffset, 12);
    dirEntries.push(entry);
    currentOffset += pngBuffers[i].length;
  }

  return Buffer.concat([header, ...dirEntries, ...pngBuffers]);
}

// Alpha blend src onto dst
function blendRgba(dst, src) {
  for (let i = 0; i < dst.length; i += 4) {
    const srcA = src[i + 3] / 255;
    if (srcA <= 0) continue;
    const dstA = dst[i + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA > 0) {
      dst[i] = Math.round((src[i] * srcA + dst[i] * dstA * (1 - srcA)) / outA);
      dst[i + 1] = Math.round((src[i + 1] * srcA + dst[i + 1] * dstA * (1 - srcA)) / outA);
      dst[i + 2] = Math.round((src[i + 2] * srcA + dst[i + 2] * dstA * (1 - srcA)) / outA);
      dst[i + 3] = Math.round(outA * 255);
    }
  }
}

// Render a rounded chip squircle
function renderChipSquircle(size, radius, [r, g, b, a], border = null) {
  const buf = Buffer.alloc(size * size * 4);
  const pad = 2; // subtle margin
  const innerW = size - pad * 2;
  const innerH = size - pad * 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x - pad;
      const py = y - pad;

      let dx = 0, dy = 0;
      if (px < radius) dx = radius - px;
      else if (px > innerW - 1 - radius) dx = px - (innerW - 1 - radius);

      if (py < radius) dy = radius - py;
      else if (py > innerH - 1 - radius) dy = py - (innerH - 1 - radius);

      let alpha = 1;
      if (px < 0 || px >= innerW || py < 0 || py >= innerH) {
        alpha = 0;
      } else if (dx > 0 && dy > 0) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > radius) alpha = 0;
        else if (dist > radius - 1) alpha = radius - dist;
      }

      if (alpha > 0) {
        const idx = (y * size + x) * 4;
        buf[idx] = r;
        buf[idx + 1] = g;
        buf[idx + 2] = b;
        buf[idx + 3] = Math.round(a * alpha);
      }
    }
  }
  return buf;
}

export function generateAllFavicons() {
  const pubDir = path.join(rootDir, 'public');

  // ==========================================
  // 1. DATA BANK FAVICONS (Stylized 'B' Logo)
  // ==========================================
  const dbSrcPath = path.join(pubDir, 'databank-logo.png');
  console.log(`Processing Data Bank logo from ${dbSrcPath}...`);
  const dbLogo = decodePng(dbSrcPath);

  let minX = dbLogo.width, maxX = 0, minY = dbLogo.height, maxY = 0;
  for (let y = 0; y < dbLogo.height; y++) {
    for (let x = 0; x < dbLogo.width; x++) {
      const idx = (y * dbLogo.width + x) * 4;
      if (dbLogo.raw[idx + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const dbContentW = maxX - minX + 1;
  const dbContentH = maxY - minY + 1;
  const dbMaxDim = Math.max(dbContentW, dbContentH);
  const dbMargin = Math.round(dbMaxDim * 0.04);
  const dbSqSize = dbMaxDim + dbMargin * 2;
  const dbSqRaw = Buffer.alloc(dbSqSize * dbSqSize * 4);

  const dbTargetX = Math.round((dbSqSize - dbContentW) / 2);
  const dbTargetY = Math.round((dbSqSize - dbContentH) / 2);

  for (let y = 0; y < dbContentH; y++) {
    const srcRow = (minY + y) * dbLogo.width * 4 + minX * 4;
    const dstRow = (dbTargetY + y) * dbSqSize * 4 + dbTargetX * 4;
    dbLogo.raw.copy(dbSqRaw, dstRow, srcRow, srcRow + dbContentW * 4);
  }

  const dbPngs = {};
  for (const size of [16, 32, 48, 64, 180, 192, 512]) {
    const resized = resizeRgba(dbSqSize, dbSqSize, dbSqRaw, size, size);
    dbPngs[size] = encodePng(size, size, resized);
  }

  // Save Data Bank files
  fs.writeFileSync(path.join(pubDir, 'favicon-databank-16x16.png'), dbPngs[16]);
  fs.writeFileSync(path.join(pubDir, 'favicon-databank-32x32.png'), dbPngs[32]);
  fs.writeFileSync(path.join(pubDir, 'favicon-databank-48x48.png'), dbPngs[48]);
  fs.writeFileSync(path.join(pubDir, 'favicon-databank.png'), dbPngs[64]);
  fs.writeFileSync(path.join(pubDir, 'apple-touch-icon-databank.png'), dbPngs[180]);

  const dbIco = encodeIco([dbPngs[16], dbPngs[32], dbPngs[48]], [
    { width: 16, height: 16 },
    { width: 32, height: 32 },
    { width: 48, height: 48 },
  ]);
  fs.writeFileSync(path.join(pubDir, 'favicon-databank.ico'), dbIco);
  console.log('✅ Generated Data Bank favicons');

  // ==========================================
  // 2. INNOVEXA FAVICONS (Home / Web Logo)
  // ==========================================
  const innoSrcPath = path.join(pubDir, 'uploads', '2025', '12', 'logo-final.png');
  console.log(`Processing Innovexa logo from ${innoSrcPath}...`);
  const innoLogo = decodePng(innoSrcPath);

  let iMinX = innoLogo.width, iMaxX = 0, iMinY = innoLogo.height, iMaxY = 0;
  for (let y = 0; y < innoLogo.height; y++) {
    for (let x = 0; x < innoLogo.width; x++) {
      const idx = (y * innoLogo.width + x) * 4;
      if (innoLogo.raw[idx + 3] > 15) {
        if (x < iMinX) iMinX = x;
        if (x > iMaxX) iMaxX = x;
        if (y < iMinY) iMinY = y;
        if (y > iMaxY) iMaxY = y;
      }
    }
  }
  const iContentW = iMaxX - iMinX + 1; // ~269
  const iContentH = iMaxY - iMinY + 1; // ~74

  // Create a square chip with background #f6f1fb (matching the exact header logo chip)
  const innoCanvasSize = 320;
  const chipBg = renderChipSquircle(innoCanvasSize, 56, [246, 241, 251, 255]);

  // Scale logo to fit nicely with padding inside 320x320
  // Target width ~ 270 (approx 85% width)
  const targetLogoW = Math.round(innoCanvasSize * 0.84); // ~269
  const targetLogoH = Math.round(iContentH * (targetLogoW / iContentW));

  // Extract content
  const croppedRaw = Buffer.alloc(iContentW * iContentH * 4);
  for (let y = 0; y < iContentH; y++) {
    const srcRow = (iMinY + y) * innoLogo.width * 4 + iMinX * 4;
    const dstRow = y * iContentW * 4;
    innoLogo.raw.copy(croppedRaw, dstRow, srcRow, srcRow + iContentW * 4);
  }

  const scaledLogo = resizeRgba(iContentW, iContentH, croppedRaw, targetLogoW, targetLogoH);

  // Position scaled logo centered vertically and horizontally on chip
  const innoTargetX = Math.round((innoCanvasSize - targetLogoW) / 2);
  const innoTargetY = Math.round((innoCanvasSize - targetLogoH) / 2);

  const logoLayer = Buffer.alloc(innoCanvasSize * innoCanvasSize * 4);
  for (let y = 0; y < targetLogoH; y++) {
    const srcRow = y * targetLogoW * 4;
    const dstRow = (innoTargetY + y) * innoCanvasSize * 4 + innoTargetX * 4;
    scaledLogo.copy(logoLayer, dstRow, srcRow, srcRow + targetLogoW * 4);
  }

  blendRgba(chipBg, logoLayer);

  const innoPngs = {};
  for (const size of [16, 32, 48, 64, 180, 192, 512]) {
    const resized = resizeRgba(innoCanvasSize, innoCanvasSize, chipBg, size, size);
    innoPngs[size] = encodePng(size, size, resized);
  }

  // Save Innovexa files
  fs.writeFileSync(path.join(pubDir, 'favicon-innovexa-16x16.png'), innoPngs[16]);
  fs.writeFileSync(path.join(pubDir, 'favicon-innovexa-32x32.png'), innoPngs[32]);
  fs.writeFileSync(path.join(pubDir, 'favicon-innovexa-48x48.png'), innoPngs[48]);
  fs.writeFileSync(path.join(pubDir, 'favicon-innovexa.png'), innoPngs[64]);
  fs.writeFileSync(path.join(pubDir, 'apple-touch-icon-innovexa.png'), innoPngs[180]);

  const innoIco = encodeIco([innoPngs[16], innoPngs[32], innoPngs[48]], [
    { width: 16, height: 16 },
    { width: 32, height: 32 },
    { width: 48, height: 48 },
  ]);
  fs.writeFileSync(path.join(pubDir, 'favicon-innovexa.ico'), innoIco);
  console.log('✅ Generated Innovexa favicons');

  // Also write Innovexa favicons as default root favicons (for initial page load on /)
  fs.writeFileSync(path.join(pubDir, 'favicon-16x16.png'), innoPngs[16]);
  fs.writeFileSync(path.join(pubDir, 'favicon-32x32.png'), innoPngs[32]);
  fs.writeFileSync(path.join(pubDir, 'favicon-48x48.png'), innoPngs[48]);
  fs.writeFileSync(path.join(pubDir, 'favicon.png'), innoPngs[64]);
  fs.writeFileSync(path.join(pubDir, 'apple-touch-icon.png'), innoPngs[180]);
  fs.writeFileSync(path.join(pubDir, 'android-chrome-192x192.png'), innoPngs[192]);
  fs.writeFileSync(path.join(pubDir, 'android-chrome-512x512.png'), innoPngs[512]);
  fs.writeFileSync(path.join(pubDir, 'favicon.ico'), innoIco);

  console.log('🎉 All icons (Innovexa & Data Bank) successfully generated in public/ directory!');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateAllFavicons();
}
