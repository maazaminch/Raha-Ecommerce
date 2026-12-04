export function getProductMediaUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const url = new URL(path, new URL(apiUrl).origin);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Product media URL must use HTTP or HTTPS");
  }

  return url.toString();
}

export function isVideoMedia(path) {
  return /\.(mp4|webm)(?:[?#].*)?$/i.test(path);
}
