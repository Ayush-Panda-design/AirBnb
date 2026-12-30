import { useEffect, useState } from "react"

// Asks the backend for data. The addresses are on this website, and vercel.json passes them on,
// so the login cookie works like on any other page.
export async function getJson(path, options) {
  const response = await fetch(path, options)
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error || "The server could not be reached. Please try again.")
  }
  return data
}

// Loads one address and loads it again when it changes. Keeps showing the old data meanwhile.
export function useApi(path, { delay = 0 } = {}) {
  const [result, setResult] = useState({ path: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const data = await getJson(path, { signal: controller.signal })
        setResult({ path, data, error: null })
      } catch (error) {
        if (!controller.signal.aborted) setResult({ path, data: null, error })
      }
    }, delay)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [path, delay])

  return { ...result, isLoading: result.path !== path }
}
