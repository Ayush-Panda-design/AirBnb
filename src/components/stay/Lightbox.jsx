import { useEffect, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, m } from "framer-motion"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { photoSet, resizePhoto } from "../../lib/photos"
import { useReturnFocus } from "../../lib/useReturnFocus"
import { cn, twoDigits } from "../../lib/utils"

const WIDTHS = [800, 1400, 2000, 2600]
const ROUND = "flex size-12 items-center justify-center rounded-full transition-colors hover:bg-white/15 disabled:opacity-0"

// All photos in full, on a dark page. Swipe, press the arrows, or use the arrow keys.
export default function Lightbox({ photos, title, start, onClose }) {
  const [{ index, direction }, setPlace] = useState({ index: start, direction: 0 })
  const thumbs = useRef(null)
  const returnFocus = useReturnFocus()
  const isFirst = index === 0
  const isLast = index === photos.length - 1

  function go(step) {
    const next = index + step
    if (next >= 0 && next < photos.length) setPlace({ index: next, direction: step })
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") go(-1)
    if (event.key === "ArrowRight") go(1)
  }

  useEffect(() => {
    const thumb = thumbs.current?.children[index]
    thumb?.scrollIntoView({ inline: "center", block: "nearest" })
    // The photos next to it are ready before they're asked for
    for (const src of [photos[index + 1], photos[index - 1]]) {
      if (!src) continue
      const image = new Image()
      image.sizes = "100vw"
      image.srcset = photoSet(src, WIDTHS)
    }
  }, [index, photos])

  useEffect(() => {
    for (const src of photos) new Image().src = resizePhoto(src, 160)
  }, [photos])

  return (
    <Dialog.Root open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-backdrop fixed inset-0 z-50 bg-[#041a1a]" />
        <Dialog.Content aria-describedby={undefined} {...returnFocus} onKeyDown={handleKeyDown} className="on-dark dialog-center fixed inset-0 z-50 flex flex-col text-white outline-none">
          <div className="flex h-18 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
            <p className="w-24 pl-2 tabular-nums" aria-live="polite"><span className="sr-only">Photo </span><span key={index} className="inline-block animate-roll-in">{twoDigits(index + 1)}</span> <span className="text-white/70">/ {twoDigits(photos.length)}</span></p>
            <Dialog.Title className="type-title hidden truncate sm:block">{title}</Dialog.Title>
            <div className="flex w-24 justify-end">
              <Dialog.Close className={ROUND}><X className="size-6" aria-hidden="true" /><span className="sr-only">Close</span></Dialog.Close>
            </div>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={direction}>
              <m.img
                key={photos[index]}
                src={resizePhoto(photos[index], 1400)}
                srcSet={photoSet(photos[index], WIDTHS)}
                sizes="100vw"
                alt={`${title}, photo ${index + 1} of ${photos.length}`}
                draggable="false"
                // A small one that is there at once, until the large one has come
                style={{ backgroundImage: `url("${resizePhoto(photos[index], 160)}")` }}
                custom={direction}
                variants={{
                  enter: (step) => ({ x: `${step * 100}%`, opacity: 0.4 }),
                  center: { x: "0%", opacity: 1 },
                  exit: (step) => ({ x: `${step * -100}%`, opacity: 0.4 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ x: { type: "spring", stiffness: 190, damping: 30 }, opacity: { duration: 0.4 } }}
                drag={photos.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                onDragEnd={(event, { offset, velocity }) => {
                  const swipe = offset.x + velocity.x * 0.2
                  if (swipe < -90) go(1)
                  if (swipe > 90) go(-1)
                }}
                className="absolute inset-0 size-full touch-pan-y bg-contain bg-center bg-no-repeat bg-origin-content object-contain sm:px-20"
              />
            </AnimatePresence>
            {photos.length > 1 && (
              <>
                <button type="button" disabled={isFirst} onClick={() => go(-1)} className={cn(ROUND, "absolute left-3 top-1/2 -translate-y-1/2 max-sm:hidden")}>
                  <ChevronLeft className="size-7" aria-hidden="true" /><span className="sr-only">Previous photo</span>
                </button>
                <button type="button" disabled={isLast} onClick={() => go(1)} className={cn(ROUND, "absolute right-3 top-1/2 -translate-y-1/2 max-sm:hidden")}>
                  <ChevronRight className="size-7" aria-hidden="true" /><span className="sr-only">Next photo</span>
                </button>
              </>
            )}
          </div>

          <div className="flex h-28 shrink-0 items-center justify-center px-4">
            {photos.length > 1 && (
              <div ref={thumbs} className="no-scrollbar flex gap-2 overflow-x-auto p-1">
                {photos.map((src, number) => (
                  <button
                    key={src}
                    type="button"
                    aria-current={number === index}
                    onClick={() => setPlace({ index: number, direction: Math.sign(number - index) })}
                    className={cn("h-16 w-20 shrink-0 overflow-hidden rounded-md transition-opacity", number === index ? "ring-2 ring-marigold" : "opacity-55 hover:opacity-100")}
                  >
                    <img src={resizePhoto(src, 160, "5:4")} alt="" className="size-full object-cover" />
                    <span className="sr-only">Photo {number + 1}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
