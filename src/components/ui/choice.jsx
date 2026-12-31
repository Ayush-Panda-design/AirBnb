import { useId } from "react"
import { m } from "framer-motion"
import { cn } from "../../lib/utils"

// A few choices next to each other, of which one is on: grid or map, or the lowest rating.
// Under the hood they are radio buttons, so the arrow keys work too.
export function Choice({ legend, options, value, onChange, className }) {
  const id = useId()
  return (
    <fieldset className={cn("inline-flex rounded-full bg-mist p-1 ring-1 ring-line", className)}>
      <legend className="sr-only">{legend}</legend>
      {options.map(({ value: option, label, icon: Icon }) => (
        <label
          key={option}
          className={cn(
            "relative flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
            value === option ? "text-on-primary" : "text-muted hover:text-ink",
          )}
        >
          <input
            type="radio"
            name={id}
            className="sr-only"
            checked={value === option}
            onChange={() => onChange(option)}
          />
          {value === option && (
            <m.span
              layoutId={id}
              className="absolute inset-0 rounded-full bg-primary"
              transition={{ type: "spring", stiffness: 480, damping: 40 }}
            />
          )}
          {Icon && <Icon className="relative size-4" aria-hidden="true" />}
          <span className="relative">{label}</span>
        </label>
      ))}
    </fieldset>
  )
}
