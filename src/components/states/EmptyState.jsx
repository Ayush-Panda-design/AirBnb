import Reveal from "../Reveal"
import { cn } from "../../lib/utils"

// Says why there is nothing here, and where to go next. "children" are the buttons.
// It builds up once, from the drawing to the buttons, and then stays still.
export default function EmptyState({ picture: Picture, title, text, compact = false, as: Heading = "h2", children, ...props }) {
  return (
    <Reveal
      className={cn(
        "steps mx-auto flex max-w-xl flex-col items-center text-center",
        compact ? "py-4 [&>svg]:h-36" : "py-12 sm:py-16",
      )}
      {...props}
    >
      <Picture />
      <Heading className={cn("type-section", compact ? "mt-4" : "mt-6")}>{title}</Heading>
      <p className="mt-3 max-w-md text-muted">{text}</p>
      {children && <div className={cn("flex flex-wrap justify-center gap-3", compact ? "mt-5" : "mt-7")}>{children}</div>}
    </Reveal>
  )
}
