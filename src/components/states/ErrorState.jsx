import { RefreshCw } from "lucide-react"
import EmptyState from "./EmptyState"
import { Bridge } from "./Illustrations"
import { Button } from "../ui/button"

// Says what couldn't be loaded and why, in the words of the server. "onRetry" asks it again.
export default function ErrorState({ title, error, onRetry, picture = Bridge, children, ...props }) {
  return (
    <EmptyState picture={picture} title={title} text={error.message} role="alert" {...props}>
      {onRetry && (
        <Button onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      )}
      {children}
    </EmptyState>
  )
}
