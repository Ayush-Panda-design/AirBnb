import { CloudOff, RefreshCw } from "lucide-react"
import EmptyState from "./EmptyState"
import { Button } from "../ui/button"

// Says that something couldn't be loaded. "onRetry" asks the server again.
export default function ErrorState({ title, error, onRetry, icon = CloudOff, compact, children }) {
  return (
    <EmptyState icon={icon} title={title} text={error.message} compact={compact} role="alert">
      {onRetry && (
        <Button variant="gradient" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          Try again
        </Button>
      )}
      {children}
    </EmptyState>
  )
}
