import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-primary-strong",
        // On photos and dark surfaces
        light: "bg-marigold text-night hover:bg-marigold-light",
        outline: "border border-field text-ink hover:border-accent hover:bg-tint",
        "outline-dark": "border border-white/45 text-white hover:border-white hover:bg-white/10",
        ghost: "text-ink hover:bg-tint",
        link: "text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent",
      },
      size: {
        sm: "h-10 px-4 text-sm",
        md: "h-11 px-5 text-[0.9375rem]",
        lg: "h-13 px-7 text-base",
        icon: "size-11",
        text: "min-h-11 px-0 text-[0.9375rem]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
)

// "isLoading" keeps the button's width, and tells screen readers that it is busy
export function Button({ className, variant, size, asChild = false, isLoading = false, children, ...props }) {
  const classes = cn(buttonVariants({ variant, size }), className)
  if (asChild) return <Slot className={classes} {...props}>{children}</Slot>
  return (
    <button type="button" className={classes} aria-busy={isLoading || undefined} {...props}>
      {isLoading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
