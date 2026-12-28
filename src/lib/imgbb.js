"use client";

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

export async function uploadToImgBB(file) {
  if (!file) throw new Error("Please choose an image file.");
  if (!file.type?.startsWith("image/")) throw new Error("Only image files are allowed.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Image must be smaller than 8MB.");
  if (!IMGBB_KEY) throw new Error("ImgBB API key is not configured.");

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) {
    throw new Error(data?.error?.message || "Image upload failed. Please try again.");
  }
  return data.data.display_url || data.data.url;
}

export async function uploadManyToImgBB(files) {
  const urls = [];
  for (const file of files) {
    const url = await uploadToImgBB(file);
    urls.push(url);
  }
  return urls;
}
