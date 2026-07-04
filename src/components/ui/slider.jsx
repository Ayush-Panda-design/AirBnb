import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"
import { cn } from "../../lib/utils"

export function Slider({ className, ...props }) {
  return (
    <SliderPrimitive.Root
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-gray-200">
        <SliderPrimitive.Range className="absolute h-full bg-airbnb" />
      </SliderPrimitive.Track>
      {(props.value || props.defaultValue || [0]).map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          className="block h-5 w-5 rounded-full border border-airbnb/40 bg-white shadow-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-airbnb/30"
        />
      ))}
    </SliderPrimitive.Root>
  )
}
