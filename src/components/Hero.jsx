import { motion } from "framer-motion"
import { Search } from "lucide-react"
import { Spotlight } from "./aceternity/spotlight"
import { BackgroundBeams } from "./aceternity/background-beams"
import { TextGenerateEffect } from "./aceternity/text-generate-effect"
import { HoverBorderGradient } from "./aceternity/hover-border-gradient"

export default function Hero({ onOpenSearch }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-950 via-gray-900 to-airbnb/40 px-6 py-14 text-white shadow-2xl sm:px-10 sm:py-16">
      <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="#ff385c" />
      <BackgroundBeams />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/70"
        >
          Find your next escape
        </motion.p>

        <TextGenerateEffect
          words="Not sure where to go? Perfect."
          className="text-3xl leading-tight text-white sm:text-5xl"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mx-auto mt-4 max-w-xl text-base text-white/75 sm:text-lg"
        >
          Browse handpicked stays with cinematic cards, smart filters, and a
          booking experience that feels like the real Airbnb.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <HoverBorderGradient
            as="button"
            onClick={onOpenSearch}
            containerClassName="rounded-full"
            className="flex items-center gap-2 px-6 py-3"
          >
            <Search className="h-4 w-4 text-airbnb" />
            Start your search
          </HoverBorderGradient>
        </motion.div>
      </div>
    </section>
  )
}
