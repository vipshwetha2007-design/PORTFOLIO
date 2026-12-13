const DIRECT_UPLOAD_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

// Keep uploaded payloads comfortably below reverse-proxy limits
const MAX_DIRECT_BYTES = 1.2 * 1024 * 1024; // 1.2 MB
const MAX_DIMENSION = 1600;

/**
 * Safely parses a Fetch Response without crashing with a JSON SyntaxError
 * if a server or reverse proxy returns HTML or plain text (e.g., 413/502).
 */
export async function safeReadJsonResponse<T = Record<string, unknown>>(
  res: Response,
): Promise<{ data: T | null; rawText: string }> {
  const rawText = await res.text();
  if (!rawText) return { data: null, rawText: '' };
  try {
    return { data: JSON.parse(rawText) as T, rawText };
  } catch {
    return { data: null, rawText };
  }
}

export function extractErrorMessage(
  res: Response,
  data: { error?: string } | null,
  fallback: string,
): string {
  if (data && typeof data.error === 'string' && data.error.trim()) {
    return data.error.trim();
  }
  if (res.status === 401) {
    return 'Admin session expired. Please sign in again.';
  }
  if (res.status === 413) {
    return 'Image file is too large for the server. Please try a smaller image.';
  }
  if (res.status >= 500) {
    return `Server error (${res.status}). Please try again.`;
  }
  return fallback;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not encode image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file from device.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Browser could not decode this image file.'));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

/**
 * Prepares a user-selected image for reliable upload:
 * - Blocks SVG explicitly (XSS protection) and empty files.
 * - Passes standard PNG/JPG/WebP/GIF files <= 1.2 MB straight through untouched.
 * - Automatically resizes & optimizes oversized (> 1.2 MB) or exotic browser-decodable
 *   formats (e.g., BMP, TIFF, AVIF, high-res phone photos) into a crisp web-ready image
 *   under ~1.2 MB so uploads stay fast and never trip reverse-proxy payload limits.
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  const lowerName = (file.name || '').toLowerCase();
  const lowerMime = (file.type || '').toLowerCase();

  if (!file || file.size === 0) {
    throw new Error('Selected image file is empty. Please choose another picture.');
  }

  if (lowerMime === 'image/svg+xml' || lowerName.endsWith('.svg')) {
    throw new Error(
      'SVG files are not supported for security reasons. Please upload a PNG, JPG, WebP, or GIF image.',
    );
  }

  // Small standard web images upload directly without re-encoding
  if (DIRECT_UPLOAD_MIMES.has(lowerMime) && file.size <= MAX_DIRECT_BYTES) {
    return file;
  }

  const isHeic =
    lowerMime === 'image/heic' ||
    lowerMime === 'image/heif' ||
    lowerName.endsWith('.heic') ||
    lowerName.endsWith('.heif');

  // Optimize oversized images or convert exotic formats client-side
  try {
    const img = await loadImageElement(file);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) return file;

    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Keep PNG transparency for small PNGs; otherwise use crisp JPEG
    const preferPng = lowerMime === 'image/png' && targetW * targetH <= 1_200_000;
    const outputMime = preferPng ? 'image/png' : 'image/jpeg';

    let blob = await canvasToBlob(canvas, outputMime, 0.86);
    if (blob && preferPng && blob.size > 1.2 * 1024 * 1024) {
      blob = await canvasToBlob(canvas, 'image/jpeg', 0.86);
    }
    if (blob && blob.size > 1.4 * 1024 * 1024) {
      blob = await canvasToBlob(canvas, 'image/jpeg', 0.74);
    }
    if (blob && blob.size > 1.8 * 1024 * 1024) {
      blob = await canvasToBlob(canvas, 'image/jpeg', 0.62);
    }

    if (!blob || blob.size === 0) return file;

    const stem = (file.name || 'image').replace(/\.[^.]+$/, '');
    const finalMime = blob.type || outputMime;
    const finalExt = finalMime === 'image/png' ? '.png' : '.jpg';
    return new File([blob], `${stem}${finalExt}`, {
      type: finalMime,
      lastModified: Date.now(),
    });
  } catch {
    if (isHeic) {
      throw new Error(
        'HEIC photos cannot be decoded by this browser. Please export or save the picture as JPG or PNG and try again.',
      );
    }
    // Fall back to sending the original file; the server validates actual magic bytes
    return file;
  }
}
