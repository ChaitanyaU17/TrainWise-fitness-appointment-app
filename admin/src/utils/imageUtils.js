export const optimizeImageUrl = (url, width = 500) => {
  if (
    typeof url !== "string" ||
    !url.includes("res.cloudinary.com") ||
    !url.includes("/upload/") ||
    url.includes("f_auto")
  ) {
    return url;
  }

  return url.replace(
    "/upload/",
    `/upload/f_auto,q_auto,w_${width},c_fill,g_auto/`
  );
};
