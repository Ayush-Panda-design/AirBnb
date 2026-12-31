import { useEffect, useRef, useState } from "react"
import { useMediaQuery } from "../../lib/useMediaQuery"
import { cn } from "../../lib/utils"

const SECONDS_TO_WAKE = 4.6
const TALL = "(max-aspect-ratio: 3/4)" // index.html has the same rule for the first photo

const files = (name, sizes) =>
  sizes.map((size) => `/media/${name}-${size}.avif ${size.replace("tall-", "")}w`).join(", ")

// Someone who saves data, or has a small phone, gets the photo without the moving parts
const isLight = () => navigator.connection?.saveData || navigator.deviceMemory < 2

// A photo in which it gets evening: it starts in the last light of the day, and then its lamps go
// on. lib/livingPhoto.js draws that. Without it, or for people who asked their device for less
// movement, it is simply the photo.
//   name   - "village" or "house"
//   focus  - what stays in view when the photo is cut, like object-position, from 0 to 1
//   light  - a ref with how many lamps are on, from 0 to 1. Without it they go on by themselves
//   isOn   - false stops all movement
export default function LivingPhoto({ name, focus, tallFocus = [0.5, 0.5], light, isOn = true, isFirst = false, onAwake, className }) {
  const canvas = useRef(null)
  const img = useRef(null)
  const isCalm = useMediaQuery("(prefers-reduced-motion: reduce)")
  const isTall = useMediaQuery(TALL)
  const [src, setSrc] = useState(null) // the file that the browser chose
  const [state, setState] = useState("asleep") // then "alive", or "plain" if the device can't
  const running = useRef(isOn)
  const [x, y] = isTall ? tallFocus : focus

  useEffect(() => {
    running.current = isOn
  }, [isOn])

  // The photo can be there before React is
  useEffect(() => {
    if (img.current.complete && img.current.naturalWidth) setSrc(img.current.currentSrc)
  }, [])

  const awake = useRef(onAwake)
  useEffect(() => {
    if (!src || isCalm) return
    if (isLight()) {
      setState("plain")
      awake.current?.()
      return
    }

    const element = canvas.current
    let photo = null
    let isGone = false
    let isSeen = true
    let frame = 0
    let last = 0
    let seconds = 0
    let lit = 0
    let lastMove = 0
    let isOdd = false

    function draw(now) {
      frame = requestAnimationFrame(draw)
      if (!running.current) {
        last = 0
        return
      }
      // Half as many pictures are enough while nothing happens fast
      const isBusy = now - lastMove < 1500 || (lit > 0 && lit < 1)
      isOdd = !isOdd
      if (!isBusy && isOdd) return
      const passed = last ? Math.min((now - last) / 1000, 0.1) : 0
      last = now
      seconds += passed
      lit = light ? light.current : Math.min(1, lit + passed / SECONDS_TO_WAKE)
      photo.draw(seconds, light ? lit : 1 - (1 - lit) ** 1.6)
    }
    const update = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (photo && isSeen && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const move = (event) => {
      if (event.pointerType !== "mouse" || !photo) return
      lastMove = event.timeStamp
      const box = element.getBoundingClientRect()
      photo.point((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, true)
    }
    const leave = () => photo?.point(0.5, 0.5, false)

    const watcher = new IntersectionObserver(([{ isIntersecting }]) => {
      isSeen = isIntersecting
      update()
    })
    const resizer = new ResizeObserver(() => photo?.resize())

    import("../../lib/livingPhoto")
      .then(({ createLivingPhoto }) => createLivingPhoto(element, src, name, { isTall: src.includes("-tall-"), focus: [x, y] }))
      .then((made) => {
        if (isGone) return made.destroy()
        photo = made
        photo.draw(0, light ? light.current : 0)
        watcher.observe(element)
        resizer.observe(element)
        document.addEventListener("visibilitychange", update)
        window.addEventListener("pointermove", move, { passive: true })
        document.documentElement.addEventListener("pointerleave", leave)
        element.addEventListener("webglcontextlost", () => setState("plain"), { once: true })
        setState("alive")
        awake.current?.()
        update()
      })
      .catch(() => {
        if (isGone) return
        setState("plain")
        awake.current?.()
      })

    return () => {
      isGone = true
      cancelAnimationFrame(frame)
      watcher.disconnect()
      resizer.disconnect()
      document.removeEventListener("visibilitychange", update)
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
    }
  }, [src, isCalm, name, light, x, y])

  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-lagoon-deep", className)} aria-hidden="true">
      <picture>
        <source media={TALL} type="image/avif" srcSet={files(name, ["tall-720", "tall-1080"])} sizes="100vw" />
        <source type="image/avif" srcSet={files(name, ["1280", "1920", "2800"])} sizes="100vw" />
        <img
          ref={img}
          src={`/media/${name}-1920.webp`}
          alt=""
          loading={isFirst ? "eager" : "lazy"}
          fetchPriority={isFirst ? "high" : undefined}
          decoding="async"
          onLoad={(event) => setSrc(event.currentTarget.currentSrc)}
          style={{ objectPosition: `${x * 100}% ${y * 100}%` }}
          className={cn("size-full scale-[1.035] object-cover", !isCalm && "transition-[filter] duration-[2.4s]", !isCalm && state === "asleep" && "[filter:saturate(0.55)_brightness(0.62)]")}
        />
      </picture>
      {!isCalm && (
        <canvas
          key={src} // a canvas that was used once can't start over
          ref={canvas}
          className={cn("absolute inset-0 size-full transition-opacity duration-700", state === "alive" ? "opacity-100" : "opacity-0")}
        />
      )}
    </div>
  )
}
