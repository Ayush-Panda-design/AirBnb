import { LoaderCircle } from "lucide-react"

// For places without a skeleton of their own
export default function PageLoader({ text = "Loading…" }) {
  return (
    <div
      role="status"
      className="flex min-h-[70vh] flex-col items-center justify-center gap-3 rounded-3xl border border-gray-200 bg-gray-50 text-gray-500"
    >
      <LoaderCircle className="h-8 w-8 animate-spin text-airbnb" aria-hidden="true" />
      {text}
    </div>
  )
}
