import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export const NO_AVATAR = "/images/default-profile.svg"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatPrice(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`
}
