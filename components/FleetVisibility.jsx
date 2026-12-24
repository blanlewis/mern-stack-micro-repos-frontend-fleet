"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import { SplitPane } from "@tms/shared-ui";

import FleetTable from "@/components/FleetTable";
import VehicleCards from "@/components/VehicleCards";
import useVehicleRoute from "@/hooks/useVehicleRoute";
import useVehicles from "@/hooks/useVehicles";
import { getVehicleAt } from "@/utils/playback";

// Leaflet needs the browser's window object, so it can't render on the server.
const FleetMap = dynamic(() => import("@/components/FleetMap"), { ssr: false });

export default function FleetVisibility() {
  const [selectedId, setSelectedId] = useState(null);
  // Slider position in km from the origin. null follows the live position.
  const [playbackKm, setPlaybackKm] = useState(null);

  const { vehicles, isLoading, error } = useVehicles();
  const { route, error: routeError } = useVehicleRoute(selectedId);

  const liveVehicle = vehicles.find(({ id }) => id === selectedId) ?? null;
  const vehicle =
    liveVehicle && getVehicleAt(liveVehicle, route, playbackKm);

  const handleSelect = (id) => {
    setSelectedId(id);
    setPlaybackKm(null);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {error && (
        <Alert severity="error" square>
          Can&apos;t reach the fleet service. Retrying every few seconds
          {vehicles.length > 0 && ", showing the last known positions"}.
        </Alert>
      )}
      {routeError && (
        <Alert severity="warning" square>
          The route for this trailer couldn&apos;t be loaded. Select it again
          to retry.
        </Alert>
      )}
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <SplitPane
          left={
            <FleetTable
              vehicles={vehicles}
              isLoading={isLoading}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          }
          right={
            <FleetMap
              vehicles={vehicles}
              vehicle={vehicle}
              liveVehicle={liveVehicle}
              route={route}
              playbackKm={playbackKm}
              onSelect={handleSelect}
              onPlaybackChange={setPlaybackKm}
            />
          }
        />
      </Box>
      {vehicle && (
        <VehicleCards
          vehicle={vehicle}
          isLive={playbackKm === null}
          isPlanned={
            playbackKm !== null && playbackKm > liveVehicle.distance_covered_km
          }
          onClose={() => handleSelect(null)}
        />
      )}
    </Box>
  );
}
