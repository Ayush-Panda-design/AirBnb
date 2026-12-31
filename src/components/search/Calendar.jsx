import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  MAX_DAYS_AHEAD, MAX_NIGHTS, addDays, addMonths, countNights, formatDay, formatFullDate, formatMonth, monthOf,
  today, weeksOf,
} from "../../lib/dates"
import { useMediaQuery } from "../../lib/useMediaQuery"
import { cn, count } from "../../lib/utils"

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

// Picks a check-in and a check-out day. "booked" are the stays of other guests, and the rules
// are the same as the backend's, so a stay that can't be booked can't be picked either.
// Arrow keys move by day and week, Page Up and Page Down by month.
export default function Calendar({ checkIn, checkOut, booked = [], onChange, monthCount }) {
  const isWide = useMediaQuery("(min-width: 46rem)")
  const shown = monthCount || (isWide ? 2 : 1)
  const firstDay = today()
  const lastDay = addDays(firstDay, MAX_DAYS_AHEAD)

  const [month, setMonth] = useState(monthOf(checkIn || firstDay))
  const [hovered, setHovered] = useState(null)
  const [focused, setFocused] = useState(checkIn || firstDay)
  const moveFocus = useRef(false)
  const grid = useRef(null)

  const isPickingEnd = Boolean(checkIn && !checkOut)
  const isBooked = (day) => booked.some((stay) => day >= stay.checkIn && day < stay.checkOut)
  const canStart = (day) => day >= firstDay && day <= lastDay && !isBooked(day)

  // A stay can't run into the next guest's stay
  const nextStay = booked.map((stay) => stay.checkIn).filter((day) => day > checkIn).sort()[0]
  const longest = checkIn && addDays(checkIn, MAX_NIGHTS)
  const lastEnd = nextStay && nextStay < longest ? nextStay : longest
  const canEnd = (day) => isPickingEnd && day > checkIn && day <= lastEnd
  const isFree = (day) => canStart(day) || canEnd(day)

  const end = checkOut || (isPickingEnd && canEnd(hovered) ? hovered : null)

  function pick(day) {
    if (!isFree(day)) return
    if (canEnd(day)) onChange({ checkIn, checkOut: day })
    else onChange({ checkIn: day, checkOut: "" })
    setHovered(null)
    setFocused(day)
  }

  const lastMonth = monthOf(addDays(lastDay, MAX_NIGHTS))
  const canGoBack = month > monthOf(firstDay)
  const canGoOn = addMonths(month, shown - 1) < lastMonth

  function handleKeyDown(event) {
    const weekday = new Date(focused).getUTCDay()
    const target = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -weekday),
      End: () => addDays(focused, 6 - weekday),
      PageUp: () => addDays(focused, -28),
      PageDown: () => addDays(focused, 28),
    }[event.key]?.()
    if (!target) return
    event.preventDefault()
    const day = target < firstDay ? firstDay : target > addDays(lastDay, MAX_NIGHTS) ? focused : target
    if (monthOf(day) < month) setMonth(monthOf(day))
    if (monthOf(day) > addMonths(month, shown - 1)) setMonth(addMonths(monthOf(day), 1 - shown))
    moveFocus.current = true
    setFocused(day)
    if (isPickingEnd) setHovered(day)
  }

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    grid.current?.querySelector(`[data-day="${focused}"]`)?.focus()
  }, [focused, month])

  // The day that Tab goes to has to be on the page
  const isShown = (day) => day && monthOf(day) >= month && monthOf(day) <= addMonths(month, shown - 1)
  const tabDay = isShown(focused) ? focused : month < firstDay ? firstDay : month

  let hint = "Choose your check-in day"
  if (isPickingEnd) hint = `Check-in ${formatDay(checkIn)}. Now choose your check-out day.`
  if (checkIn && checkOut) {
    hint = `${count(countNights(checkIn, checkOut), "night")}, ${formatDay(checkIn)} to ${formatDay(checkOut)}`
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4 pb-4">
        <p className="text-[0.9375rem] font-semibold" aria-live="polite">{hint}</p>
        <button
          type="button"
          className="min-h-9 shrink-0 text-sm font-semibold text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent disabled:invisible"
          disabled={!checkIn}
          onClick={() => onChange({ checkIn: "", checkOut: "" })}
        >
          Clear dates
        </button>
      </div>

      <div className="relative flex items-start justify-center gap-10" ref={grid} onMouseLeave={() => setHovered(null)}>
        <MonthButton label="Earlier months" icon={ChevronLeft} className="left-0" disabled={!canGoBack} onClick={() => setMonth(addMonths(month, -1))} />
        <MonthButton label="Later months" icon={ChevronRight} className="right-0" disabled={!canGoOn} onClick={() => setMonth(addMonths(month, 1))} />

        {Array.from({ length: shown }, (_, index) => addMonths(month, index)).map((shownMonth) => (
          <table key={shownMonth} role="grid" aria-label={formatMonth(shownMonth)} className="w-full max-w-[21rem] table-fixed border-separate border-spacing-y-0.5" onKeyDown={handleKeyDown}>
            <caption className="h-11 pt-2 text-center font-semibold">{formatMonth(shownMonth)}</caption>
            <thead>
              <tr>
                {WEEKDAYS.map((name) => (
                  <th key={name} scope="col" abbr={name} className="h-9 text-xs font-medium text-muted">{name.slice(0, 2)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeksOf(shownMonth).map((week, row) => (
                <tr key={row}>
                  {week.map((day, column) => day ? (
                    <Day
                      key={day}
                      day={day}
                      isStart={day === checkIn}
                      isEnd={day === end}
                      isBetween={Boolean(end) && day > checkIn && day < end}
                      hasEnd={Boolean(end)}
                      isToday={day === firstDay}
                      isBooked={isBooked(day)}
                      isFree={isFree(day)}
                      isTabStop={day === tabDay}
                      onPick={pick}
                      onHover={isPickingEnd ? setHovered : undefined}
                      onFocus={setFocused}
                    />
                  ) : <td key={`${row}-${column}`} />)}
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </div>
  )
}

function MonthButton({ label, icon: Icon, className, ...props }) {
  return (
    <button
      type="button"
      className={cn("absolute top-0 z-10 flex size-11 items-center justify-center rounded-full transition-colors hover:bg-tint disabled:pointer-events-none disabled:opacity-25", className)}
      {...props}
    >
      <Icon className="size-5" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </button>
  )
}

function Day({ day, isStart, isEnd, isBetween, hasEnd, isToday, isBooked, isFree, isTabStop, onPick, onHover, onFocus }) {
  let label = formatFullDate(day)
  if (isStart) label += ", check-in"
  else if (isEnd) label += ", check-out"
  else if (isBooked) label += ", already booked"
  else if (!isFree) label += ", not available"

  return (
    <td
      role="gridcell"
      aria-selected={isStart || isEnd || isBetween}
      className={cn(
        "p-0 transition-colors duration-300",
        isBetween && "bg-tint",
        isStart && hasEnd && "bg-linear-to-r from-transparent from-50% to-tint to-50%",
        isEnd && "bg-linear-to-l from-transparent from-50% to-tint to-50%",
      )}
    >
      <button
        type="button"
        data-day={day}
        tabIndex={isTabStop ? 0 : -1}
        aria-label={label}
        aria-disabled={!isFree}
        aria-current={isToday ? "date" : undefined}
        onClick={() => onPick(day)}
        onMouseEnter={() => onHover?.(day)}
        onFocus={() => onFocus(day)}
        className={cn(
          "relative mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-[0.9375rem] tabular-nums transition-[background-color,color,box-shadow,scale] duration-300 active:scale-90",
          isFree ? "font-medium hover:ring-2 hover:ring-accent hover:ring-inset" : "cursor-not-allowed text-field",
          isBooked && !isFree && "line-through",
          (isStart || isEnd) && "bg-primary font-semibold text-on-primary hover:ring-0",
        )}
      >
        {Number(day.slice(8))}
        {isToday && !isStart && !isEnd && <span className="absolute bottom-1.5 size-1 rounded-full bg-marigold" />}
      </button>
    </td>
  )
}
