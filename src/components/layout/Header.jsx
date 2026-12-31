import { lazy, Suspense, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Heart, Search } from "lucide-react"
import AccountMenu from "./AccountMenu"
import { Logo, LogoMark } from "./Logo"
import { ThemeButton } from "./ThemeSwitch"
import { useHeader } from "../../context/HeaderContext"
import { useSearch } from "../../context/SearchContext"
import { useSession } from "../../context/SessionContext"
import { useWishlist } from "../../context/WishlistContext"
import { formatStay } from "../../lib/dates"
import { cn, count } from "../../lib/utils"

const SearchDialog = lazy(() => import("../search/SearchDialog"))

export default function Header() {
  const { hero } = useHeader()
  const { user } = useSession()
  const { wishlist } = useWishlist()
  const { pathname } = useLocation()
  const isLight = hero.photo // white letters, straight on the photo

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-(--header-height) border-b transition-[background-color,border-color,color] duration-300 [view-transition-name:site-header]",
        isLight ? "on-dark border-transparent text-white" : "border-line bg-surface",
      )}
    >
      <a href="#content" className="absolute left-4 top-3 z-10 -translate-y-20 rounded-control bg-marigold px-4 py-2 font-semibold text-night focus:translate-y-0">
        Skip to the content
      </a>
      <div className="shell flex h-full items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
        <Link to="/" className="shrink-0 justify-self-start rounded-control" aria-label="Wanderlust, home">
          <Logo className={cn(!hero.search && "max-lg:hidden")} />
          {!hero.search && <LogoMark className="lg:hidden" />}
        </Link>

        <SearchPill isHidden={hero.search} />

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <HeaderLink href={user?.isHost ? "/host/dashboard" : "/host/register"} isLight={isLight} className="hidden px-4 text-[0.9375rem] font-semibold lg:flex">
            {user?.isHost ? "Host dashboard" : "Become a host"}
          </HeaderLink>
          <ThemeButton className={cn("hidden sm:flex", isLight ? "hover:bg-white/12" : "hover:bg-tint")} />
          <Link
            to="/wishlist"
            aria-current={pathname === "/wishlist" ? "page" : undefined}
            className={cn(
              "relative hidden size-11 items-center justify-center rounded-full transition-colors sm:flex",
              isLight ? "hover:bg-white/12" : "hover:bg-tint aria-[current]:bg-tint",
            )}
          >
            <Heart className={cn("size-5", pathname === "/wishlist" && "fill-heart text-heart")} aria-hidden="true" />
            <span className="sr-only">Wishlist, {count(wishlist.length, "stay")}</span>
            {wishlist.length > 0 && (
              <span key={wishlist.length} aria-hidden="true" className="absolute right-0 top-0.5 flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-marigold px-1 text-xs font-bold tabular-nums text-night">
                {wishlist.length}
              </span>
            )}
          </Link>
          <AccountMenu isLight={isLight} />
        </div>
      </div>
    </header>
  )
}

function HeaderLink({ isLight, className, ...props }) {
  return (
    <a className={cn("h-11 items-center whitespace-nowrap rounded-full transition-colors", isLight ? "hover:bg-white/12" : "hover:bg-tint", className)} {...props} />
  )
}

// Shows the current search, and opens it
function SearchPill({ isHidden }) {
  const [open, setOpen] = useState(false)
  const { filters } = useSearch()
  const { query, checkIn, checkOut, guests } = filters
  const parts = [checkIn && checkOut && formatStay(checkIn, checkOut), guests > 1 && count(guests, "guest")].filter(Boolean)

  return (
    <div className={cn("flex min-w-0 justify-center transition-[opacity,transform,visibility] duration-300 max-lg:flex-1", isHidden && "invisible -translate-y-2 opacity-0")}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="flex h-12 w-full min-w-0 max-w-md items-center gap-3 rounded-full border border-line bg-raised pl-5 pr-1.5 text-left text-ink transition-[border-color,box-shadow] hover:border-accent hover:shadow-float lg:w-[24rem]"
      >
        <span className="min-w-0 flex-1 truncate text-[0.9375rem]">
          <span className="font-semibold">{query.trim() || "Where to?"}</span>
          <span className="text-muted">
            {parts.length > 0 ? ` · ${parts.join(" · ")}` : <span className="max-sm:hidden"> · Any dates</span>}
          </span>
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
          <Search className="size-4" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span className="sr-only">Change the search</span>
      </button>
      {open && (
        <Suspense>
          <SearchDialog open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </div>
  )
}
