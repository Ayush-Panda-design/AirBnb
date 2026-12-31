import { useEffect, useState } from "react"

// Asks the backend for data. The addresses are on this website, and vercel.json passes them on,
// so the login cookie works like on any other page.
export async function getJson(path, options) {
  const response = await fetch(path, options).catch((error) => {
    if (error.name === "AbortError") throw error // the answer isn't needed any more
    throw Object.assign(
      new Error("You seem to be offline. Check your internet connection and try again."),
      { isOffline: true },
    )
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    const message = data?.error || "The server didn't answer. It may be starting up, so please try again in a moment."
    // The backend answers 400 or 404 if there is no such page. Asking again wouldn't change that.
    throw Object.assign(new Error(message), { isMissing: [400, 404].includes(response.status) })
  }
  return data
}

// The last answers. Going back to a page shows them at once, at the place where you were,
// while the page asks the backend again.
const answers = new Map()

function remember(path, data) {
  answers.delete(path)
  answers.set(path, data)
  if (answers.size > 40) answers.delete(answers.keys().next().value)
}

// Loads one address, and loads it again when it changes or after retry().
// "data" stays the last data that arrived, also while loading and after an error, so look at
// isLoading and error too. Nothing is loaded while the address is null.
export function useApi(path, { delay = 0 } = {}) {
  const [attempt, setAttempt] = useState(1)
  const [result, setResult] = useState(() => ({
    path: answers.has(path) ? path : null,
    attempt: answers.has(path) ? 1 : 0,
    data: answers.get(path) || null,
    error: null,
  }))

  useEffect(() => {
    if (path === null) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const data = await getJson(path, { signal: controller.signal })
        remember(path, data)
        setResult({ path, attempt, data, error: null })
      } catch (error) {
        if (!controller.signal.aborted) setResult(({ data }) => ({ path, attempt, data, error }))
      }
    }, delay)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [path, delay, attempt])

  const isLoading = path !== null && (result.path !== path || result.attempt !== attempt)
  return {
    path: result.path,
    data: result.data,
    error: isLoading ? null : result.error,
    isLoading,
    retry: () => setAttempt((number) => number + 1),
  }
}
