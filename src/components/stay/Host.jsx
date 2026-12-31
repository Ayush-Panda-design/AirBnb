import { useState } from "react"
import { CalendarDays, Star } from "lucide-react"
import { Avatar } from "../Photo"
import Reveal from "../Reveal"
import { Dialog, DialogContent } from "../ui/dialog"
import SlidingArrow from "../ui/sliding-arrow"
import { formatMonth } from "../../lib/dates"
import { NO_AVATAR, count } from "../../lib/utils"

// Who someone will stay with. Pressing it opens everything that the host has told about themselves.
export default function Host({ host, ratings }) {
  const [isOpen, setIsOpen] = useState(false)
  if (!host) return null
  return (
    <section aria-labelledby="host-title" className="mt-10 border-t border-line pt-8 sm:mt-12 sm:pt-10">
      <Reveal className="steps">
        <button type="button" aria-haspopup="dialog" onClick={() => setIsOpen(true)} className="group -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-4 rounded-panel p-3 text-left transition-colors duration-300 hover:bg-mist">
          <span className="steps-grow relative shrink-0 rounded-full">
            <span className="absolute -inset-1 scale-90 rounded-full border-2 border-marigold opacity-0 transition-[scale,opacity] duration-500 ease-settle group-hover:scale-100 group-hover:opacity-100" />
            <Avatar src={host.image} fallback={NO_AVATAR} className="size-16" />
          </span>
          <span className="min-w-0 flex-1">
            <span id="host-title" role="heading" aria-level="2" className="type-title block">Hosted by {host.name}</span>
            <span className="block text-muted">On Wanderlust since {formatMonth(host.joinedAt)}</span>
          </span>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-accent transition-[background-color,border-color,color] duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
            <SlidingArrow className="size-4.5" />
          </span>
        </button>
      </Reveal>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent shape="sheet" title="Your host">
          <div className="steps" data-seen="">
            <Avatar src={host.image} fallback={NO_AVATAR} className="steps-grow size-28" />
            <p className="type-section mt-5">{host.name}</p>
            <ul className="mt-5 space-y-3">
              <li className="flex items-center gap-3"><CalendarDays className="size-5 text-accent" aria-hidden="true" />On Wanderlust since {formatMonth(host.joinedAt)}</li>
              {ratings.count > 0 && (
                <li className="flex items-center gap-3"><Star className="size-5 fill-marigold text-marigold" aria-hidden="true" />This place: {ratings.average} out of 5, from {count(ratings.count, "review")}</li>
              )}
            </ul>
            <p className="mt-6 whitespace-pre-line break-words border-t border-line pt-6 leading-relaxed">
              {host.bio || <span className="text-muted">{host.name} hasn&apos;t written anything about themselves yet.</span>}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
