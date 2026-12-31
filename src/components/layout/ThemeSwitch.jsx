import { Monitor, Moon, Sun } from "lucide-react"
import { Choice } from "../ui/choice"
import { chooseTheme, useTheme } from "../../lib/theme"
import { cn } from "../../lib/utils"

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "device", label: "Auto", icon: Monitor },
]

// The quick one in the header
export function ThemeButton({ className }) {
  const { isDark } = useTheme()
  const Icon = isDark ? Sun : Moon
  return (
    <button
      type="button"
      onClick={() => chooseTheme(isDark ? "light" : "dark")}
      className={cn("flex size-11 items-center justify-center rounded-full transition-colors", className)}
    >
      <Icon key={isDark} className="size-5 animate-[fade_0.3s_ease_both,turn_0.5s_var(--ease-settle)_both]" aria-hidden="true" />
      <span className="sr-only">Switch to {isDark ? "light" : "dark"} mode</span>
    </button>
  )
}

// The one in the menu can also follow the device again
export function ThemeChoice() {
  const { choice } = useTheme()
  return (
    <div className="px-3 pb-2 pt-1">
      <p className="mb-2 text-sm text-muted">Appearance</p>
      <Choice legend="Appearance" options={THEMES} value={choice} onChange={chooseTheme} className="flex w-full [&_label]:px-2" />
    </div>
  )
}
