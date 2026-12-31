import { Link, useLocation } from "react-router-dom"
import { Logo } from "./Logo"
import { useSession } from "../../context/SessionContext"
import { cn } from "../../lib/utils"

const FOR_HOSTS = [
  { label: "Host dashboard", href: "/host/dashboard" },
  { label: "Your listings", href: "/host/listings" },
  { label: "Add a listing", href: "/listings/new" },
]
const FOR_GUESTS = [{ label: "Become a host", href: "/host/register" }]

// "to" is a page of this website, and "href" one of the backend's
const getColumns = (isHost) => [
  {
    title: "Stay",
    links: [
      { label: "All stays", to: "/", state: { goTo: "stays" } },
      { label: "Lowest price first", to: "/?sort=price-asc", state: { goTo: "stays" } },
      { label: "Your wishlist", to: "/wishlist" },
      { label: "Your bookings", href: "/bookings" },
    ],
  },
  {
    title: "Host",
    links: [...(isHost ? FOR_HOSTS : FOR_GUESTS), { label: "How hosting works", href: "/help#hosting" }],
  },
  {
    title: "Wanderlust",
    links: [
      { label: "Help Center", href: "/help" },
      { label: "Your profile", href: "/profile" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
]

const LINK = "inline-flex min-h-9 items-center text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline"

export default function Footer() {
  const { user } = useSession()
  const { pathname } = useLocation()
  return (
    // The last scene of the home page goes over into it
    <footer className={cn("on-dark bg-lagoon-deep text-white", pathname !== "/" && "mt-24 sm:mt-32")}>
      <div className="shell grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-white/75">
            Places to stay, booked with the people who host them.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {getColumns(user?.isHost).map(({ title, links }) => (
            <div key={title}>
              <h2 className="mb-3 font-semibold">{title}</h2>
              <ul>
                {links.map(({ label, to, state, href }) => (
                  <li key={label}>
                    {to ? <Link to={to} state={state} className={LINK}>{label}</Link> : <a href={href} className={LINK}>{label}</a>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-white/15 py-6 text-sm text-white/70">
        <p>© {new Date().getFullYear()} Wanderlust, a student project</p>
        <p>In English, with prices in Indian rupees (₹)</p>
      </div>
    </footer>
  )
}
