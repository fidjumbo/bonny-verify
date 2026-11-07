import { supabase } from "../config/supabase.js";

export async function uploadFile({
  bucket,
  filePath,
  file,
}) {
  if (!file?.buffer) {
    throw new Error("No file provided for upload.");
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }

  const result = {
    path: data.path,
    bucket,
  };

  // Only public buckets should return permanent public URLs.
  const publicBuckets = [
    "profile-images",
    "public-cvs",
    "opportunity-media",
    "event-videos",
    "job-media",
  ];

  if (publicBuckets.includes(bucket)) {
    const { data: publicData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    result.url = publicData.publicUrl;
  }

  return result;
}

export async function deleteFile({ bucket, filePath }) {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([filePath]);

  if (error) {
    throw new Error(`File deletion failed: ${error.message}`);
  }

  return true;
}