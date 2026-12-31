import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

const WishlistContext = createContext(null)
const STORAGE_KEY = "airbnb-wishlist" // the old name, so that saved stays aren't lost

function readWishlist() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    // Leaves out the numbers of the old sample listings
    return saved ? JSON.parse(saved).filter((id) => /^[0-9a-f]{24}$/.test(id)) : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(readWishlist)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist))
    } catch {
      // The browser doesn't allow it, for example in some private windows
    }
  }, [wishlist])

  const value = useMemo(() => {
    const undo = { label: "Undo", onClick: () => setWishlist(wishlist) }
    return {
      wishlist,
      isWishlisted: (id) => wishlist.includes(id),
      toggleWishlist: (id) => {
        const isSaved = wishlist.includes(id)
        setWishlist(isSaved ? wishlist.filter((item) => item !== id) : [...wishlist, id])
        if (isSaved) toast("Removed from your wishlist", { id: "wishlist", action: undo })
        else toast.success("Saved to your wishlist", { id: "wishlist", action: null })
      },
      clearWishlist: () => {
        setWishlist([])
        toast("Your wishlist is empty again", { id: "wishlist", action: undo })
      },
    }
  }, [wishlist])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) throw new Error("useWishlist must be used within WishlistProvider")
  return context
}
