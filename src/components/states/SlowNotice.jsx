import { useEffect, useState } from "react"

// The backend sleeps when nobody has visited for a while, and takes up to a minute to wake up.
// This tells people what they are waiting for, but only if they really have to wait.
export default function SlowNotice() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setSeconds((number) => number + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <p role="status" className="min-h-6 text-muted">
      {seconds >= 4 && seconds < 25 && "The server is waking up. That can take up to a minute after a quiet time."}
      {seconds >= 25 && "Still waking up. Thanks for waiting, this only happens on the first visit."}
    </p>
  )
}
