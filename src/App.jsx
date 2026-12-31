import { lazy, Suspense } from "react"
import { Route, Routes, useLocation } from "react-router-dom"
import { LazyMotion, MotionConfig } from "framer-motion"
import { Toaster } from "sonner"
import { Check, CircleAlert } from "lucide-react"
import Footer from "./components/layout/Footer"
import Header from "./components/layout/Header"
import PageBoundary from "./components/states/PageBoundary"
import { StaySkeleton } from "./components/states/Skeletons"
import { HeaderProvider } from "./context/HeaderContext"
import { SearchProvider } from "./context/SearchContext"
import { SessionProvider } from "./context/SessionContext"
import { WishlistProvider } from "./context/WishlistContext"
import { useScrollMemory } from "./lib/scroll"
import Home from "./pages/Home"

const ListingDetail = lazy(() => import("./pages/ListingDetail"))
const Wishlist = lazy(() => import("./pages/Wishlist"))
const NotFound = lazy(() => import("./pages/NotFound"))
const motionFeatures = () => import("./lib/motionFeatures").then((module) => module.default)

export default function App() {
  return (
    // "user" turns movement off for people who asked their device for less of it
    <MotionConfig reducedMotion="user">
      <LazyMotion features={motionFeatures} strict>
        <SessionProvider>
          <WishlistProvider>
            <SearchProvider>
              <HeaderProvider>
                <Page />
              </HeaderProvider>
            </SearchProvider>
          </WishlistProvider>
        </SessionProvider>
      </LazyMotion>
    </MotionConfig>
  )
}

function Page() {
  const { pathname } = useLocation()
  useScrollMemory()

  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main id="content" tabIndex={-1} className="flex-1 outline-none">
        {/* A new key for every page, so that each one fades in and starts without old errors */}
        <PageBoundary key={pathname}>
          <Suspense fallback={pathname.startsWith("/listing/") ? <StaySkeleton /> : <div className="min-h-[70vh]" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </PageBoundary>
      </main>
      <Footer />
      <Toaster
        position="top-center"
        offset={{ top: "5.5rem" }}
        mobileOffset={{ top: "5rem" }}
        icons={{
          success: <Check className="size-5 text-marigold" strokeWidth={2.5} aria-hidden="true" />,
          error: <CircleAlert className="size-5 text-marigold" aria-hidden="true" />,
        }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "on-dark flex w-(--width) items-center gap-3 rounded-control bg-toast px-5 py-3.5 text-[0.9375rem] font-medium text-white shadow-panel max-sm:w-full",
            title: "leading-snug",
            content: "flex-1",
            actionButton: "min-h-9 cursor-pointer px-1 font-semibold text-marigold underline underline-offset-4",
          },
        }}
      />
    </div>
  )
}
