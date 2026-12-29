export interface Position {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export function getPosition() {
  return new Promise<Position>((resolve, reject) => {
    if (!navigator.geolocation)
      return reject(new Error("This browser cannot read your location"));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        }),
      () =>
        reject(
          new Error(
            "Cannot get your location. Allow location access and  try again",
          ),
        ),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    );
  });
}
