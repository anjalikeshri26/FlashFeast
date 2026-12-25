/**
 * Real food photography from Unsplash (free to use).
 * Replace with your own restaurant shots by dropping files in /public/images
 * and returning `/images/<name>.jpg` here.
 */
export const photo = (id: string, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Used when a photo fails to load */
export const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><defs><radialGradient id='g' cx='50%' cy='40%'><stop offset='0' stop-color='#ff8a3d'/><stop offset='1' stop-color='#1a1310'/></radialGradient></defs><rect width='100%' height='100%' fill='url(#g)'/><text x='50%' y='55%' font-size='120' text-anchor='middle'>🍽️</text></svg>`
  );
