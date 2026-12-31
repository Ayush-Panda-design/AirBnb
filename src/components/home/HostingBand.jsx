import { useRef } from "react"
import LivingPhoto from "./LivingPhoto"
import Reveal from "../Reveal"
import { followLight } from "../ui/lantern"
import { Button } from "../ui/button"
import { useSession } from "../../context/SessionContext"
import { between, useScene } from "../../lib/useScene"

// The end of the page: a dark house, whose lamps go on while you scroll to it
export default function HostingBand({ isPaused }) {
  const { user } = useSession()
  const section = useRef(null)
  const light = useRef(0)

  useScene(section, () => {
    const { top } = section.current.getBoundingClientRect()
    light.current = between(window.innerHeight - top, window.innerHeight * 0.35, window.innerHeight * 0.98)
  })

  return (
    <section
      ref={section}
      aria-labelledby="hosting-title"
      className="on-dark relative isolate mt-24 flex min-h-[min(100svh,64rem)] items-end overflow-hidden bg-lagoon-deep text-white sm:mt-32 lg:items-center"
    >
      <LivingPhoto name="house" focus={[0.35, 0.6]} tallFocus={[0.5, 0.75]} light={light} isOn={!isPaused} className="-z-1 max-lg:bottom-auto max-lg:h-[72svh] lg:-left-[10%] lg:right-auto lg:w-[110%]" />
      <div className="absolute inset-0 -z-1 bg-[linear-gradient(270deg,rgb(6_43_42/0.88)_12%,transparent_54%)] max-lg:h-[72svh] max-lg:bg-[linear-gradient(0deg,var(--color-lagoon-deep)_2%,transparent_44%)]" />
      <div className="absolute inset-x-0 top-0 -z-1 h-24 bg-linear-to-b from-lagoon-deep/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-1 h-1/3 bg-linear-to-t from-lagoon-deep to-transparent max-lg:hidden" />

      <div className="shell flex justify-end pb-14 pt-[58svh] lg:py-28">
        <Reveal className="w-full lg:w-[min(26rem,29vw)]">
          <h2 id="hosting-title" className="type-page">Leave a light on for someone</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/90">
            Listing your place is free. You choose the price, the photos and how many guests can stay.
          </p>
          <Button asChild variant="light" size="lg" onPointerMove={followLight} className="lantern lantern-light mt-8">
            <a href={user?.isHost ? "/listings/new" : "/host/register"}>
              {user?.isHost ? "Add a listing" : "Become a host"}
            </a>
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
