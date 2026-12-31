// For buttons with the class "lantern" (index.css): tells the light where the mouse is
export function followLight(event) {
  const button = event.currentTarget
  const box = button.getBoundingClientRect()
  button.style.setProperty("--x", `${event.clientX - box.left}px`)
  button.style.setProperty("--y", `${event.clientY - box.top}px`)
}
