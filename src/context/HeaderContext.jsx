import { createContext, useContext, useState } from "react"

// What of the first screen is in view right now. The header is see-through on the photo, and
// brings its own search as soon as the big one has scrolled away.
const HeaderContext = createContext(null)

export function HeaderProvider({ children }) {
  const [hero, setHero] = useState({ photo: false, search: false })
  return <HeaderContext.Provider value={{ hero, setHero }}>{children}</HeaderContext.Provider>
}

export const useHeader = () => useContext(HeaderContext)
