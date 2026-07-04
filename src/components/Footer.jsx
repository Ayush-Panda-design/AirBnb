import { motion } from "framer-motion"

const footerSections = [
  {
    title: "Support",
    links: [
      "Help Center",
      "AirCover",
      "Anti-discrimination",
      "Disability support",
      "Cancellation options",
      "Report neighborhood concern",
    ],
  },
  {
    title: "Hosting",
    links: [
      "Airbnb your home",
      "AirCover for Hosts",
      "Hosting resources",
      "Community forum",
      "Hosting responsibly",
      "Airbnb-friendly apartments",
    ],
  },
  {
    title: "Airbnb",
    links: [
      "Newsroom",
      "New features",
      "Careers",
      "Investors",
      "Gift cards",
      "Airbnb.org emergency stays",
    ],
  },
]

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-gray-200 bg-gradient-to-b from-gray-50 to-white">
      <div className="mx-auto grid max-w-[1760px] gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:px-10">
        {footerSections.map((section, index) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
          >
            <h4 className="mb-4 text-sm font-semibold">{section.title}</h4>
            <ul className="space-y-3">
              {section.links.map((link) => (
                <li key={link}>
                  <button className="text-sm text-gray-600 transition hover:text-gray-900 hover:underline">
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <div className="border-t border-gray-200">
        <div className="mx-auto flex max-w-[1760px] flex-col items-start justify-between gap-4 px-6 py-6 text-sm sm:flex-row sm:items-center lg:px-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-700">
            <span>© 2026 Airbnb, Inc.</span>
            <span>·</span>
            <button className="hover:underline">Privacy</button>
            <span>·</span>
            <button className="hover:underline">Terms</button>
            <span>·</span>
            <button className="hover:underline">Sitemap</button>
          </div>
          <div className="flex items-center gap-4 font-semibold">
            <button className="hover:underline">English (US)</button>
            <button className="hover:underline">₹ INR</button>
          </div>
        </div>
      </div>
    </footer>
  )
}
