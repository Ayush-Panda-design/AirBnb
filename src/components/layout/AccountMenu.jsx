import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  CalendarDays, CircleHelp, Heart, House, Inbox, LayoutDashboard, List, LogIn, LogOut, Menu, Plus, Search, User, UserPlus,
} from "lucide-react"
import { Avatar } from "../Photo"
import { ThemeChoice } from "./ThemeSwitch"
import { Popover } from "../ui/popover"
import { useSession } from "../../context/SessionContext"
import { NO_AVATAR, cn } from "../../lib/utils"

const ITEM =
  "flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-[0.9375rem] transition-colors hover:bg-tint focus-visible:bg-tint"

export default function AccountMenu({ isLight }) {
  const [open, setOpen] = useState(false)
  const { user, csrfToken } = useSession()
  const { key } = useLocation()
  const root = useRef(null)
  const list = useRef(null)

  useEffect(() => setOpen(false), [key])

  // The arrow keys walk through the menu
  function handleKeyDown(event) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    if (!open) return setOpen(true)
    const items = [...list.current.querySelectorAll("a, button")]
    const index = items.indexOf(document.activeElement)
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key]
    items[next].focus()
  }

  return (
    <div ref={root} className="relative" onKeyDown={handleKeyDown}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="account-menu"
        className={cn(
          "flex h-12 items-center gap-2.5 rounded-full border py-1 pl-4 pr-1.5 transition-colors",
          isLight ? "border-white/45 hover:bg-white/12" : "border-line hover:border-accent hover:bg-tint",
        )}
      >
        <Menu className="size-4.5" aria-hidden="true" />
        {user ? (
          <Avatar src={user.image} fallback={NO_AVATAR} className="size-9" />
        ) : (
          <span className={cn("flex size-9 items-center justify-center rounded-full", isLight ? "bg-white/18" : "bg-primary text-on-primary")}>
            <User className="size-4.5" aria-hidden="true" />
          </span>
        )}
        <span className="sr-only">{user ? `Menu of ${user.name}` : "Menu"}</span>
      </button>

      <Popover open={open} onClose={() => setOpen(false)} anchor={root} id="account-menu" className="right-0 top-[calc(100%+0.625rem)] max-h-[calc(100dvh-6rem)] w-72 origin-top-right overflow-y-auto p-2">
        <nav ref={list} aria-label="Your account">
          {user ? (
            <>
              <div className="flex items-center gap-3 px-3 pb-3 pt-2">
                <Avatar src={user.image} fallback={NO_AVATAR} className="size-11" />
                <div className="min-w-0">
                  <p className="truncate font-semibold leading-snug">{user.name}</p>
                  <p className="truncate text-sm text-muted">@{user.username}</p>
                </div>
              </div>
              <MenuLink href="/bookings" icon={CalendarDays}>Your bookings</MenuLink>
              <WishlistLink />
              <MenuLink href="/profile" icon={User}>Profile</MenuLink>
              <Divider />
              {user.isHost ? (
                <>
                  <MenuLink href="/host/dashboard" icon={LayoutDashboard}>Host dashboard</MenuLink>
                  <MenuLink href="/host/bookings" icon={Inbox}>Reservations</MenuLink>
                  <MenuLink href="/host/listings" icon={List}>Your listings</MenuLink>
                  <MenuLink href="/listings/new" icon={Plus}>Add a listing</MenuLink>
                </>
              ) : (
                <MenuLink href="/host/register" icon={House}>Become a host</MenuLink>
              )}
              <CommonLinks />
              <Divider />
              <ThemeChoice />
              <Divider />
              <form method="POST" action="/logout">
                <input type="hidden" name="_csrf" value={csrfToken} />
                <button className={ITEM}>
                  <LogOut className="size-4.5 text-muted" aria-hidden="true" />
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <MenuLink href="/login" icon={LogIn}><span className="font-semibold">Log in</span></MenuLink>
              <MenuLink href="/register" icon={UserPlus}>Create an account</MenuLink>
              <Divider />
              <WishlistLink />
              <MenuLink href="/host/register" icon={House}>Become a host</MenuLink>
              <CommonLinks />
              <Divider />
              <ThemeChoice />
            </>
          )}
        </nav>
      </Popover>
    </div>
  )
}

const Divider = () => <hr className="mx-3 my-2 border-line" />

// These pages belong to the backend, so they are ordinary links
function MenuLink({ href, icon: Icon, children }) {
  return (
    <a href={href} className={ITEM}>
      <Icon className="size-4.5 text-muted" aria-hidden="true" />
      {children}
    </a>
  )
}

function WishlistLink() {
  return (
    <Link to="/wishlist" className={ITEM}>
      <Heart className="size-4.5 text-muted" aria-hidden="true" />
      Wishlist
    </Link>
  )
}

function CommonLinks() {
  return (
    <>
      <Link to="/" state={{ goTo: "stays" }} className={ITEM}>
        <Search className="size-4.5 text-muted" aria-hidden="true" />
        Find a place
      </Link>
      <MenuLink href="/help" icon={CircleHelp}>Help Center</MenuLink>
    </>
  )
}
