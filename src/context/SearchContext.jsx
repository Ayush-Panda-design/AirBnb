import { createContext, useContext, useMemo, useState } from "react"
import { useLocation, useNavigate, useNavigationType } from "react-router-dom"
import { NO_FILTERS, readSearchParams, toPageSearch } from "../lib/stays"
import { scrollToPlace } from "../lib/scroll"

const SearchContext = createContext(null)

export function SearchProvider({ children }) {
  // The address of the page can already have a search in it
  const [filters, setFilters] = useState(() => readSearchParams(window.location.search))
  const navigate = useNavigate()
  const { pathname, search: address, key } = useLocation()
  const type = useNavigationType()

  // A link, or going back, can bring another search. "REPLACE" is the home page itself, which
  // keeps the address up to date.
  const [seenKey, setSeenKey] = useState(key)
  if (key !== seenKey) {
    setSeenKey(key)
    if (pathname === "/" && type !== "REPLACE") setFilters(readSearchParams(address))
  }

  const value = useMemo(
    () => ({
      filters,
      updateFilters: (changes) => setFilters((prev) => ({ ...prev, ...changes })),
      // Sorting and the map aren't filters, so they stay
      resetFilters: () => setFilters((prev) => ({ ...prev, ...NO_FILTERS })),
      // Changes the search and goes to the results, from any page
      search: (changes) => {
        const next = { ...filters, ...changes }
        if (pathname !== "/") return navigate({ pathname: "/", search: toPageSearch(next) }, { state: { goTo: "stays" } })
        setFilters(next)
        scrollToPlace("stays")
      },
    }),
    [filters, navigate, pathname],
  )

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export function useSearch() {
  const context = useContext(SearchContext)
  if (!context) throw new Error("useSearch must be used within SearchProvider")
  return context
}
