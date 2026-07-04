import { useEffect } from "react"
import { motion, stagger, useAnimate } from "framer-motion"
import { cn } from "../../lib/utils"

export function TextGenerateEffect({ words, className }) {
  const [scope, animate] = useAnimate()
  const wordsArray = words.split(" ")

  useEffect(() => {
    animate(
      "span",
      { opacity: 1 },
      {
        duration: 0.35,
        delay: stagger(0.08),
      },
    )
  }, [animate])

  return (
    <div className={cn("font-bold", className)}>
      <motion.div ref={scope} className="flex flex-wrap justify-center gap-x-2">
        {wordsArray.map((word, idx) => (
          <motion.span key={word + idx} className="opacity-0">
            {word}
          </motion.span>
        ))}
      </motion.div>
    </div>
  )
}
