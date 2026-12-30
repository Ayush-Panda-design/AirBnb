import { createContext, useContext, useMemo, useState } from "react"

const SearchContext = createContext(null)

const defaultFilters = {
  query: "",
  category: "All",
  priceRange: null, // every price
  guests: 1,
  checkIn: "",
  checkOut: "",
  sortBy: "featured",
  viewMode: "grid",
}

export function SearchProvider({ children }) {
  const [filters, setFilters] = useState(defaultFilters)

  const value = useMemo(
    () => ({
      filters,
      setFilters,
      updateFilter: (key, value) =>
        setFilters((prev) => ({ ...prev, [key]: value })),
      resetFilters: () => setFilters(defaultFilters),
    }),
    [filters],
  )

  return (
    <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
  )
}

export function useSearch() {
  const context = useContext(SearchContext)
  if (!context) {
    throw new Error("useSearch must be used within SearchProvider")
  }
  return context
}
