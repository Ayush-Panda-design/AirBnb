// Downloads the site's own photos into public/media: node scripts/get-photos.mjs
// They are free to use under the Unsplash License (https://unsplash.com/license).
// Browsers keep these files for a year, so give a photo a new name when you replace it.
import { mkdir, writeFile } from "node:fs/promises"

const OUT = new URL("../public/media/", import.meta.url)

// The two scenes that come alive, see src/lib/livingPhoto.js. "tall" is the part that phones get,
// as a share of the whole photo: where it starts and how wide it is. That file has the same
// numbers. The *-map.webp files next to the photos belong to exactly these two photos: red says
// how close something is, green is sky and water (or, in the house, when a light goes on), and blue is where lamps glow.
const scenes = {
  village: { id: "1580502304784-8985b7eb7260", size: [3972, 2648], tall: [0.425, 0.33] },
  house: { id: "1568605114967-8130f3a36994", size: [3000, 2000], tall: [0.465, 0.34] },
}

// One for each category that the backend knows, as wide as a screen and as tall as a phone.
// "focus" stays in view when the photo is cut. "part" is the part for wide screens where the text
// on the left leaves the best of it free: its left and right edge and its top, as shares.
const places = {
  Apartment: { id: "1502672260266-1c1ef2d93688" },
  Beach: { id: "1577717903315-1691ae25ab3f", focus: [0.68, 0.6], size: [6000, 4000], part: [0.2, 1, 0.2] },
  Cabin: { id: "1601918774946-25832a4be0d6", focus: [0.52, 0.6] },
  City: { id: "1477959858617-67f85cf4f1df", focus: [0.52, 0.5], size: [3465, 2131], part: [0, 1, 0] },
  Countryside: { id: "1519302959554-a75be0afc82a", focus: [0.55, 0.65], size: [2880, 1890], part: [0, 1, 0.1] },
  Historic: { id: "1533154683836-84ea7a0bc310", focus: [0.57, 0.55], size: [3072, 4608], part: [0, 1, 0.31] },
  Island: { id: "1514282401047-d79a71a590e8", focus: [0.5, 0.6], size: [2213, 2766], part: [0, 1, 0.15] },
  Lake: { id: "1439066615861-d1af74d74000", focus: [0.48, 0.6], size: [4592, 3448], part: [0, 1, 0.2] },
  Luxury: { id: "1551882547-ff40c63fe5fa", focus: [0.52, 0.5] },
  Mountain: { id: "1454496522488-7a8e488e8606", focus: [0.45, 0.5], size: [3696, 2448], part: [0, 0.9, 0.18] },
  Nature: { id: "1618767689160-da3fb810aad7", focus: [0.7, 0.5], size: [5952, 3968], part: [0.12, 1, 0.08], quality: 0.62 }, // so many leaves
  Other: { id: "1518780664697-55e3ad937233", focus: [0.5, 0.45] },
  View: { id: "1596394516093-501ba68a0ba6", focus: [0.7, 0.6] },
  Villa: { id: "1613490493576-7fde63acd811", focus: [0.45, 0.5] },
}

const files = []
const add = (name, id, params) => files.push({ name, id, params })

for (const [name, { id, size: [width, height], tall: [x, share] }] of Object.entries(scenes)) {
  for (const [w, q] of [[1280, 50], [1920, 46], [2800, 38]]) add(`${name}-${w}.avif`, id, { w, fm: "avif", q })
  const rect = [width * x, 0, width * share, height].map(Math.round).join()
  for (const [w, q] of [[720, 50], [1080, 46]]) add(`${name}-tall-${w}.avif`, id, { rect, w, fm: "avif", q })
  add(`${name}-1920.webp`, id, { w: 1920, fm: "webp", q: 66 }) // for browsers without AVIF
}
for (const [name, { id, size, part, quality = 1, focus: [x, y] = [0.5, 0.5] }] of Object.entries(places)) {
  const near = { crop: "focalpoint", "fp-x": x, "fp-y": y }
  const cut = (w, ratio) => ({ w, h: Math.round(w / ratio), ...near })
  const wide = (w) => {
    if (!part) return cut(w, 1.75)
    const width = size[0] * (part[1] - part[0])
    return { rect: [size[0] * part[0], size[1] * part[2], width, width / 1.75].map(Math.round).join(), w }
  }
  const file = `place-${name.toLowerCase()}`
  add(`${file}-1280.avif`, id, { ...wide(1280), fm: "avif", q: Math.round(42 * quality) })
  add(`${file}-1920.avif`, id, { ...wide(1920), fm: "avif", q: Math.round(36 * quality) })
  add(`${file}-tall-900.avif`, id, { ...cut(900, 0.54), fm: "avif", q: Math.round(36 * quality) })
  add(`${file}-1280.webp`, id, { ...wide(1280), fm: "webp", q: 58 }) // for browsers without AVIF
}

await mkdir(OUT, { recursive: true })
let bytes = 0
while (files.length > 0) {
  await Promise.all(
    files.splice(0, 8).map(async ({ name, id, params }) => {
      const query = new URLSearchParams({ fit: "crop", ...params })
      const response = await fetch(`https://images.unsplash.com/photo-${id}?${query}`)
      if (!response.ok) throw new Error(`${name}: ${response.status}`)
      const photo = Buffer.from(await response.arrayBuffer())
      bytes += photo.length
      await writeFile(new URL(name, OUT), photo)
    }),
  )
}
console.log(`${(bytes / 1024 / 1024).toFixed(1)} MB saved in public/media`)
