import { motion } from "framer-motion"
import { cn } from "../../lib/utils"

export function MovingBorderButton({
  children,
  className,
  containerClassName,
  borderClassName,
  duration = 3000,
  ...props
}) {
  return (
    <button
      className={cn(
        "relative h-12 w-40 overflow-hidden rounded-full bg-transparent p-[1px]",
        containerClassName,
      )}
      {...props}
    >
      <div className="absolute inset-0 rounded-[inherit]">
        <motion.div
          className={cn(
            "absolute h-20 w-20 rounded-full bg-[radial-gradient(#ff385c_40%,transparent_60%)] opacity-80",
            borderClassName,
          )}
          animate={{
            offsetDistance: ["0%", "100%"],
          }}
          style={{
            offsetPath: "path('M 80,0 A 80,80 0 1,1 80,160 A 80,80 0 1,1 80,0')",
            offsetRotate: "0deg",
          }}
          transition={{
            duration: duration / 1000,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-gray-900 antialiased backdrop-blur-xl",
          className,
        )}
      >
        {children}
      </div>
    </button>
  )
}
