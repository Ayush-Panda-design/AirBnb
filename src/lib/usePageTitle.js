import { useEffect } from "react"

const HOME_TITLE = document.title

// The name of the page in the browser's tab, and what screen readers say after a click
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Wanderlust` : HOME_TITLE
  }, [title])
}
