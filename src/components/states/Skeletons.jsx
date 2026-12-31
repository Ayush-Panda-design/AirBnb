import { cn } from "../../lib/utils"

// Quiet shapes with the same sizes as the real content, so that nothing moves when it arrives.
// The shimmer is .skeleton in index.css.

export function Block({ className }) {
  return <span className={cn("skeleton block rounded-control", className)} />
}

// As high as one line of the text around it
export function Line({ className }) {
  return (
    <span className="flex h-[1lh] items-center">
      <span className={cn("skeleton h-[0.7em] rounded-full", className)} />
    </span>
  )
}

export function Loading({ label, className, children }) {
  return (
    <div role="status" aria-label={label} className={className}>
      <div aria-hidden="true" className="contents">{children}</div>
    </div>
  )
}

// "className" is the grid that the real cards use
export function StayCardsSkeleton({ count, className }) {
  return (
    <Loading label="Loading stays" className={className}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Block className="aspect-square rounded-photo sm:aspect-[4/5]" />
          <div className="mt-4 leading-snug"><Line className="w-3/4" /></div>
          <div className="mt-1 text-[0.9375rem]"><Line className="w-1/2" /></div>
          <div className="mt-2"><Line className="w-1/3" /></div>
        </div>
      ))}
    </Loading>
  )
}

export function BookingPanelSkeleton() {
  return (
    <Loading label="Loading the free dates" className="rounded-panel border border-line p-6 shadow-float">
      <div className="text-2xl"><Line className="w-2/5" /></div>
      <Block className="mt-5 h-16" />
      <Block className="mt-3 h-16" />
      <Block className="mt-4 h-13" />
      <div className="mt-4 text-sm"><Line className="mx-auto w-3/5" /></div>
    </Loading>
  )
}

export function StaySkeleton() {
  return (
    <Loading label="Loading this stay" className="shell max-w-7xl pt-6 sm:pt-8">
      <div className="text-sm"><Line className="w-28" /></div>
      <div className="type-page mt-5"><Line className="w-3/5" /></div>
      <div className="mt-3"><Line className="w-2/5" /></div>
      <Block className="mt-7 aspect-[4/3] rounded-photo max-md:-mx-[clamp(1.25rem,0.6rem+2.8vw,4rem)] max-md:rounded-none md:aspect-auto md:h-[clamp(24rem,46vw,38rem)]" />
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:gap-16">
        <div>
          <div className="type-section"><Line className="w-2/5" /></div>
          <div className="mt-5 leading-7">
            <Line className="w-full" />
            <Line className="w-full" />
            <Line className="w-3/5" />
          </div>
        </div>
        <BookingPanelSkeleton />
      </div>
    </Loading>
  )
}

export function ReviewsSkeleton({ count }) {
  return (
    <Loading label="Loading reviews" className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="flex items-center gap-3">
            <Block className="size-12 rounded-full" />
            <div className="flex-1">
              <Line className="w-1/2" />
              <div className="text-sm"><Line className="w-1/3" /></div>
            </div>
          </div>
          <div className="mt-4">
            <Line className="w-full" />
            <Line className="w-full" />
            <Line className="w-3/5" />
          </div>
        </div>
      ))}
    </Loading>
  )
}
