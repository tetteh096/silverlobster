/** Parse a SmartSale "lat, lng" string. Returns null when it is missing or not two numbers. */
export const parseGpsLocation = (gpsLocation?: string): { lat: number; lng: number } | null => {
  if (!gpsLocation) return null;
  const [latRaw, lngRaw] = gpsLocation.split(",").map((v) => v.trim());
  if (!latRaw || !lngRaw) return null;
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
};
