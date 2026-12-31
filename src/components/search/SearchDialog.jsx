import { useState } from "react"
import { Search } from "lucide-react"
import Calendar from "./Calendar"
import PlaceField from "./PlaceField"
import { Button } from "../ui/button"
import { Dialog, DialogContent } from "../ui/dialog"
import { Stepper } from "../ui/stepper"
import { useSearch } from "../../context/SearchContext"
import { MAX_GUESTS } from "../../lib/stays"

// The whole search in one window, for the header of every page and for small screens
export default function SearchDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && <SearchForm onDone={() => onOpenChange(false)} />}
    </Dialog>
  )
}

function SearchForm({ onDone }) {
  const { filters, search } = useSearch()
  const [draft, setDraft] = useState({
    query: filters.query,
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    guests: filters.guests,
  })
  const change = (changes) => setDraft((prev) => ({ ...prev, ...changes }))

  function handleSubmit(event) {
    event.preventDefault()
    onDone()
    search({ ...draft, checkIn: draft.checkOut ? draft.checkIn : "" })
  }

  return (
    <DialogContent
      title="Where to?"
      description="With dates, you only see places that are free on every night."
      footer={
        <>
          <Button variant="link" size="text" onClick={() => setDraft({ query: "", checkIn: "", checkOut: "", guests: 1 })}>
            Start over
          </Button>
          <Button type="submit" form="search-form" size="lg">
            <Search className="size-5" aria-hidden="true" />
            Search
          </Button>
        </>
      }
    >
      <form id="search-form" role="search" aria-label="Stays" onSubmit={handleSubmit} className="space-y-8">
        <PlaceField value={draft.query} onChange={(query) => change({ query })} isOpen>
          {({ input, list, inputId }) => (
            <div>
              <label htmlFor={inputId} className="mb-2 block font-semibold">Where</label>
              <div className="field-line flex h-13 items-center gap-3 rounded-control px-4">
                <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
                {input}
              </div>
              <div className="-mx-3 mt-4">{list}</div>
            </div>
          )}
        </PlaceField>
        <div className="border-t border-line pt-6">
          <Calendar checkIn={draft.checkIn} checkOut={draft.checkOut} onChange={change} />
        </div>
        <div className="border-t border-line pt-6">
          <Stepper id="dialog-guests" label="Guests" hint={`Up to ${MAX_GUESTS}`} value={draft.guests} max={MAX_GUESTS} onChange={(guests) => change({ guests })} />
        </div>
      </form>
    </DialogContent>
  )
}
