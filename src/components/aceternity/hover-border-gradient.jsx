import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { cn } from "../../lib/utils"

export function HoverBorderGradient({
  children,
  containerClassName,
  className,
  as: Tag = "button",
  duration = 1,
  ...props
}) {
  const [hovered, setHovered] = useState(false)
  const [direction, setDirection] = useState("TOP")

  const rotateDirection = (current) => {
    const directions = ["TOP", "LEFT", "BOTTOM", "RIGHT"]
    const index = directions.indexOf(current)
    return directions[(index + 1) % directions.length]
  }

  const movingMap = {
    TOP: "radial-gradient(20.7% 50% at 50% 0%, #ff385c 0%, rgba(255, 56, 92, 0) 100%)",
    LEFT: "radial-gradient(16.6% 43.1% at 0% 50%, #ff385c 0%, rgba(255, 56, 92, 0) 100%)",
    BOTTOM:
      "radial-gradient(20.7% 50% at 50% 100%, #ff385c 0%, rgba(255, 56, 92, 0) 100%)",
    RIGHT:
      "radial-gradient(16.2% 41.2% at 100% 50%, #ff385c 0%, rgba(255, 56, 92, 0) 100%)",
  }

  const highlight =
    "radial-gradient(75% 181% at 50% 50%, #ff385c 0%, rgba(255, 56, 92, 0) 100%)"

  useEffect(() => {
    if (!hovered) {
      const interval = setInterval(() => {
        setDirection((prev) => rotateDirection(prev))
      }, duration * 1000)
      return () => clearInterval(interval)
    }
  }, [hovered, duration])

  return (
    <Tag
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative flex items-center justify-center rounded-full border border-transparent bg-white/20 p-px transition duration-500",
        containerClassName,
      )}
      {...props}
    >
      <div
        className={cn(
          "relative z-10 rounded-[inherit] bg-white px-4 py-2 text-sm font-semibold text-gray-900",
          className,
        )}
      >
        {children}
      </div>
      <motion.div
        className="absolute inset-0 z-0 rounded-[inherit]"
        style={{ filter: "blur(2px)" }}
        animate={{
          background: hovered ? [movingMap[direction], highlight] : movingMap[direction],
        }}
        transition={{ ease: "linear", duration: duration ?? 1 }}
      />
      <div className="absolute inset-[2px] z-0 rounded-[inherit] bg-white" />
    </Tag>
  )
}
