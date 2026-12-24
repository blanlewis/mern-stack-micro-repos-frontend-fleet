"use client";

import "leaflet/dist/leaflet.css";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import Box from "@mui/material/Box";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";

import PlaybackSlider from "@/components/PlaybackSlider";
import { VEHICLE_STATUS } from "@/utils/format";
import { splitRoute } from "@/utils/playback";

const INDIA_CENTER = [22, 79];
const FLEET_ZOOM = 5;
const VEHICLE_ZOOM = 12;
const TRUCK_PATH =
  "M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5m13.5-9 1.96 2.5H17V9.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5";

const createTruckIcon = (status, isSelected) =>
  L.divIcon({
    className: `truck-marker${isSelected ? " truck-marker-selected" : ""}`,
    iconSize: [42, 42],
    html: `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="${TRUCK_PATH}"/></svg><span style="background:${VEHICLE_STATUS[status].hex}"></span>`,
  });

const TRUCK_ICONS = Object.fromEntries(
  Object.keys(VEHICLE_STATUS).map((status) => [
    status,
    {
      normal: createTruckIcon(status, false),
      selected: createTruckIcon(status, true),
    },
  ])
);

// Moves the map: whole fleet, zoom to the selected trailer, follow the slider.
function MapCamera({ vehicles, vehicle, playbackKm }) {
  const map = useMap();
  const vehicleId = vehicle?.id ?? null;
  const hasVehicles = vehicles.length > 0;
  // The camera should react to a selection, not to every live update, so the
  // latest positions are read from a ref.
  const latest = useRef({ vehicles, vehicle });

  useEffect(() => {
    latest.current = { vehicles, vehicle };
  });

  useEffect(() => {
    // The panes and the cards change the map's size without a window resize.
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (!hasVehicles) return;

    const { vehicles: fleet, vehicle: selected } = latest.current;

    if (vehicleId) {
      map.flyTo([selected.latitude, selected.longitude], VEHICLE_ZOOM, {
        duration: 1.2,
      });
    } else {
      map.stop();
      map.fitBounds(
        fleet.map(({ latitude, longitude }) => [latitude, longitude]),
        { padding: [50, 50] }
      );
    }
  }, [map, vehicleId, hasVehicles]);

  useEffect(() => {
    if (playbackKm === null) return;

    const { vehicle: selected } = latest.current;
    map.stop();
    map.panTo([selected.latitude, selected.longitude], { animate: false });
  }, [map, playbackKm]);

  return null;
}

export default function FleetMap({
  vehicles,
  vehicle,
  liveVehicle,
  route,
  playbackKm,
  onSelect,
  onPlaybackChange,
}) {
  const coveredKm = vehicle?.distance_covered_km ?? 0;
  const { covered, remaining } = useMemo(
    () => splitRoute(route, coveredKm),
    [route, coveredKm]
  );
  const hasRoute = vehicle && route.length > 0;

  return (
    <Box
      sx={{
        position: "relative",
        height: "100%",
        // Keeps Leaflet's own z-indexes (up to 1000) below the app bar.
        isolation: "isolate",
        "& .leaflet-container": { height: "100%", font: "inherit" },
        "& .truck-marker": {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          bgcolor: "common.white",
          color: "primary.main",
          boxShadow: 3,
        },
        "& .truck-marker span": {
          position: "absolute",
          top: 1,
          right: 1,
          width: 11,
          height: 11,
          borderRadius: "50%",
          border: "2px solid white",
        },
        "& .truck-marker-selected": { color: "error.main", boxShadow: 8 },
        "& .truck-marker:focus-visible": {
          outline: "3px solid",
          outlineColor: "primary.main",
        },
      }}
    >
      <MapContainer center={INDIA_CENTER} zoom={FLEET_ZOOM}>
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />
        {hasRoute && (
          <>
            <Polyline
              positions={remaining}
              pathOptions={{ color: "#90caf9", weight: 7 }}
            />
            <Polyline
              positions={covered}
              pathOptions={{ color: "#0d47a1", weight: 7 }}
            />
            {[route[0], route[route.length - 1]].map((point) => (
              <CircleMarker
                key={point.distance_km}
                center={[point.latitude, point.longitude]}
                radius={8}
                pathOptions={{ color: "#0d47a1", fillColor: "#fff", fillOpacity: 1 }}
              >
                <Tooltip permanent direction="top" offset={[0, -8]}>
                  {point.location}
                </Tooltip>
              </CircleMarker>
            ))}
            {playbackKm !== null && (
              <CircleMarker
                center={[liveVehicle.latitude, liveVehicle.longitude]}
                radius={8}
                pathOptions={{ color: "#fff", fillColor: "#d32f2f", fillOpacity: 1 }}
              >
                <Tooltip>Live position</Tooltip>
              </CircleMarker>
            )}
          </>
        )}
        {vehicles.map((item) => {
          const isSelected = item.id === vehicle?.id;
          const { latitude, longitude } = isSelected ? vehicle : item;

          return (
            <Marker
              key={item.id}
              position={[latitude, longitude]}
              icon={TRUCK_ICONS[item.status][isSelected ? "selected" : "normal"]}
              title={`${item.trailer_number}, ${VEHICLE_STATUS[item.status].label}`}
              zIndexOffset={isSelected ? 1000 : 0}
              riseOnHover
              eventHandlers={{ click: () => onSelect(item.id) }}
            />
          );
        })}
        <MapCamera
          vehicles={vehicles}
          vehicle={vehicle}
          playbackKm={playbackKm}
        />
      </MapContainer>
      {hasRoute && (
        <PlaybackSlider
          vehicle={vehicle}
          isLive={playbackKm === null}
          onChange={onPlaybackChange}
        />
      )}
    </Box>
  );
}
