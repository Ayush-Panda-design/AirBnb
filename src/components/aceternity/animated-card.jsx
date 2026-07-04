import { motion } from "framer-motion"
import { cn } from "../../lib/utils"

export function AnimatedCard({ children, className, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.4),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6 }}
      className={cn("h-full", className)}
    >
      {children}
    </motion.div>
  )
}
