import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { ArrowLeft, Heart, MapPin, Share, Star, Users } from "lucide-react"
import Reveal from "../components/Reveal"
import Rail from "../components/home/Rail"
import EmptyState from "../components/states/EmptyState"
import ErrorState from "../components/states/ErrorState"
import { Signpost } from "../components/states/Illustrations"
import { BookingPanelSkeleton, StaySkeleton } from "../components/states/Skeletons"
import BookingPanel from "../components/stay/BookingPanel"
import Gallery from "../components/stay/Gallery"
import Host from "../components/stay/Host"
import Reviews from "../components/stay/Reviews"
import StayCard from "../components/stay/StayCard"
import { Button } from "../components/ui/button"
import { useSearch } from "../context/SearchContext"
import { useWishlist } from "../context/WishlistContext"
import { useApi } from "../lib/api"
import { NO_FILTERS } from "../lib/stays"
import { usePageTitle } from "../lib/usePageTitle"
import { cn, count, placeName } from "../lib/utils"

export default function ListingDetail() {
  const { id } = useParams()
  const { state } = useLocation()
  const { data, error, retry } = useApi(`/api/listings/${id}`)
  // The card that was pressed already knows most of it, so the page starts with that
  const card = state?.listing?.id === id ? state.listing : null
  const listing = data?.listing || card
  usePageTitle(listing ? listing.title : error ? "Stay not found" : "Stay")

  if (error?.isMissing) {
    return (
      <div className="shell">
        <EmptyState as="h1" picture={Signpost} title="We can't find this stay" text="Its host may have taken it down, or there is a typo in the address.">
          <Button asChild><Link to="/">See all stays</Link></Button>
        </EmptyState>
      </div>
    )
  }
  if (error && !data) {
    return (
      <div className="shell">
        <ErrorState as="h1" title="We couldn't load this stay" error={error} onRetry={retry}>
          <Button asChild variant="outline"><Link to="/">See all stays</Link></Button>
        </ErrorState>
      </div>
    )
  }
  if (!listing) return <StaySkeleton />
  return <Stay key={id} listing={listing} data={data} />
}

function Stay({ listing, data }) {
  const { host } = listing
  const facts = [
    { icon: Users, text: `Up to ${count(listing.guests, "guest")}` },
    { icon: MapPin, text: placeName(listing) },
  ]

  return (
    <article className="pb-4">
      <div className="shell max-w-7xl pt-5 sm:pt-7">
        <div className="flex items-center justify-between gap-4">
          <BackLink />
          <div className="flex gap-1">
            <ShareButton title={listing.title} />
            <SaveButton id={listing.id} />
          </div>
        </div>
        <header className="mt-3 max-w-4xl">
          <h1 className="type-page">{listing.title}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
            {listing.reviews > 0 && (
              <a href="#reviews" className="flex items-center gap-1.5 rounded-sm text-ink underline-offset-4 hover:underline">
                <Star className="size-4 fill-marigold text-marigold" aria-hidden="true" />
                <span className="font-semibold tabular-nums">{listing.rating}</span>
                ({count(listing.reviews, "review")})
              </a>
            )}
            <span>{placeName(listing)}</span>
          </p>
        </header>
        <div className="recede mt-7"><Gallery photos={listing.images} title={listing.title} /></div>
      </div>

      <div className="shell mt-10 grid max-w-7xl gap-x-16 gap-y-10 sm:mt-14 lg:grid-cols-[minmax(0,1fr)_23.75rem]">
        <div>
          <section aria-labelledby="about-title">
            <Reveal><h2 id="about-title" className="type-section">About this place</h2></Reveal>
            <Reveal as="ul" className="steps mt-5 flex flex-wrap gap-2.5">
              <li className="flex h-10 items-center rounded-full border border-transparent bg-tint px-4 text-[0.9375rem] font-semibold text-accent hover:border-accent">{listing.categoryLabel}</li>
              {facts.map(({ icon: Icon, text }) => (
                <li key={text} className="flex h-10 items-center gap-2 rounded-full border border-transparent bg-mist px-4 text-[0.9375rem] hover:border-field hover:bg-raised">
                  <Icon className="size-4 text-accent" aria-hidden="true" />{text}
                </li>
              ))}
            </Reveal>
            <Reveal as="p" step={2} className="reveal-lines mt-6 max-w-[65ch] whitespace-pre-line break-words text-lg leading-relaxed">{listing.description}</Reveal>
          </section>
          {data && <Host host={host} ratings={data.ratings} />}
        </div>

        <aside id="reserve" aria-label="Book this place" className="relative z-10 scroll-mt-24 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:row-span-2 lg:self-start">
          {data ? <BookingPanel key={listing.id} listing={listing} bookedDates={data.bookedDates} /> : <BookingPanelSkeleton />}
        </aside>

        {data && (
          <section id="reviews" aria-label="Reviews" className={cn("scroll-mt-24 border-t border-line", data.ratings.count > 0 ? "pt-10 sm:pt-12" : "pt-4")}>
            <Reviews listingId={listing.id} ratings={data.ratings} canBook={listing.canBook} />
          </section>
        )}
      </div>

      <SimilarStays listing={listing} />
    </article>
  )
}

function BackLink() {
  const navigate = useNavigate()
  const { key } = useLocation()
  // "default" means that this is the first page of the visit, so there is nothing to go back to
  function handleClick(event) {
    if (key === "default") return
    event.preventDefault()
    navigate(-1)
  }
  return (
    <Link to="/" onClick={handleClick} className="-ml-3 flex h-11 items-center gap-2 rounded-control px-3 text-[0.9375rem] font-semibold transition-colors hover:bg-tint">
      <ArrowLeft className="size-4.5" aria-hidden="true" />
      Back
    </Link>
  )
}

function ShareButton({ title }) {
  async function share() {
    const address = window.location.origin + window.location.pathname
    try {
      // Phones and tablets have their own menu for this
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        return await navigator.share({ title, url: address })
      }
      await navigator.clipboard.writeText(address)
      toast.success("Link copied")
    } catch (error) {
      if (error.name !== "AbortError") toast.error("We couldn't copy the link. You can copy it from the address bar.")
    }
  }
  return <Button variant="ghost" className="px-3.5" onClick={share}><Share className="size-4.5" aria-hidden="true" />Share</Button>
}

function SaveButton({ id }) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const isSaved = isWishlisted(id)
  return (
    <Button variant="ghost" className="px-3.5" aria-pressed={isSaved} onClick={() => toggleWishlist(id)}>
      <Heart key={isSaved} className={cn("size-4.5", isSaved && "animate-pop fill-heart text-heart")} aria-hidden="true" />
      {isSaved ? "Saved" : "Save"}
    </Button>
  )
}

// Other places of the same kind. Without any, the page simply ends earlier.
function SimilarStays({ listing }) {
  const { search } = useSearch()
  const { data } = useApi(`/api/listings?category=${encodeURIComponent(listing.category)}`)
  const others = (data?.listings || []).filter(({ id }) => id !== listing.id).slice(0, 10)
  if (others.length === 0) return null

  return (
    <section aria-labelledby="similar-title" className="pt-14 sm:pt-20">
      <Rail
        isNarrow
        className="mt-6 gap-6 py-2 sm:mt-8"
        start={
          <Reveal className="flex flex-wrap items-baseline gap-x-7 gap-y-1">
            <h2 id="similar-title" className="type-section">More like this</h2>
            <Button variant="link" size="text" onClick={() => search({ ...NO_FILTERS, category: listing.category })}>
              All in {listing.categoryLabel}
            </Button>
          </Reveal>
        }
      >
        {others.map((stay, index) => (
          <li key={stay.id} className="w-[72vw] max-w-[17.25rem] shrink-0 snap-start sm:w-[17.25rem]"><StayCard listing={stay} index={index} /></li>
        ))}
      </Rail>
    </section>
  )
}
