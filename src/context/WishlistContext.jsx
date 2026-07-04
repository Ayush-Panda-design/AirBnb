import { createContext, useContext, useEffect, useMemo, useState } from "react"

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("airbnb-wishlist")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem("airbnb-wishlist", JSON.stringify(wishlist))
  }, [wishlist])

  const value = useMemo(
    () => ({
      wishlist,
      isWishlisted: (id) => wishlist.includes(id),
      toggleWishlist: (id) => {
        setWishlist((prev) =>
          prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        )
      },
      clearWishlist: () => setWishlist([]),
    }),
    [wishlist],
  )

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider")
  }
  return context
}
