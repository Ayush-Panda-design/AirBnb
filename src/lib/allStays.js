import { useEffect, useState } from "react"
import { getJson } from "./api"

const MAX_PAGES = 10

let answer = null
let request = null

async function load() {
  const first = await getJson("/api/listings")
  const pages = Math.min(first.totalPages, MAX_PAGES)
  const others = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) => getJson(`/api/listings?page=${index + 2}`)),
  )
  return {
    stays: [first, ...others].flatMap(({ listings }) => listings),
    total: first.total,
    lowestPrice: first.priceRange?.lowest,
    isComplete: first.totalPages <= MAX_PAGES,
  }
}

// Every stay, whatever is being searched for. Only for the parts of the home page that talk about
// all of them, so it waits until the browser has nothing better to do. "undefined" until then,
// and null if it didn't work. Those parts stay away in that case.
export function useAllStays() {
  const [all, setAll] = useState(answer || undefined)

  useEffect(() => {
    if (answer) return
    let isGone = false
    const start = () => {
      request ||= load()
      request.then(
        (data) => {
          answer = data
          if (!isGone) setAll(data)
        },
        () => {
          request = null
          if (!isGone) setAll(null)
        },
      )
    }
    const wait = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 800)
    return () => {
      isGone = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(wait)
      else clearTimeout(wait)
    }
  }, [])

  return all
}

export const countCountries = (stays) => new Set(stays.map(({ country }) => country)).size
