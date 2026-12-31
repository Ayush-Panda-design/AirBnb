import { useState } from "react"
import { PencilLine, Star } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "../Photo"
import Reveal from "../Reveal"
import EmptyState from "../states/EmptyState"
import ErrorState from "../states/ErrorState"
import { Postcard } from "../states/Illustrations"
import { ReviewsSkeleton } from "../states/Skeletons"
import { Button } from "../ui/button"
import { getJson, useApi } from "../../lib/api"
import { formatDate } from "../../lib/dates"
import { NO_AVATAR, cn, count } from "../../lib/utils"

const PAGE_SIZE = 6 // how many reviews the backend sends at once

export default function Reviews({ listingId, ratings, canBook }) {
  const address = `/api/listings/${listingId}/reviews`
  const { data, error, retry } = useApi(ratings.count > 0 ? address : null)
  const [more, setMore] = useState({ reviews: [], page: 1 })
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const reviews = [...(data?.reviews || []), ...more.reviews]

  async function loadMore() {
    setIsLoadingMore(true)
    try {
      const next = await getJson(`${address}?page=${more.page + 1}`)
      setMore((prev) => ({ reviews: [...prev.reviews, ...next.reviews], page: next.page }))
    } catch (err) {
      toast.error(err.message) // the button is still there to try again
    } finally {
      setIsLoadingMore(false)
    }
  }

  if (ratings.count === 0) {
    return (
      <EmptyState compact as="h2" picture={Postcard} title="No reviews yet" text="Only guests who stayed here can write one, so the first will show up after a stay.">
        {canBook && <Button asChild variant="outline"><a href="#reserve">Be the first to stay</a></Button>}
      </EmptyState>
    )
  }

  return (
    <>
      <h2 className="type-section">What guests say</h2>
      <Breakdown ratings={ratings} />
      {error && <ErrorState compact title="We couldn't load the reviews" error={error} onRetry={retry} />}
      {!data && !error && <ReviewsSkeleton count={Math.min(ratings.count, PAGE_SIZE)} />}

      <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {reviews.map((review) => (
          <Reveal as="li" key={review.id} className="min-w-0">
            <div className="flex items-center gap-3">
              <Avatar src={review.author?.image} fallback={NO_AVATAR} className="size-12" />
              <div className="min-w-0">
                <h3 className="truncate font-semibold leading-snug">{review.author?.name || "Former guest"}</h3>
                <p className="text-sm text-muted">{formatDate(review.createdAt)}{review.isEdited ? " · Edited" : ""}</p>
              </div>
            </div>
            <p className="mt-3 flex gap-0.5" role="img" aria-label={`${review.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={cn("size-4", star <= review.rating ? "fill-marigold text-marigold" : "fill-line text-line")} />
              ))}
            </p>
            <p className="mt-2 whitespace-pre-line break-words">{review.comment}</p>
            {review.isMine && (
              <Button asChild variant="link" size="text">
                <a href={`/listings/${listingId}/reviews/${review.id}/edit`}><PencilLine className="size-4" aria-hidden="true" />Edit your review</a>
              </Button>
            )}
          </Reveal>
        ))}
      </ul>

      {data && more.page < data.totalPages && (
        <Button variant="outline" className="mt-10" onClick={loadMore} isLoading={isLoadingMore}>
          {isLoadingMore ? "Loading" : "Show more reviews"}
        </Button>
      )}
    </>
  )
}

// How often guests gave each number of stars
function Breakdown({ ratings }) {
  return (
    <div className="my-8 grid items-center gap-8 rounded-panel bg-mist p-6 sm:grid-cols-[auto_1fr] sm:gap-12 sm:p-8">
      <div>
        <p className="flex items-center gap-2 text-5xl font-semibold tabular-nums tracking-tight">
          {ratings.average}
          <Star className="size-8 fill-marigold text-marigold" aria-hidden="true" />
        </p>
        <p className="mt-1 text-muted">out of 5, from {count(ratings.count, "review")}</p>
      </div>
      <ul className="space-y-1.5">
        {ratings.stars.map(({ stars, count: number }) => (
          <li key={stars} className="grid grid-cols-[4.25rem_1fr_2rem] items-center gap-3 text-sm">
            <span>{count(stars, "star")}</span>
            <span className="h-2 overflow-hidden rounded-full bg-tint">
              <span className="block h-full rounded-full bg-marigold" style={{ width: `${(number / ratings.count) * 100}%` }} />
            </span>
            <span className="text-right tabular-nums text-muted">{number}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
