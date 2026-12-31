# Wanderlust (frontend)

The React site of Wanderlust, a place to find, book, host and review holiday homes. Major project by
**Ayush Panda** (frontend) and **Charchit Sahoo** (backend, in its own repository).

## How the two parts fit together

This site has three pages: the home page with search (`/`), a stay (`/listing/:id`) and the wishlist (`/wishlist`).
Logging in, booking, paying, profiles and hosting are pages of the backend. Vercel forwards every other address
to it (`vercel.json`), and Vite does the same on your computer (`vite.config.js`), so visitors see one website.

## Features

- A home page that comes alive: a village lights up behind the search, then its photo turns into a window that shows
  every kind of place while you scroll. Below it: stays that are free this weekend, and the countries on a map
- Search by place, dates and guests, with suggestions from the places that exist
- Categories, price, rating and sorting, all kept in the address, so a search can be shared
- Grid or map view. The backend only knows the country of a stay, so the map shows countries
- Wishlist, saved in the browser
- Stay page with gallery, full-screen photos, reviews and free dates. Booking continues on the backend
- Light and dark mode, following the device until someone chooses
- Skeletons, empty states and error states with a way to try again

## Run it on your computer

Start the backend first, on `http://localhost:8080`. Then:

```bash
npm install
npm run dev      # http://localhost:5173
```

`npm run lint` checks the code, `npm run build` makes the version for the web, and `npm run preview` shows it.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/pages/` | The pages |
| `src/components/home`, `stay`, `search`, `layout` | The parts of the pages |
| `src/components/ui/` | Buttons, windows, popups, sliders |
| `src/components/states/` | Skeletons, illustrations, empty and error states |
| `src/context/` | Search, wishlist, who is logged in |
| `src/lib/` | Requests to the backend, dates, photos, scrolling, theme |
| `public/media/` | The site's own photos |

## The home page

`components/home/Opening.jsx` is the first screen. `LivingRoom.jsx` comes after it: a TV that goes through every
kind of place. `lib/places.js` says which photo belongs to which kind, and in which colour it lights up the room.
`lib/livingPhoto.js` draws the moving photos (the village, and the house at the end) with WebGL,
from a normal photo and a small light map. Its comments and `scripts/get-photos.mjs` explain the maps.

People who asked their device for less movement get ordinary photos and sections, and so do browsers without WebGL.
A button on the first screen stops the movement for everyone else.

## The look

Colours, fonts and shadows are in `src/index.css`, once for light and once for dark. The backend has the same values in
`public/css/tokens.css`, so change both. The theme that someone chose is saved in the browser as `wanderlust-theme`,
and both parts read it.

The photos in `public/media` are from Unsplash, under the [Unsplash License](https://unsplash.com/license).
`node scripts/get-photos.mjs` lists them and downloads them again. The outline of the world map is from Natural Earth.

**Built with** React, Vite, Tailwind CSS, Framer Motion, Radix UI, React Router, Lucide and Sonner.
