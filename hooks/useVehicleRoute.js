import { useEffect, useState } from "react";

import { fetchVehicleRoute } from "@/services/fleetService";

const EMPTY_ROUTE = [];

export default function useVehicleRoute(vehicleId) {
  const [result, setResult] = useState({ vehicleId: null, route: EMPTY_ROUTE });

  useEffect(() => {
    if (!vehicleId) return undefined;

    const controller = new AbortController();

    fetchVehicleRoute(vehicleId, { signal: controller.signal })
      .then((route) => setResult({ vehicleId, route }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ vehicleId, route: EMPTY_ROUTE, error });
        }
      });

    return () => controller.abort();
  }, [vehicleId]);

  // Never hand back the previous vehicle's route while the next one loads.
  return result.vehicleId === vehicleId
    ? { route: result.route, error: result.error ?? null }
    : { route: EMPTY_ROUTE, error: null };
}
