export const MAX_WEBP_DATA_URL_LENGTH = 180_000;
export const TARGET_WEBP_DATA_URL_LENGTH = 165_000;
export const MAX_AVATAR_DATA_URL_LENGTH = 32_000;
export const TARGET_AVATAR_DATA_URL_LENGTH = 28_000;
export const MAX_SOURCE_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_AVATAR_SOURCE_BYTES = 10 * 1024 * 1024;
export const WEBP_DATA_URL_PREFIX = 'data:image/webp;base64,';

const WEBP_BASE64_PATTERN = /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/;

export interface CompressedWebpImage {
  dataUrl: string;
  width: number;
  height: number;
  originalBytes: number;
  compressedBytes: number;
  fileName: string;
}

export function isSafeWebpDataUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length < 30 || value.length > MAX_WEBP_DATA_URL_LENGTH) {
    return false;
  }
  return value.startsWith(WEBP_DATA_URL_PREFIX) && WEBP_BASE64_PATTERN.test(value);
}

export function isSafeAvatarWebpDataUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length < 30 || value.length > MAX_AVATAR_DATA_URL_LENGTH) {
    return false;
  }
  return value.startsWith(WEBP_DATA_URL_PREFIX) && WEBP_BASE64_PATTERN.test(value);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return 0;
  const payload = dataUrl.slice(commaIdx + 1);
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((payload.length * 3) / 4) - padding);
}

async function loadImageSource(
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function convertImageFileToWebp(file: File): Promise<CompressedWebpImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" is not a supported image file.`);
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('SVG files are not allowed for security. Please choose JPG, PNG, or WebP.');
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new Error(`"${file.name}" is larger than 20 MB. Please choose a smaller image.`);
  }

  const source = await loadImageSource(file);
  try {
    const dimensionSteps = [1200, 1024, 880, 760, 640];
    const qualitySteps = [0.78, 0.68, 0.58, 0.48];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Your browser could not process this image.');
    }

    for (const maxSide of dimensionSteps) {
      const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
      const targetW = Math.max(1, Math.round(source.width * scale));
      const targetH = Math.max(1, Math.round(source.height * scale));
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.clearRect(0, 0, targetW, targetH);
      source.draw(ctx, targetW, targetH);

      for (const quality of qualitySteps) {
        const dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith(WEBP_DATA_URL_PREFIX)) {
          throw new Error('This browser does not support automatic WebP conversion. Try Chrome, Edge, or Firefox.');
        }
        if (dataUrl.length <= TARGET_WEBP_DATA_URL_LENGTH && isSafeWebpDataUrl(dataUrl)) {
          return {
            dataUrl,
            width: targetW,
            height: targetH,
            originalBytes: file.size,
            compressedBytes: estimateBase64Bytes(dataUrl),
            fileName: file.name,
          };
        }
      }
    }

    throw new Error(`"${file.name}" could not be compressed small enough. Please crop or pick a smaller photo.`);
  } finally {
    source.cleanup();
  }
}

/**
 * Center-crops an image file into a crisp square avatar and converts it to a compact
 * WebP data URL (capped under ~21 KB) suitable for reviewer profile photos.
 */
export async function convertAvatarFileToWebp(file: File): Promise<CompressedWebpImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" is not a supported image file.`);
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('SVG files are not allowed for security. Please choose JPG, PNG, or WebP.');
  }
  if (file.size > MAX_AVATAR_SOURCE_BYTES) {
    throw new Error(`"${file.name}" is larger than 10 MB. Please choose a smaller photo.`);
  }

  const source = await loadImageSource(file);
  try {
    const sizeSteps = [180, 144, 120, 96];
    const qualitySteps = [0.82, 0.72, 0.6, 0.48];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Your browser could not process this image.');
    }

    const minDim = Math.min(source.width, source.height);
    const scaleCover = (target: number) => target / Math.max(1, minDim);

    for (const targetSize of sizeSteps) {
      canvas.width = targetSize;
      canvas.height = targetSize;
      ctx.clearRect(0, 0, targetSize, targetSize);

      const scale = scaleCover(targetSize);
      const drawW = Math.max(targetSize, Math.round(source.width * scale));
      const drawH = Math.max(targetSize, Math.round(source.height * scale));
      const offsetX = Math.round((targetSize - drawW) / 2);
      const offsetY = Math.round((targetSize - drawH) / 2);

      ctx.save();
      ctx.translate(offsetX, offsetY);
      source.draw(ctx, drawW, drawH);
      ctx.restore();

      for (const quality of qualitySteps) {
        const dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith(WEBP_DATA_URL_PREFIX)) {
          throw new Error('This browser does not support automatic WebP conversion. Try Chrome, Edge, or Firefox.');
        }
        if (dataUrl.length <= TARGET_AVATAR_DATA_URL_LENGTH && isSafeAvatarWebpDataUrl(dataUrl)) {
          return {
            dataUrl,
            width: targetSize,
            height: targetSize,
            originalBytes: file.size,
            compressedBytes: estimateBase64Bytes(dataUrl),
            fileName: file.name,
          };
        }
      }
    }

    throw new Error('Could not compress this profile photo small enough. Please choose a simpler photo.');
  } finally {
    source.cleanup();
  }
}
