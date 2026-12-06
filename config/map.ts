export const MAP_CONFIG = {
  center: {
    lat: -34.543,
    lng: -58.711,
  },

  zoom: 13,
  propertyZoom: 16,

  minZoom: 5,
  maxZoom: 19,

  city: "San Miguel",
  province: "Buenos Aires",
  country: "Argentina",

  tileUrl:
    process.env.NEXT_PUBLIC_MAP_TILE_URL ||
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",

  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};
