import { useId, useState } from "react"
import { Globe2, MapPin } from "lucide-react"
import { useApi } from "../../lib/api"
import { cn } from "../../lib/utils"

const MAX_PLACES = 6

// Towns and countries that really have a stay, from the backend's own search
function usePlaces(text, isOn) {
  const query = text.trim()
  const params = query ? `?${new URLSearchParams({ location: query })}` : ""
  const { data, isLoading, error } = useApi(isOn ? `/api/listings${params}` : null, { delay: query ? 180 : 0 })

  const places = new Map()
  for (const { location, country } of data?.listings || []) {
    const isCountryWanted = query && country.toLowerCase().includes(query.toLowerCase())
    if (isCountryWanted && !places.has(country)) places.set(country, { name: country, hint: "Everywhere in the country" })
    if (location !== country && !places.has(location)) places.set(location, { name: location, hint: country })
  }
  return { places: [...places.values()].slice(0, MAX_PLACES), isLoading, error }
}

// "Where to?" with suggestions: type, or use the arrow keys and Enter.
//   isOpen, onOpen, onClose - whether the suggestions show
//   children - draws the list, so that it can be a popover or a part of the dialog
export default function PlaceField({ value, onChange, onPick, isOpen, onOpen, onClose, inputRef, className, children }) {
  const id = useId()
  const [active, setActive] = useState(-1)
  const { places, isLoading, error } = usePlaces(value, isOpen)
  const isListed = isOpen && places.length > 0

  function pick(place) {
    onChange(place.name)
    setActive(-1)
    onPick?.()
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!isOpen) return onOpen?.()
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive((index) => (places.length ? (index + step + places.length) % places.length : -1))
    } else if (event.key === "Enter" && isListed && places[active]) {
      event.preventDefault() // chooses the place instead of searching right away
      pick(places[active])
    } else if (event.key === "Tab") {
      onClose?.()
    }
  }

  const input = (
    <input
      ref={inputRef}
      id={`${id}-input`}
      type="text"
      role="combobox"
      aria-expanded={isListed}
      aria-controls={`${id}-list`}
      aria-autocomplete="list"
      aria-activedescendant={active >= 0 && isListed ? `${id}-${active}` : undefined}
      autoComplete="off"
      maxLength={100}
      placeholder="Town or country"
      value={value}
      onChange={(event) => {
        onChange(event.target.value)
        setActive(-1)
        onOpen?.()
      }}
      onFocus={onOpen}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
      className={cn("w-full min-w-0 truncate bg-transparent font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted", className)}
    />
  )

  const list = (
    <div>
      <p className="px-3 pb-2 text-sm text-muted">
        {value.trim() ? "Places that match" : "Newest places to stay"}
      </p>
      <ul id={`${id}-list`} role="listbox" aria-label="Places">
        {places.map((place, index) => (
          <li
            key={place.name}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => pick(place)}
            onMouseMove={() => setActive(index)}
            className={cn("flex cursor-pointer items-center gap-3 rounded-control px-3 py-2", index === active && "bg-tint")}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-t-full rounded-b-md bg-tint text-accent">
              {place.hint.startsWith("Everywhere") ? <Globe2 className="size-4.5" aria-hidden="true" /> : <MapPin className="size-4.5" aria-hidden="true" />}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold leading-snug">{place.name}</span>
              <span className="block truncate text-sm text-muted">{place.hint}</span>
            </span>
          </li>
        ))}
      </ul>
      {places.length === 0 && (
        <p className="px-3 py-2 text-[0.9375rem]" role="status">
          {isLoading ? "Looking…" : error ? "Suggestions aren't available right now. You can still search." : `No stays in “${value.trim()}” yet. Try a country nearby.`}
        </p>
      )}
    </div>
  )

  return children({ input, list, inputId: `${id}-input` })
}
