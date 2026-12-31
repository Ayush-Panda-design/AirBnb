import { useSyncExternalStore } from "react"

// Light or dark. Without a choice it follows the device, also when that changes in the evening.
// The backend's pages read the same choice, in public/js/theme.js over there.
const STORAGE_KEY = "wanderlust-theme"
const device = window.matchMedia("(prefers-color-scheme: dark)")
const listeners = new Set()
let choice = readChoice()

function readChoice() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === "light" || saved === "dark" ? saved : "device"
  } catch {
    return "device"
  }
}

function apply() {
  const isDark = choice === "dark" || (choice === "device" && device.matches)
  document.documentElement.dataset.theme = isDark ? "dark" : "light"
  document.querySelector("meta[name=theme-color]").content = isDark ? "#0b1a1a" : "#ffffff"
  for (const listener of listeners) listener()
}

function readAgain() {
  choice = readChoice()
  apply()
}

apply()
device.addEventListener("change", apply)
window.addEventListener("storage", readAgain) // changed in another tab
window.addEventListener("pageshow", readAgain) // changed on another page, before going back here

export function chooseTheme(next) {
  choice = next
  try {
    if (next === "device") localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // The browser doesn't allow it, so the choice only counts for this page
  }
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (document.startViewTransition && !isCalm) document.startViewTransition(apply)
  else apply()
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTheme() {
  return {
    choice: useSyncExternalStore(subscribe, () => choice),
    isDark: useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark"),
  }
}
