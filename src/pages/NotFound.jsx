import { Link } from "react-router-dom"
import EmptyState from "../components/states/EmptyState"
import { Signpost } from "../components/states/Illustrations"
import { Button } from "../components/ui/button"
import { usePageTitle } from "../lib/usePageTitle"

export default function NotFound() {
  usePageTitle("Page not found")
  return (
    <div className="shell">
      <EmptyState
        as="h1"
        picture={Signpost}
        title="This road doesn't lead anywhere"
        text="The page may have moved, or there is a typo in the address. These ones do exist:"
      >
        <Button asChild><Link to="/">Find a stay</Link></Button>
        <Button asChild variant="outline"><a href="/help">Help Center</a></Button>
      </EmptyState>
    </div>
  )
}
