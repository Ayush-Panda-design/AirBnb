import { Link } from "react-router-dom"
import EmptyState from "../components/states/EmptyState"
import ErrorState from "../components/states/ErrorState"
import { Balloon, Signpost } from "../components/states/Illustrations"
import { StayCardsSkeleton } from "../components/states/Skeletons"
import StayCard, { STAY_GRID } from "../components/stay/StayCard"
import { Button } from "../components/ui/button"
import { useWishlist } from "../context/WishlistContext"
import { useApi } from "../lib/api"
import { count } from "../lib/utils"
import { usePageTitle } from "../lib/usePageTitle"

export default function Wishlist() {
  usePageTitle("Your wishlist")
  const { wishlist, clearWishlist } = useWishlist()
  const { data, error, isLoading, retry } = useApi(`/api/listings/saved?ids=${wishlist.join(",")}`)
  const saved = (data?.listings || []).filter((listing) => wishlist.includes(listing.id))

  function renderStays() {
    if (wishlist.length === 0) {
      return (
        <EmptyState
          picture={Balloon}
          title="Nothing saved yet"
          text="Press the heart on a place you like, and it waits for you here. You don't need an account for it."
        >
          <Button asChild><Link to="/" state={{ goTo: "stays" }}>Look around</Link></Button>
        </EmptyState>
      )
    }
    if (error) {
      return (
        <ErrorState
          title="We couldn't load your wishlist"
          error={error}
          onRetry={retry}
        />
      )
    }
    if (saved.length > 0) {
      return (
        <div className={STAY_GRID}>
          {saved.map((listing, index) => <StayCard key={listing.id} listing={listing} index={index} />)}
        </div>
      )
    }
    if (isLoading) return <StayCardsSkeleton count={Math.min(wishlist.length, 8)} className={STAY_GRID} />
    return (
      <EmptyState
        picture={Signpost}
        title="These stays are gone"
        text="The places you saved aren't on Wanderlust any more. There are others to discover."
      >
        <Button asChild><Link to="/" onClick={clearWishlist}>Find other stays</Link></Button>
      </EmptyState>
    )
  }

  let summary = "Saved in this browser"
  if (error) summary = "Your stays are still saved in this browser"
  else if (saved.length > 0) summary = `${count(saved.length, "stay")}, saved in this browser`

  return (
    <div className="shell pt-10 sm:pt-14">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="type-page">Your wishlist</h1>
          <p className="mt-2 text-muted" aria-live="polite">{summary}</p>
        </div>
        {saved.length > 0 && <Button variant="outline" size="sm" onClick={clearWishlist}>Remove all</Button>}
      </div>
      {renderStays()}
    </div>
  )
}
