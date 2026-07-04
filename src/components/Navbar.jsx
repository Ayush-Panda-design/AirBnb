import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Globe, Heart, Menu, Search, User } from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import SearchModal from "./SearchModal"
import { useSearch } from "../context/SearchContext"
import { useWishlist } from "../context/WishlistContext"

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { filters } = useSearch()
  const { wishlist } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === "/"

  const searchLabel =
    filters.query ||
    (filters.checkIn && filters.checkOut
      ? `${filters.checkIn} → ${filters.checkOut}`
      : "Anywhere")

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-4 px-6 py-4 lg:px-10">
          <Link to="/" className="flex shrink-0 items-center gap-1.5 text-airbnb">
            <motion.svg
              whileHover={{ rotate: -8, scale: 1.05 }}
              viewBox="0 0 32 32"
              className="h-8 w-8 fill-current"
              aria-hidden="true"
            >
              <path d="M16 1c2 0 3.5.8 4.7 2.1 2.4 2.6 2.2 6.6-.4 10.3L16 19.3l-4.3-5.9C9.1 9.7 8.9 5.7 11.3 3.1 12.5 1.8 14 1 16 1zm0 2.2c-1.2 0-2.1.5-2.9 1.3-1.7 1.8-1.6 4.6.4 7.4L16 15.5l2.5-3.6c2-2.8 2.1-5.6.4-7.4-.8-.8-1.7-1.3-2.9-1.3zM8.5 14.8c1.1 0 2.3.4 3.5 1.1L16 19.3l4-3.4c1.2-.7 2.4-1.1 3.5-1.1 3.3 0 6 2.7 6 6s-2.7 6-6 6c-1.1 0-2.3-.4-3.5-1.1L16 22.3l-4 3.4c-1.2.7-2.4 1.1-3.5 1.1-3.3 0-6-2.7-6-6s2.7-6 6-6zm0 2.2c-2.1 0-3.8 1.7-3.8 3.8s1.7 3.8 3.8 3.8c.7 0 1.4-.2 2.1-.7L14.2 21l-3.6-3c-.7-.5-1.4-.7-2.1-.7zm15 0c-.7 0-1.4.2-2.1.7L17.8 21l3.6 3c.7.5 1.4.7 2.1.7 2.1 0 3.8-1.7 3.8-3.8s-1.7-3.8-3.8-3.8z" />
            </motion.svg>
            <span className="hidden text-xl font-bold tracking-tight md:inline">
              airbnb
            </span>
          </Link>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSearchOpen(true)}
            className="hidden min-w-0 max-w-[420px] flex-1 items-center justify-between rounded-full border border-gray-200 bg-white py-2 pl-6 pr-2 shadow-sm transition hover:shadow-md md:flex"
          >
            <div className="flex min-w-0 items-center gap-3 text-sm">
              <span className="truncate font-semibold">{searchLabel}</span>
              <span className="h-5 w-px bg-gray-300" />
              <span className="truncate text-gray-500">
                {filters.guests} guest{filters.guests > 1 ? "s" : ""}
              </span>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-airbnb text-white">
              <Search className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </motion.button>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              className="hidden rounded-full lg:inline-flex"
              onClick={() => navigate("/")}
            >
              Airbnb your home
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full"
              onClick={() => navigate("/wishlist")}
              aria-label="Wishlist"
            >
              <Heart className="h-4 w-4" />
              {wishlist.length > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 min-w-5 justify-center px-1 text-[10px]">
                  {wishlist.length}
                </Badge>
              )}
            </Button>

            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Language">
              <Globe className="h-4 w-4" />
            </Button>

            <div className="relative">
              <button
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-3 rounded-full border border-gray-300 py-1.5 pl-3 pr-1.5 transition hover:shadow-md"
                aria-label="User menu"
              >
                <Menu className="h-4 w-4" />
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gray-500 to-gray-700 text-white">
                  <User className="h-4 w-4" />
                </span>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl"
                  >
                    <button className="block w-full px-4 py-3 text-left text-sm font-semibold hover:bg-gray-50">
                      Sign up
                    </button>
                    <button className="block w-full px-4 py-3 text-left text-sm hover:bg-gray-50">
                      Log in
                    </button>
                    <div className="my-2 border-t border-gray-200" />
                    <button
                      className="block w-full px-4 py-3 text-left text-sm hover:bg-gray-50"
                      onClick={() => {
                        setMenuOpen(false)
                        navigate("/wishlist")
                      }}
                    >
                      Wishlists
                    </button>
                    <button className="block w-full px-4 py-3 text-left text-sm hover:bg-gray-50">
                      Help Center
                    </button>
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 px-6 py-3 md:hidden">
          <button
            onClick={() => setSearchOpen(true)}
            className="flex w-full items-center rounded-full border border-gray-300 bg-white py-2.5 pl-4 pr-2 shadow-sm"
          >
            <Search className="mr-2 h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">{searchLabel}</span>
          </button>
        </div>

        {isHome && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-airbnb/40 to-transparent" />
        )}
      </header>

      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  )
}
