// The photo of each kind of place, for the trip on the home page. The files are
// public/media/place-*, see scripts/get-photos.mjs. "shade" is the dark colour behind the text,
// as red, green and blue.
const SHADES = {
  Beach: "3 48 52",
  Mountain: "22 34 62",
  City: "14 30 48",
  Countryside: "13 24 18",
  Historic: "27 21 22",
  Island: "2 56 66",
  Lake: "4 30 52",
  Nature: "40 26 10",
}
const OTHERS = ["Apartment", "Cabin", "Luxury", "View", "Villa"]

// A category that the backend adds later gets the photo of "Other"
export const placeOf = (value) => ({
  shade: SHADES[value] || "6 43 42",
  file: `/media/place-${(SHADES[value] || OTHERS.includes(value) ? value : "Other").toLowerCase()}`,
})
