const API_URL =
  process.env.NEXT_PUBLIC_FLEET_API_URL || "http://localhost:5001/graphql";

const request = async (query, { variables, signal } = {}) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Fleet service responded with ${response.status}`);
  }

  const { data, errors } = await response.json();

  if (errors?.length) {
    throw new Error(errors[0].message);
  }

  return data;
};

export const fetchVehicles = async (options) => {
  const { vehicles } = await request(
    `query Vehicles {
      vehicles {
        id
        trailer_number
        vehicle_type
        driver_name
        cargo
        status
        origin
        destination
        current_location
        latitude
        longitude
        speed_kmph
        loading_temperature
        compartments { name set_temperature temperature }
        load_weight_kg
        load_capacity_kg
        distance_total_km
        distance_covered_km
        distance_remaining_km
        eta
        updated_at
      }
    }`,
    options
  );

  return vehicles;
};

export const fetchVehicleRoute = async (vehicleId, options) => {
  const { vehicleRoute } = await request(
    `query VehicleRoute($vehicle_id: ID!) {
      vehicleRoute(vehicle_id: $vehicle_id) {
        latitude
        longitude
        distance_km
        location
        temperatures
      }
    }`,
    { ...options, variables: { vehicle_id: vehicleId } }
  );

  return vehicleRoute;
};
