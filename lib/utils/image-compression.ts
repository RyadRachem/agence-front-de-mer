'use client';

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

/**
 * Compress and resize an image file before upload.
 * - Max dimensions: 1600x1600 (default)
 * - Quality: 0.8 (default)
 * - Output format: WebP if supported, JPEG fallback
 */
export async function compressImage(
  file: File,
  options: CompressOptions = {}
): Promise<File> {
  const {
    maxWidth = 1600,
    maxHeight = 1600,
    quality = 0.8,
  } = options;

  // Skip compression for small files (< 200KB) and non-image files
  if (file.size < 200 * 1024 || !file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      
      let { width, height } = img;

      // Calculate new dimensions maintaining aspect ratio
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas 2D context not available'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      // Detect WebP support
      const supportsWebP = canvas
        .toDataURL('image/webp')
        .startsWith('data:image/webp');
      
      const mimeType = supportsWebP ? 'image/webp' : 'image/jpeg';
      const extension = supportsWebP ? '.webp' : '.jpg';

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Échec de la compression'));
            return;
          }

          // Create new file with appropriate extension
          const baseName = file.name.replace(/\.[^.]+$/, '');
          const compressedFile = new File(
            [blob],
            `${baseName}${extension}`,
            { type: mimeType, lastModified: Date.now() }
          );

          resolve(compressedFile);
        },
        mimeType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('Impossible de charger l\'image'));
    };

    img.src = URL.createObjectURL(file);
  });
}

/**
 * Upload a compressed file to Cloudinary using a signed upload.
 * Gets the signature from the server, then uploads directly to Cloudinary.
 */
export async function uploadToCloudinary(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url: string; publicId: string }> {
  // 1. Get upload signature from server
  const sigRes = await fetch('/api/cloudinary/sign', { method: 'POST' });
  if (!sigRes.ok) {
    throw new Error('Impossible d\'obtenir la signature d\'upload');
  }
  const { timestamp, signature, cloudName, apiKey, folder } = await sigRes.json();

  // 2. Upload to Cloudinary
  const formData = new FormData();
  formData.append('file', file);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('api_key', apiKey);
  formData.append('folder', folder);

  const xhr = new XMLHttpRequest();
  
  return new Promise((resolve, reject) => {
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText);
        resolve({
          url: data.secure_url,
          publicId: data.public_id,
        });
      } else {
        reject(new Error(`Upload échoué (${xhr.status})`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Erreur réseau lors de l\'upload'));
    });

    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
    xhr.send(formData);
  });
}
