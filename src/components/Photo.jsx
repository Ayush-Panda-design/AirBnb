import { useEffect, useState } from "react"
import noPhoto from "../assets/no-photo.svg"
import { photoPreview, photoSet, resizePhoto } from "../lib/photos"
import { cn } from "../lib/utils"

// A photo that fills its place, so nothing on the page moves when it arrives. First come its
// colours, then the photo itself, or a drawing if it can't be loaded.
//   ratio  - the shape to ask for, such as "4:5"
//   widths - the sizes to offer, and "sizes" says how wide the photo is on the page
//   isFirst - it's the first thing people see, so it shouldn't wait
//   onReady - called once it's there, or can't be loaded
export default function Photo({
  src, alt, className, imgClassName, ratio, widths = [360, 640, 960], sizes = "100vw", isFirst = false, imgRef, onReady,
}) {
  const [loaded, setLoaded] = useState(null)
  const [failed, setFailed] = useState(null)
  const isBroken = failed === src
  const isReady = loaded === src || isBroken
  const preview = photoPreview(src, ratio)

  useEffect(() => {
    if (isReady) onReady?.()
  }, [isReady, onReady])

  // A photo that the browser still has is there right away, without fading in
  function checkCache(img) {
    if (img?.complete && img.naturalWidth > 0 && loaded !== src && !isBroken) setLoaded(src)
    if (typeof imgRef === "function") imgRef(img)
    else if (imgRef) imgRef.current = img
  }

  return (
    <span className={cn("relative block overflow-hidden bg-tint", !isReady && !preview && "skeleton", className)}>
      {!isReady && preview && (
        <span
          aria-hidden="true"
          className="absolute -inset-4 bg-cover bg-center blur-lg"
          style={{ backgroundImage: `url("${preview}")` }}
        />
      )}
      <img
        key={src}
        ref={checkCache}
        src={isBroken ? noPhoto : resizePhoto(src, widths.at(-1), ratio)}
        srcSet={isBroken ? undefined : photoSet(src, widths, ratio)}
        sizes={sizes}
        alt={isBroken ? `${alt || "Photo"} (this photo couldn't be loaded)` : alt}
        loading={isFirst ? "eager" : "lazy"}
        fetchPriority={isFirst ? "high" : undefined}
        decoding="async"
        draggable="false"
        onLoad={() => setLoaded(src)}
        onError={() => setFailed(src)}
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity duration-500",
          !isReady && "opacity-0",
          imgClassName,
        )}
      />
    </span>
  )
}

// Someone's profile picture
export function Avatar({ src, fallback, className }) {
  const [failed, setFailed] = useState(false)
  return (
    <img
      src={failed || !src ? fallback : resizePhoto(src, 160, "1:1")}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("shrink-0 rounded-full bg-tint object-cover", className)}
    />
  )
}
