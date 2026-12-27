import { v2 as cloudinary } from "cloudinary";
import "../documents/storage.js"; // sets up Cloudinary

// Menu photos are public, unlike identity documents.
export function uploadMenuImage(file: Buffer) {
  return new Promise<{ imageUrl: string; imageId: string }>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: "reflux/menu", resource_type: "image" },
      (error, result) => error || !result
        ? reject(new Error(error?.message ?? "Upload failed"))
        : resolve({ imageUrl: result.secure_url, imageId: result.public_id }),
    ).end(file);
  });
}

export const deleteMenuImage = (imageId: string) => cloudinary.uploader.destroy(imageId, { invalidate: true });