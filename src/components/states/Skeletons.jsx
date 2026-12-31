import { cn } from "../../lib/utils"

// Grey shapes with the same sizes as the real content, so that nothing moves when it arrives.
// The shimmer is .skeleton in index.css.

function Block({ className }) {
  return <span className={cn("skeleton block rounded-xl", className)} />
}

// As high as one line of the text around it
function Line({ className }) {
  return (
    <span className="flex h-[1lh] items-center">
      <span className={cn("skeleton h-[0.75em] rounded-full", className)} />
    </span>
  )
}

function Loading({ label, className, children }) {
  return (
    <div role="status" aria-label={label} className={className}>
      <div aria-hidden="true" className="contents">
        {children}
      </div>
    </div>
  )
}

function PropertyCardSkeleton() {
  return (
    <div>
      <Block className="mb-3 aspect-square rounded-2xl" />
      <div className="text-[15px]">
        <Line className="w-3/5" />
        <Line className="w-4/5" />
        <div className="mt-1">
          <Line className="w-2/5" />
        </div>
      </div>
    </div>
  )
}

// "className" is the grid that the real cards use
export function PropertyCardsSkeleton({ count, className }) {
  return (
    <Loading label="Loading stays" className={className}>
      {Array.from({ length: count }, (_, index) => (
        <PropertyCardSkeleton key={index} />
      ))}
    </Loading>
  )
}

export function CategoriesSkeleton() {
  return (
    <Loading label="Loading categories" className="flex gap-1">
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="flex min-w-[72px] shrink-0 flex-col items-center gap-1.5 px-3 pb-2 pt-1 text-xs"
        >
          <Block className="h-6 w-6 rounded-lg" />
          <Line className="w-12" />
        </div>
      ))}
    </Loading>
  )
}

export function PropertyDetailsSkeleton() {
  return (
    <Loading label="Loading this stay" className="mx-auto max-w-[1120px] px-6 py-6 lg:px-10">
      <div className="mb-4 text-sm">
        <Line className="w-32" />
      </div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1">
          <Block className="mb-2 h-[22px] w-20 rounded-full" />
          <div className="text-2xl tracking-tight sm:text-[26px]">
            <Line className="w-3/5" />
          </div>
          <div className="mt-2 text-sm">
            <Line className="w-2/5" />
          </div>
        </div>
        <div className="flex h-10 items-center gap-6 px-4 text-sm">
          <Line className="w-16" />
          <Line className="w-16" />
        </div>
      </div>
      <Block className="mb-10 h-64 rounded-2xl md:h-[420px]" />
      <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="flex items-start justify-between border-b border-gray-200 pb-6">
            <div className="flex-1">
              <div className="text-xl">
                <Line className="w-2/5" />
              </div>
              <div className="mt-1">
                <Line className="w-1/4" />
              </div>
            </div>
            <Block className="h-12 w-12 rounded-full" />
          </div>
          <div className="py-8 leading-7">
            <Line className="w-full" />
            <Line className="w-full" />
            <Line className="w-3/5" />
          </div>
        </div>
        <div className="self-start rounded-2xl border border-gray-200 p-6 shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
          <div className="mb-6 text-[22px]">
            <Line className="w-2/5" />
          </div>
          <Block className="mb-4 h-28" />
          <Block className="mb-4 h-12 rounded-lg" />
          <div className="mb-6 text-sm lg:h-10">
            <Line className="mx-auto w-3/5" />
          </div>
        </div>
      </div>
    </Loading>
  )
}

export function ReviewsSkeleton({ count }) {
  return (
    <Loading label="Loading reviews" className="grid gap-8 sm:grid-cols-2">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="flex items-center gap-3">
            <Block className="h-10 w-10 rounded-full" />
            <div className="flex-1">
              <Line className="w-1/2" />
              <div className="text-sm">
                <Line className="w-1/3" />
              </div>
            </div>
          </div>
          <div className="mt-3 leading-6">
            <Line className="w-20" />
            <Line className="w-full" />
            <Line className="w-3/5" />
          </div>
        </div>
      ))}
    </Loading>
  )
}
