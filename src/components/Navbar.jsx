import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Compass, Globe, Heart, Menu, Search, User } from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import Photo from "./Photo"
import SearchModal from "./SearchModal"
import { useSearch } from "../context/SearchContext"
import { useSession } from "../context/SessionContext"
import { useWishlist } from "../context/WishlistContext"
import { NO_AVATAR } from "../lib/utils"

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { filters } = useSearch()
  const { wishlist } = useWishlist()
  const { user, csrfToken } = useSession()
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
            <motion.span whileHover={{ rotate: -8, scale: 1.05 }}>
              <Compass className="h-8 w-8" aria-hidden="true" />
            </motion.span>
            <span className="hidden text-xl font-bold tracking-tight md:inline">
              Wanderlust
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
              asChild
            >
              <a href={user?.isHost ? "/host/dashboard" : "/host/register"}>
                {user?.isHost ? "Host dashboard" : "Become a host"}
              </a>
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
                {user ? (
                  <Photo src={user.image} fallback={NO_AVATAR} alt="" className="h-8 w-8 rounded-full bg-gray-100 object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gray-500 to-gray-700 text-white">
                    <User className="h-4 w-4" />
                  </span>
                )}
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
                    {user ? (
                      <>
                        <p className="truncate px-4 py-3 text-sm font-semibold">{user.name}</p>
                        <MenuLink href="/bookings">Your bookings</MenuLink>
                        <MenuLink href="/profile">Your profile</MenuLink>
                        <MenuLink href={user.isHost ? "/host/dashboard" : "/host/register"}>
                          {user.isHost ? "Host dashboard" : "Become a host"}
                        </MenuLink>
                      </>
                    ) : (
                      <>
                        <MenuLink href="/register" className="font-semibold">
                          Sign up
                        </MenuLink>
                        <MenuLink href="/login">Log in</MenuLink>
                      </>
                    )}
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
                    <MenuLink href="/help">Help Center</MenuLink>
                    {user && (
                      <form method="POST" action="/logout">
                        <input type="hidden" name="_csrf" value={csrfToken} />
                        <button className="block w-full px-4 py-3 text-left text-sm hover:bg-gray-50">
                          Log out
                        </button>
                      </form>
                    )}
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

// These pages belong to the backend, so they are ordinary links
function MenuLink({ href, className = "", children }) {
  return (
    <a href={href} className={`block w-full px-4 py-3 text-left text-sm hover:bg-gray-50 ${className}`}>
      {children}
    </a>
  )
}
