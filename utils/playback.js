const interpolate = (from, to, ratio) => from + (to - from) * ratio;

// Finds the point on the route at a distance from the origin.
export const getRoutePointAt = (route, distanceKm) => {
  const nextIndex = route.findIndex((point) => point.distance_km >= distanceKm);

  if (nextIndex === 0) return route[0];
  if (nextIndex === -1) return route[route.length - 1];

  const previous = route[nextIndex - 1];
  const next = route[nextIndex];
  const ratio =
    (distanceKm - previous.distance_km) /
    (next.distance_km - previous.distance_km);

  return {
    latitude: interpolate(previous.latitude, next.latitude, ratio),
    longitude: interpolate(previous.longitude, next.longitude, ratio),
    distance_km: distanceKm,
    location: ratio < 0.5 ? previous.location : next.location,
    temperatures: previous.temperatures.map((temperature, index) =>
      interpolate(temperature, next.temperatures[index], ratio)
    ),
  };
};

// The vehicle as it was, or is planned to be, at the slider's position.
// Temperatures ahead of the live position have not been recorded, so are null.
export const getVehicleAt = (vehicle, route, distanceKm) => {
  if (distanceKm === null || !route.length) return vehicle;

  const point = getRoutePointAt(route, distanceKm);
  const isPlanned = distanceKm > vehicle.distance_covered_km;

  return {
    ...vehicle,
    latitude: point.latitude,
    longitude: point.longitude,
    current_location: point.location,
    distance_covered_km: distanceKm,
    distance_remaining_km: vehicle.distance_total_km - distanceKm,
    compartments: vehicle.compartments.map((compartment, index) => ({
      ...compartment,
      temperature: isPlanned ? null : point.temperatures[index],
    })),
  };
};

const toLatLng = ({ latitude, longitude }) => [latitude, longitude];

export const splitRoute = (route, distanceKm) => {
  if (!route.length) return { covered: [], remaining: [] };

  const current = toLatLng(getRoutePointAt(route, distanceKm));

  return {
    covered: [
      ...route.filter((p) => p.distance_km < distanceKm).map(toLatLng),
      current,
    ],
    remaining: [
      current,
      ...route.filter((p) => p.distance_km > distanceKm).map(toLatLng),
    ],
  };
};
