import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "../../lib/utils"

// An arrow that leaves on one side while the next one comes in on the other, when someone points
// at the element around it with the class "group"
export default function SlidingArrow({ isBack = false, className }) {
  const Icon = isBack ? ArrowLeft : ArrowRight
  const arrow = "size-full transition-transform duration-500 ease-settle"
  return (
    <span className={cn("relative block size-5 overflow-hidden", className)} aria-hidden="true">
      <Icon className={cn(arrow, isBack ? "group-hover:-translate-x-[130%]" : "group-hover:translate-x-[130%]", "group-disabled:translate-x-0")} />
      <Icon className={cn(arrow, "absolute inset-0 group-hover:translate-x-0 group-disabled:hidden", isBack ? "translate-x-[130%]" : "-translate-x-[130%]")} />
    </span>
  )
}
