import { clsx } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

export const NO_AVATAR = "/images/default-profile.svg"

// Tells tailwind-merge about the names that index.css adds, so that "rounded-full" can replace
// "rounded-control"
const twMerge = extendTailwindMerge({
  extend: {
    theme: { radius: ["control", "photo", "panel"], shadow: ["float", "panel"] },
  },
})

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatPrice(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`
}

// "1 stay", "2 stays"
// "01", for counters such as 01 / 05
export const twoDigits = (number) => String(number).padStart(2, "0")

export const count = (number, word) => `${number} ${word}${number === 1 ? "" : "s"}`

// Some places are saved with the country as their town too: "Costa Rica, Costa Rica"
export const placeName = ({ location, country }) =>
  location.toLowerCase().includes(country.toLowerCase()) ? location : `${location}, ${country}`
