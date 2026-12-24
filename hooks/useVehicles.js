import { useEffect, useState } from "react";

import { fetchVehicles } from "@/services/fleetService";

const POLL_INTERVAL_MS = 5000;

// Live fleet. Keeps the last good data on screen if a refresh fails.
export default function useVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let timer;

    const load = async () => {
      try {
        const data = await fetchVehicles({ signal: controller.signal });
        if (controller.signal.aborted) return;
        setVehicles(data);
        setError(null);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(loadError);
      }

      setIsLoading(false);
      timer = setTimeout(load, POLL_INTERVAL_MS);
    };

    load();

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, []);

  return { vehicles, isLoading, error };
}
