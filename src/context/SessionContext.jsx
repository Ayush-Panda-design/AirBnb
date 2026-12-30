import { createContext, useContext } from "react"
import { useApi } from "../lib/api"

const SessionContext = createContext({ user: null, csrfToken: null })

// Who is logged in. Logging in and out happens on the backend's pages.
export function SessionProvider({ children }) {
  const { data } = useApi("/api/session")
  return (
    <SessionContext.Provider value={data || { user: null, csrfToken: null }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  return useContext(SessionContext)
}
