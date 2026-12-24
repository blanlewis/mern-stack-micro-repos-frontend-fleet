"use client";

import AcUnitIcon from "@mui/icons-material/AcUnit";
import CloseIcon from "@mui/icons-material/Close";
import DeviceThermostatIcon from "@mui/icons-material/DeviceThermostat";
import PlaceIcon from "@mui/icons-material/Place";
import RouteIcon from "@mui/icons-material/Route";
import ScaleIcon from "@mui/icons-material/Scale";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";

import InfoCard from "@/components/InfoCard";
import StatusChip from "@/components/StatusChip";
import {
  formatEta,
  formatKg,
  formatKm,
  formatTemperature,
  isOutOfRange,
} from "@/utils/format";

function Detail({ children }) {
  return (
    <Typography variant="body2" sx={{ color: "text.secondary" }}>
      {children}
    </Typography>
  );
}

function CompartmentRow({ compartment }) {
  const isAlert = isOutOfRange(compartment);

  return (
    <Box
      component="li"
      sx={{ display: "flex", alignItems: "center", gap: 1, typography: "body2" }}
    >
      <Box component="span" sx={{ width: 50 }}>
        {compartment.name}
      </Box>
      <Box
        component="span"
        sx={{
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
          color: isAlert ? "error.main" : "text.primary",
        }}
      >
        {formatTemperature(compartment.temperature)}
      </Box>
      <Box component="span" sx={{ color: "text.secondary" }}>
        set {compartment.set_temperature} °C
      </Box>
      {isAlert && (
        <WarningAmberIcon
          color="error"
          titleAccess="Out of range"
          sx={{ fontSize: 18 }}
        />
      )}
    </Box>
  );
}

const getPositionLabel = ({ isLive, isPlanned }) => {
  if (isLive) return "Live";
  return isPlanned ? "Planned, not reached yet" : "Earlier in this trip";
};

export default function VehicleCards({ vehicle, isLive, isPlanned, onClose }) {
  const isReefer = vehicle.compartments.length > 0;
  const loadPercent = Math.round(
    (vehicle.load_weight_kg / vehicle.load_capacity_kg) * 100
  );
  const distancePercent =
    (vehicle.distance_covered_km / vehicle.distance_total_km) * 100;

  return (
    <Box
      component="section"
      aria-label={`Details for ${vehicle.trailer_number}`}
      sx={{
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "grey.50",
        p: 1.5,
        maxHeight: "45%",
        overflowY: "auto",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 1.5, mb: 1 }}>
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
          {vehicle.trailer_number}
        </Typography>
        <StatusChip status={vehicle.status} />
        <Detail>
          {vehicle.driver_name}, {vehicle.cargo.toLowerCase()}
        </Detail>
        <IconButton
          size="small"
          onClick={onClose}
          aria-label="Close details and show the whole fleet"
          sx={{ ml: "auto" }}
        >
          <CloseIcon />
        </IconButton>
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        }}
      >
        <InfoCard
          icon={DeviceThermostatIcon}
          title="Loading temperature"
          value={isReefer ? formatTemperature(vehicle.loading_temperature) : "Not monitored"}
        >
          <Detail>
            {isReefer ? `Measured at ${vehicle.origin}` : "Dry trailer"}
          </Detail>
        </InfoCard>
        <InfoCard
          icon={AcUnitIcon}
          title="Compartment temperature"
          value={isReefer ? null : "Not monitored"}
        >
          {isReefer ? (
            <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, mt: 0.5 }}>
              {vehicle.compartments.map((compartment) => (
                <CompartmentRow key={compartment.name} compartment={compartment} />
              ))}
            </Box>
          ) : (
            <Detail>Dry trailer</Detail>
          )}
        </InfoCard>
        <InfoCard
          icon={ScaleIcon}
          title="Loading capacity"
          value={`${loadPercent}% full`}
        >
          <LinearProgress
            variant="determinate"
            value={loadPercent}
            aria-label="Load"
            sx={{ my: 0.75 }}
          />
          <Detail>
            {formatKg(vehicle.load_weight_kg)} of{" "}
            {formatKg(vehicle.load_capacity_kg)}
          </Detail>
        </InfoCard>
        <InfoCard
          icon={PlaceIcon}
          title={isLive ? "Current location" : "Location"}
          value={vehicle.current_location}
        >
          <Detail>{getPositionLabel({ isLive, isPlanned })}</Detail>
          {isLive && (
            <Detail>
              {vehicle.speed_kmph > 0
                ? `Moving at ${vehicle.speed_kmph} km/h`
                : "Not moving"}
            </Detail>
          )}
        </InfoCard>
        <InfoCard
          icon={RouteIcon}
          title="Distance"
          value={`${formatKm(vehicle.distance_remaining_km)} to go`}
        >
          <LinearProgress
            variant="determinate"
            value={distancePercent}
            aria-label="Distance covered"
            sx={{ my: 0.75 }}
          />
          <Detail>
            {formatKm(vehicle.distance_covered_km)} of{" "}
            {formatKm(vehicle.distance_total_km)} covered
          </Detail>
          <Detail>
            {vehicle.eta ? `ETA ${formatEta(vehicle.eta)}` : "Delivered"}
          </Detail>
        </InfoCard>
      </Box>
    </Box>
  );
}
