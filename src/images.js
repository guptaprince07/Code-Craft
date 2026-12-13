// Image array: swap any `src` for a real photo (e.g. "/images/offer-day.jpg") and the gallery updates automatically.
const art = (emoji, a, b) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="360" fill="url(#g)"/><circle cx="650" cy="80" r="150" fill="#fff" opacity=".08"/><circle cx="110" cy="330" r="120" fill="#fff" opacity=".07"/><text x="400" y="215" font-size="130" text-anchor="middle">${emoji}</text></svg>`);

export const GALLERY = [
  { src: art("🧮", "#6d28d9", "#312e81"), alt: "Aptitude practice", title: "Aptitude practice", caption: "Speed and accuracy drills for the first screening round." },
  { src: art("💻", "#0f766e", "#164e63"), alt: "Coding round", title: "Coding round", caption: "Data structures and algorithms, topic by topic." },
  { src: art("⏱️", "#4338ca", "#6d28d9"), alt: "Timed mock tests", title: "Timed mock tests", caption: "Train under the clock and review every answer." },
  { src: art("🗣️", "#be185d", "#6d28d9"), alt: "Group discussion", title: "Group discussion", caption: "Open strong, structure points and close well." },
  { src: art("🎤", "#c2410c", "#9d174d"), alt: "HR interview", title: "HR interview", caption: "Specific, concise answers to the common questions." },
  { src: art("🏆", "#a16207", "#7c2d12"), alt: "Offer day", title: "Offer day", caption: "Walk into placement day ready." },
];
