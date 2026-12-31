import * as SliderPrimitive from "@radix-ui/react-slider"
import { cn } from "../../lib/utils"

// "labels" are the names of the handles for screen readers
export function Slider({ className, labels = [], ...props }) {
  return (
    <SliderPrimitive.Root
      className={cn("relative flex h-11 w-full touch-none select-none items-center px-3", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 w-full grow rounded-full bg-line">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-primary" />
      </SliderPrimitive.Track>
      {props.value.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-label={labels[index]}
          className="block size-7 rounded-full border-2 border-primary bg-raised shadow-float transition-transform hover:scale-110 active:scale-95"
        />
      ))}
    </SliderPrimitive.Root>
  )
}
