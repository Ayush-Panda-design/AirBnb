// The photo of each kind of place, for the TV on the home page. The files are
// public/media/place-*, see scripts/get-photos.mjs. "glow" is the colour of the light that it
// throws into the room, as red, green and blue.
const GLOWS = {
  Beach: "64 190 180",
  Mountain: "130 160 215",
  City: "90 140 200",
  Countryside: "130 160 80",
  Historic: "180 110 90",
  Island: "40 200 205",
  Lake: "80 150 205",
  Nature: "215 135 45",
}
const OTHERS = ["Apartment", "Cabin", "Luxury", "View", "Villa"]

// A category that the backend adds later gets the photo of "Other"
export const placeOf = (value) => ({
  glow: GLOWS[value] || "90 180 175",
  file: `/media/place-${(GLOWS[value] || OTHERS.includes(value) ? value : "Other").toLowerCase()}`,
})
