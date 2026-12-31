// For cards with the class "tilt" (index.css): they lean towards the mouse, like something that
// someone holds in their hand
export function tilt(event) {
  if (event.pointerType !== "mouse") return
  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  card.style.setProperty("--tilt-x", (event.clientX - box.left) / box.width - 0.5)
  card.style.setProperty("--tilt-y", (event.clientY - box.top) / box.height - 0.5)
}

export function untilt(event) {
  event.currentTarget.style.removeProperty("--tilt-x")
  event.currentTarget.style.removeProperty("--tilt-y")
}
