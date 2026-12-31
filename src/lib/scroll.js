import { useEffect, useLayoutEffect } from "react"
import { useLocation, useNavigationType } from "react-router-dom"
import { pageIsReady } from "./morph"

export function scrollToPlace(id) {
  // After React has put the change on the page
  requestAnimationFrame(() => {
    const place = document.getElementById(id)
    if (!place) return
    // Racing past everything in between would be a blur, so a long way is a fade instead
    const isFar = Math.abs(place.getBoundingClientRect().top) > window.innerHeight * 2
    if (!isFar || !document.startViewTransition || isCalm()) return place.scrollIntoView()
    document.startViewTransition(() => place.scrollIntoView({ behavior: "instant" })).ready.catch(() => {})
  })
}

const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Someone who opens a link to a search wants to see what it found. After a reload, the browser
// goes back to where the page was.
function goToResults() {
  if (performance.getEntriesByType("navigation")[0]?.type !== "navigate") return
  requestAnimationFrame(() => document.getElementById("stays")?.scrollIntoView({ behavior: "instant" }))
}

const places = new Map() // how far down each visited page was
let currentKey = null
let currentY = 0

// New pages start at the top, and going back returns to the same spot
export function useScrollMemory() {
  const { key, pathname, search, state } = useLocation()
  const type = useNavigationType()

  useEffect(() => {
    history.scrollRestoration = "manual"
    const remember = () => { currentY = window.scrollY }
    const letBrowser = () => { history.scrollRestoration = "auto" } // for a reload
    window.addEventListener("scroll", remember, { passive: true })
    window.addEventListener("pagehide", letBrowser)
    return () => {
      window.removeEventListener("scroll", remember)
      window.removeEventListener("pagehide", letBrowser)
    }
  }, [])

  useLayoutEffect(() => {
    if (currentKey === key) return
    if (currentKey) places.set(currentKey, currentY)
    const isFirstPage = currentKey === null
    currentKey = key
    pageIsReady()
    // Filters rewrite the address without leaving the page
    if (isFirstPage && pathname === "/" && search) goToResults()
    if (isFirstPage || type === "REPLACE") return
    if (state?.goTo && type === "PUSH") return scrollToPlace(state.goTo)
    window.scrollTo({ top: type === "POP" ? places.get(key) || 0 : 0, behavior: "instant" })
  }, [key, pathname, search, state, type])
}
