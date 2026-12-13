import fs from 'node:fs';
import path from 'node:path';

export interface DetectedFileSignature {
  kind: 'pdf' | 'image';
  mime: string;
  ext: string;
}

const HEIF_BRANDS = new Set(['mif1', 'msf1', 'heic', 'heix', 'hevc', 'hevx']);
const AVIF_BRANDS = new Set(['avif', 'avis']);

/**
 * Inspects actual file header bytes (magic numbers) to determine the real file type.
 * Never trusts client-supplied MIME types or extensions, and explicitly rejects
 * active/scriptable formats such as SVG or HTML.
 */
export function detectFileSignature(buf: Buffer): DetectedFileSignature | null {
  if (!buf || buf.length < 4) return null;

  // PDF: %PDF
  if (
    buf[0] === 0x25 &&
    buf[1] === 0x50 &&
    buf[2] === 0x44 &&
    buf[3] === 0x46
  ) {
    return { kind: 'pdf', mime: 'application/pdf', ext: '.pdf' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { kind: 'image', mime: 'image/png', ext: '.png' };
  }

  // JPEG / JFIF / EXIF: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { kind: 'image', mime: 'image/jpeg', ext: '.jpg' };
  }

  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { kind: 'image', mime: 'image/webp', ext: '.webp' };
  }

  // GIF: GIF87a or GIF89a
  if (buf.length >= 6) {
    const header6 = buf.subarray(0, 6).toString('ascii');
    if (header6 === 'GIF87a' || header6 === 'GIF89a') {
      return { kind: 'image', mime: 'image/gif', ext: '.gif' };
    }
  }

  // BMP: BM (42 4D)
  if (buf[0] === 0x42 && buf[1] === 0x4d && buf.length >= 14) {
    return { kind: 'image', mime: 'image/bmp', ext: '.bmp' };
  }

  // ISO BMFF (AVIF / HEIF): ....ftyp<brand>
  if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const majorBrand = buf.subarray(8, 12).toString('ascii').toLowerCase();
    if (AVIF_BRANDS.has(majorBrand)) {
      return { kind: 'image', mime: 'image/avif', ext: '.avif' };
    }
    if (HEIF_BRANDS.has(majorBrand)) {
      return { kind: 'image', mime: 'image/heif', ext: '.heif' };
    }
    // Check compatible brands starting at offset 16 if present
    for (let offset = 16; offset + 4 <= buf.length; offset += 4) {
      const compat = buf.subarray(offset, offset + 4).toString('ascii').toLowerCase();
      if (AVIF_BRANDS.has(compat)) {
        return { kind: 'image', mime: 'image/avif', ext: '.avif' };
      }
      if (HEIF_BRANDS.has(compat)) {
        return { kind: 'image', mime: 'image/heif', ext: '.heif' };
      }
    }
  }

  return null;
}

export function detectFileSignatureFromPath(
  filePath: string,
): DetectedFileSignature | null {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(32);
    const bytesRead = fs.readSync(fd, buf, 0, 32, 0);
    fs.closeSync(fd);
    return detectFileSignature(buf.subarray(0, bytesRead));
  } catch {
    return null;
  }
}

/**
 * Ensures the stored file on disk has the exact extension matching its verified
 * magic-byte signature (e.g., if a user uploaded a WebP file named photo.jpg).
 */
export function normalizeUploadedFileExtension(
  filePath: string,
  detectedExt: string,
): { filePath: string; filename: string } {
  const currentExt = path.extname(filePath).toLowerCase();
  if (currentExt === detectedExt) {
    return { filePath, filename: path.basename(filePath) };
  }
  const dir = path.dirname(filePath);
  const stem = path.basename(filePath, path.extname(filePath));
  const nextFilename = `${stem}${detectedExt}`;
  const nextPath = path.join(dir, nextFilename);
  fs.renameSync(filePath, nextPath);
  return { filePath: nextPath, filename: nextFilename };
}

export function contentTypeForFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case '.pdf':
      return 'application/pdf';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.bmp':
      return 'image/bmp';
    case '.avif':
      return 'image/avif';
    case '.heif':
    case '.heic':
      return 'image/heif';
    default:
      return 'application/octet-stream';
  }
}
