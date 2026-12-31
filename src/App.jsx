import { Route, Routes, useLocation } from "react-router-dom"
import { AnimatePresence, motion, MotionConfig } from "framer-motion"
import { Toaster } from "sonner"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import Home from "./pages/Home"
import ListingDetail from "./pages/ListingDetail"
import Wishlist from "./pages/Wishlist"
import { WishlistProvider } from "./context/WishlistContext"
import { SearchProvider } from "./context/SearchContext"
import { SessionProvider } from "./context/SessionContext"

export default function App() {
  const location = useLocation()

  return (
    // "user" turns movement off for people who asked their device for less of it
    <MotionConfig reducedMotion="user">
    <SessionProvider>
    <WishlistProvider>
      <SearchProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <Routes location={location}>
                  <Route path="/" element={<Home />} />
                  <Route path="/listing/:id" element={<ListingDetail />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </div>
          <Footer />
          <Toaster richColors position="top-center" />
        </div>
      </SearchProvider>
    </WishlistProvider>
    </SessionProvider>
    </MotionConfig>
  )
}
