import { v2 as cloudinary } from "cloudinary";
import { env } from "../../config/env.js";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

// "authenticated" files can't be opened without a signed link.
export function uploadPrivate(file: Buffer) {
  return new Promise<{ publicId: string; format: string }>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: "reflux/documents", type: "authenticated", resource_type: "image" },
      (error, result) => error || !result
        ? reject(new Error(error?.message ?? "Upload failed"))
        : resolve({ publicId: result.public_id, format: result.format }),
    ).end(file);
  });
}

export const deletePrivate = (publicId: string) =>
  cloudinary.uploader.destroy(publicId, { type: "authenticated", resource_type: "image", invalidate: true });

// A link that stops working after 5 minutes.
export const temporaryLink = (publicId: string, format: string) =>
  cloudinary.utils.private_download_url(publicId, format, {
    type: "authenticated", resource_type: "image", expires_at: Math.floor(Date.now() / 1000) + 300,
  });