import { MODS } from "./catalog.js";
import { GALLERY } from "./images.js";

// Promise helper: resolves with `value` after `ms` (stands in for a network call).
const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

export const fetchModules = (cat = "All") => wait(450, MODS.filter((m) => cat === "All" || m.cat === cat));

// Preloads every image in the array; Promise.all resolves once all have loaded, rejects if one fails.
export const loadGallery = () =>
  Promise.all(
    GALLERY.map((g) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(g);
      img.onerror = () => reject(new Error("Image failed to load: " + g.alt));
      img.src = g.src;
    }))
  );
