import { useState } from "react"
import { Heart } from "lucide-react"
import { useWishlist } from "../../context/WishlistContext"
import { cn } from "../../lib/utils"

// Saves a stay. The heart only jumps when someone presses it, not when the page loads.
export default function HeartButton({ id, title, className }) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const [presses, setPresses] = useState(0)
  const isSaved = isWishlisted(id)

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      onClick={() => {
        setPresses(presses + 1)
        toggleWishlist(id)
      }}
      className={cn("on-dark flex size-11 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-90", className)}
    >
      <span key={presses} className="relative">
        {presses > 0 && isSaved && (
          <span aria-hidden="true" className="absolute -inset-2 animate-[ring_0.55s_var(--ease-settle)_both] rounded-full border-2 border-heart" />
        )}
        <Heart
          aria-hidden="true"
          strokeWidth={1.75}
          className={cn(
            "size-6.5 text-white drop-shadow-[0_1px_3px_rgb(6_43_42/0.55)]",
            isSaved ? "fill-heart" : "fill-lagoon-deep/40",
            presses > 0 && isSaved && "animate-pop",
          )}
        />
      </span>
      <span className="sr-only">Save {title}</span>
    </button>
  )
}
