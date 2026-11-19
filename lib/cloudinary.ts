import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** Generate a signed upload signature for client-side upload */
export function getUploadSignature(): {
  timestamp: number;
  signature: string;
  cloudName: string;
  apiKey: string;
  folder: string;
} {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'front-de-mer';
  
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    timestamp,
    signature,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    folder,
  };
}

/** Delete a single image from Cloudinary by public_id */
export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Failed to delete Cloudinary image ${publicId}:`, error);
  }
}

/** Delete multiple images from Cloudinary */
export async function deleteCloudinaryImages(publicIds: string[]): Promise<void> {
  if (publicIds.length === 0) return;
  
  const deletePromises = publicIds.map((id) => deleteCloudinaryImage(id));
  await Promise.allSettled(deletePromises);
}
