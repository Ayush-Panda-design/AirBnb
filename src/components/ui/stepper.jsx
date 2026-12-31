import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import { cn } from "../../lib/utils"

// Counts with two buttons. The number rolls the way it changes.
export function Stepper({ id, label, hint, value, min = 1, max, onChange }) {
  const [shown, setShown] = useState({ value, last: null })
  if (shown.value !== value) setShown({ value, last: shown.value })
  const isUp = value > shown.last

  return (
    <div className="flex items-center justify-between gap-6" role="group" aria-labelledby={`${id}-label`}>
      <div>
        <p id={`${id}-label`} className="font-semibold">{label}</p>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      <div className="flex items-center gap-2">
        <StepButton label="Fewer" icon={Minus} iconClassName="group-hover/step:scale-x-125" disabled={value <= min} onClick={() => onChange(value - 1)} />
        <output
          className="relative h-8 w-9 overflow-hidden text-center text-lg font-semibold leading-8 tabular-nums"
          style={{ "--roll": isUp ? "100%" : "-100%" }}
          aria-live="polite"
        >
          {shown.last !== null && (
            <span key={`last-${value}`} aria-hidden="true" onAnimationEnd={() => setShown({ value, last: null })} className="absolute inset-0 animate-roll-out">{shown.last}</span>
          )}
          <span key={value} className={cn("block", shown.last !== null && "animate-roll-in")}>{value}</span>
        </output>
        <StepButton label="More" icon={Plus} iconClassName="group-hover/step:rotate-90" disabled={value >= max} onClick={() => onChange(value + 1)} />
      </div>
    </div>
  )
}

function StepButton({ label, icon: Icon, iconClassName, onClick, ...props }) {
  const [presses, setPresses] = useState(0)
  return (
    <button
      type="button"
      onClick={() => {
        setPresses(presses + 1)
        onClick()
      }}
      className="group/step relative flex size-11 items-center justify-center rounded-full border border-field transition-[background-color,border-color,transform] duration-200 hover:border-accent hover:bg-tint active:scale-90 disabled:border-line disabled:text-field disabled:hover:bg-transparent"
      {...props}
    >
      {presses > 0 && (
        <span key={presses} aria-hidden="true" className="pointer-events-none absolute inset-0 animate-ripple rounded-full border-2 border-marigold" />
      )}
      <Icon className={cn("size-4 transition-transform duration-300 ease-settle", !props.disabled && iconClassName)} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </button>
  )
}
