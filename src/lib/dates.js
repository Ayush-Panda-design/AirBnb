const DAY = 24 * 60 * 60 * 1000

// The backend's rules for a stay (utils/bookingRules.js over there)
export const MAX_NIGHTS = 90
export const MAX_DAYS_AHEAD = 365

// Dates are text such as "2027-01-05", without a time
export const addDays = (date, days) =>
  new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10)

export const countNights = (checkIn, checkOut) =>
  checkIn && checkOut ? Math.max(0, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / DAY)) : 0

// The website runs on Indian time, like the backend
export const today = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10)

const format = (date, options) =>
  new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC", ...options })

export const formatDate = (date) => format(date, { day: "numeric", month: "short", year: "numeric" })
export const formatDay = (date) => format(date, { day: "numeric", month: "short" })
export const formatMonth = (date) => format(date, { month: "long", year: "numeric" })
export const formatFullDate = (date) =>
  format(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })

// "5–8 Jan" or "30 Jan – 2 Feb"
export function formatStay(checkIn, checkOut) {
  if (checkIn.slice(0, 7) === checkOut.slice(0, 7)) {
    return `${Number(checkIn.slice(8))}–${formatDay(checkOut)}`
  }
  return `${formatDay(checkIn)} – ${formatDay(checkOut)}`
}

// "Jan 1–3" or "Jan 30 – Feb 1", for small labels
export function formatStayShort(checkIn, checkOut) {
  const month = (date) => format(date, { month: "short" })
  const [from, to] = [checkIn, checkOut].map((date) => Number(date.slice(8)))
  return month(checkIn) === month(checkOut) ? `${month(checkIn)} ${from}–${to}` : `${month(checkIn)} ${from} – ${month(checkOut)} ${to}`
}

export const monthOf = (date) => `${date.slice(0, 7)}-01`

export function addMonths(date, months) {
  const moved = new Date(`${date.slice(0, 7)}-01`)
  moved.setUTCMonth(moved.getUTCMonth() + months)
  return moved.toISOString().slice(0, 10)
}

// The days of a month in rows of seven, starting on Sunday. Days of other months are null.
export function weeksOf(month) {
  const first = new Date(month)
  const days = Array(first.getUTCDay()).fill(null)
  for (let day = month; day.slice(0, 7) === month.slice(0, 7); day = addDays(day, 1)) days.push(day)
  while (days.length % 7) days.push(null)
  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7))
}
