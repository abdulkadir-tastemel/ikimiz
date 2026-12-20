export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km: number): string {
  if (km < 0.1) return `${Math.max(15, Math.round(km * 1000))} m`;
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

export function estimateDriveMinutes(km: number): number {
  return Math.max(1, Math.round((km / 36) * 60));
}

export function formatSteps(steps: number): string {
  const rounded = Math.max(0, Math.round(steps));
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function computeTogetherDays(
  startDateIso: string,
  nowDate: Date = new Date()
): number {
  const parsed = Date.parse(`${startDateIso}T00:00:00`);
  if (Number.isNaN(parsed)) return 412;
  const diffMs = nowDate.getTime() - parsed;
  const days = Math.floor(diffMs / 86_400_000) + 1;
  return days > 0 ? days : 1;
}

export function getGoogleMapsDirectionsUrl(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;
}

export function getGoogleMapsMidpointUrl(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): string {
  const midLat = ((lat1 + lat2) / 2).toFixed(5);
  const midLng = ((lng1 + lng2) / 2).toFixed(5);
  return `https://www.google.com/maps/search/?api=1&query=${midLat},${midLng}`;
}
