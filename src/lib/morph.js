import { flushSync } from "react-dom"

// Opening a stay lets its photo grow from the card into the next page, in browsers that can do
// that. Everywhere else the page just changes.
const NAME = "stay-photo"
let showNextPage = null
let openedAt = -Infinity

export function openWithMorph(photo, openPage) {
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (!document.startViewTransition || !photo || isCalm) return openPage()

  openedAt = performance.now()
  // A stay's own page already has a photo with this name, which has to give it up first
  document.documentElement.dataset.morph = ""
  photo.style.viewTransitionName = NAME
  const transition = document.startViewTransition(() => {
    photo.style.viewTransitionName = ""
    delete document.documentElement.dataset.morph
    return new Promise((resolve) => {
      showNextPage = resolve
      flushSync(openPage)
      setTimeout(resolve, 600) // never keep someone waiting for a drawing
    })
  })
  transition.finished.catch(() => {})
  transition.ready.catch(() => {})
}

// Whether the page that is starting now was opened like this. The first page of a visit never was.
export const cameWithMorph = (key) => key !== "default" && performance.now() - openedAt < 1500

// The next page calls this when it is on the screen
export function pageIsReady() {
  showNextPage?.()
  showNextPage = null
}
