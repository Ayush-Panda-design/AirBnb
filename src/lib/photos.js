const UNSPLASH = /^https:\/\/(images|plus)\.unsplash\.com\//
// The backend already asks Cloudinary for a size, such as "c_limit,w_1200,f_auto,q_auto/"
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:[^/]*\bw_\d+[^/]*\/)?/

// Asks the photo's website for a copy in the size that is needed, already cut to its shape
// ("4:5"). Other websites can't do that, so their photos stay as they are.
export function resizePhoto(url, width, ratio) {
  if (UNSPLASH.test(url)) {
    const resized = new URL(url)
    resized.searchParams.set("auto", "format") // AVIF or WebP, if the browser knows them
    resized.searchParams.set("w", width)
    resized.searchParams.set("q", 66)
    resized.searchParams.set("cs", "tinysrgb") // leaves out 3 KB of colour data
    if (ratio) {
      resized.searchParams.set("fit", "crop")
      resized.searchParams.set("ar", ratio)
    } else {
      resized.searchParams.set("fit", "max")
    }
    return resized.href
  }
  if (CLOUDINARY.test(url)) {
    const shape = ratio ? `c_fill,ar_${ratio}` : "c_limit"
    return url.replace(CLOUDINARY, `$1${shape},w_${width},f_auto,q_auto/`)
  }
  return url
}

export function photoSet(url, widths, ratio) {
  if (resizePhoto(url, 1) === url) return undefined
  return widths.map((width) => `${resizePhoto(url, width, ratio)} ${width}w`).join(", ")
}

// About 200 bytes with the colours of the photo, to show until the photo is here
export function photoPreview(url, ratio) {
  if (UNSPLASH.test(url)) {
    const preview = new URL(resizePhoto(url, 20, ratio))
    preview.searchParams.delete("auto")
    preview.searchParams.set("fm", "webp")
    preview.searchParams.set("q", 20)
    preview.searchParams.set("cs", "strip")
    return preview.href
  }
  const small = resizePhoto(url, 20, ratio)
  return small === url ? null : small
}
