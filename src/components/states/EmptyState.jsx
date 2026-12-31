import { cn } from "../../lib/utils"

// Says that there is nothing here yet. "children" are the buttons that lead on from here.
export default function EmptyState({ icon: Icon, title, text, compact = false, children, ...props }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-gray-200 bg-gradient-to-b from-white to-rose-50 px-6 text-center",
        compact ? "py-8" : "min-h-[45vh] py-12",
      )}
      {...props}
    >
      <div className="relative mb-5 h-24 w-36" aria-hidden="true">
        <span className="absolute left-2 top-4 h-16 w-16 -rotate-12 rounded-2xl border border-gray-200 bg-white" />
        <span className="absolute right-2 top-4 h-16 w-16 rotate-12 rounded-2xl border border-gray-200 bg-white" />
        <span className="absolute inset-x-9 top-0 flex h-[84px] items-center justify-center rounded-2xl border border-gray-200 bg-white text-airbnb shadow-lg">
          <Icon className="h-8 w-8" strokeWidth={1.75} />
        </span>
      </div>
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-md text-gray-500">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}
