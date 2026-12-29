const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function distanceMetres(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
) {
  const a =
    Math.sin(toRadians(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(toRadians(lng2 - lng1) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a));
}
