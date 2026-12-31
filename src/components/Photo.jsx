import { useState } from "react"
import noPhoto from "../assets/no-photo.svg"
import { cn } from "../lib/utils"

// A photo that shimmers until it has loaded, and shows a drawing if it can't be loaded
export default function Photo({ src, alt, className, fallback = noPhoto, ...props }) {
  const [loaded, setLoaded] = useState(null)
  const [failed, setFailed] = useState(null)

  return (
    <img
      {...props}
      src={failed === src ? fallback : src}
      alt={alt}
      className={cn(loaded !== src && failed !== src && "skeleton", className)}
      onLoad={() => setLoaded(src)}
      onError={() => setFailed(src)}
    />
  )
}
