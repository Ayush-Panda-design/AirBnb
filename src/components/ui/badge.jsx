import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-gray-900 text-white",
        secondary: "border-transparent bg-white text-gray-900 shadow-sm",
        outline: "border-gray-300 text-gray-700",
        airbnb: "border-transparent bg-airbnb/10 text-airbnb",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

export function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
