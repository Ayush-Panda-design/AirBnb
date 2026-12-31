import { MAX_DAYS_AHEAD, addDays, formatStay, today } from "./dates"
import { count, formatPrice } from "./utils"

export const MAX_GUESTS = 16

export const NO_FILTERS = {
  query: "",
  category: "All",
  priceRange: null, // every price
  minRating: "", // also stays without reviews
  guests: 1,
  checkIn: "",
  checkOut: "",
}

export const SORTS = [
  { value: "featured", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
]

export const RATINGS = [
  { value: "", label: "Any" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "4.5", label: "4.5+" },
]

// The filters as the backend knows them. The address of this website uses the same names.
export function toSearchParams(filters, page = 1) {
  const params = new URLSearchParams()
  const [minPrice, maxPrice] = filters.priceRange || []
  const values = {
    location: filters.query.trim(),
    category: filters.category === "All" ? "" : filters.category,
    minPrice,
    maxPrice,
    minRating: filters.minRating,
    guests: filters.guests > 1 ? filters.guests : "",
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    sort: filters.sortBy === "featured" ? "" : filters.sortBy,
    page: page > 1 ? page : "",
  }
  for (const [name, value] of Object.entries(values)) {
    if (value !== "" && value !== undefined) params.set(name, value)
  }
  return params
}

// What stands behind the "?" of the home page: the filters, and whether the map is open
export function toPageSearch(filters) {
  const params = toSearchParams(filters)
  if (filters.viewMode === "map") params.set("view", "map")
  return params.size > 0 ? `?${params}` : ""
}

export const toSearchUrl = (filters, page) => `/api/listings?${toSearchParams(filters, page)}`

// The other way around, for a link that someone saved or shared
export function readSearchParams(search) {
  const params = new URLSearchParams(search)
  const get = (name) => params.get(name) || ""
  const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))

  const [lowest, highest] = [Number(get("minPrice")), Number(get("maxPrice"))]
  const guests = Number(get("guests"))
  let [checkIn, checkOut] = [get("checkIn"), get("checkOut")]
  const areDates =
    isDay(checkIn) && isDay(checkOut) && checkIn >= today() && checkOut > checkIn &&
    checkIn <= addDays(today(), MAX_DAYS_AHEAD)
  if (!areDates) checkIn = checkOut = ""

  return {
    query: get("location").slice(0, 100),
    category: get("category") || "All",
    priceRange: highest > 0 && lowest >= 0 && lowest <= highest ? [lowest, highest] : null,
    minRating: RATINGS.some(({ value }) => value === get("minRating")) ? get("minRating") : "",
    guests: Number.isInteger(guests) && guests >= 1 && guests <= MAX_GUESTS ? guests : 1,
    checkIn,
    checkOut,
    sortBy: SORTS.some(({ value }) => value === get("sort")) ? get("sort") : "featured",
    viewMode: get("view") === "map" ? "map" : "grid",
  }
}

// What someone has filtered by, in words, and what to change to take each one away
export function describeFilters(filters, categoryLabel) {
  const { query, category, priceRange, minRating, guests, checkIn, checkOut } = filters
  return [
    query.trim() && { key: "query", label: query.trim(), without: { query: "" } },
    category !== "All" && { key: "category", label: categoryLabel || category, without: { category: "All" } },
    checkIn && checkOut && {
      key: "dates",
      label: formatStay(checkIn, checkOut),
      without: { checkIn: "", checkOut: "" },
    },
    guests > 1 && { key: "guests", label: count(guests, "guest"), without: { guests: 1 } },
    priceRange && {
      key: "price",
      label: `${formatPrice(priceRange[0])} – ${formatPrice(priceRange[1])}`,
      without: { priceRange: null },
    },
    minRating && { key: "rating", label: `Rated ${minRating} or more`, without: { minRating: "" } },
  ].filter(Boolean)
}
