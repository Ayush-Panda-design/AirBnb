import { Component } from "react"
import ErrorState from "./ErrorState"

// Shows something useful if a page breaks, or if a part of it can't be downloaded. The header
// and the footer stay, so there is always a way out.
export default class PageBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error(error)
  }

  render() {
    if (!this.state.error) return this.props.children
    const isDownload = /dynamically imported module|module script|Importing a module/i.test(this.state.error.message)
    return (
      <div className="shell">
        <ErrorState
          as="h1"
          title="We couldn't open this page"
          error={{
            message: isDownload
              ? "A part of it didn't arrive. That happens when the connection drops, or right after an update."
              : "Something on this page broke. Loading it again usually helps.",
          }}
          onRetry={() => window.location.reload()}
        />
      </div>
    )
  }
}
