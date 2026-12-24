export const VEHICLE_STATUS = {
  IN_TRANSIT: { label: "In transit", color: "success", hex: "#2e7d32" },
  DELAYED: { label: "Delayed", color: "warning", hex: "#ed6c02" },
  STOPPED: { label: "Stopped", color: "error", hex: "#d32f2f" },
  DELIVERED: { label: "Delivered", color: "default", hex: "#757575" },
};

const TEMPERATURE_TOLERANCE = 2;

const numberFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});
const etaFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export const formatKm = (value) => `${numberFormat.format(value)} km`;

export const formatKg = (value) => `${numberFormat.format(value)} kg`;

export const formatTemperature = (value) =>
  value === null ? "–" : `${value.toFixed(1)} °C`;

export const formatEta = (value) =>
  value ? etaFormat.format(new Date(value)) : "Arrived";

export const isOutOfRange = ({ temperature, set_temperature }) =>
  temperature !== null &&
  Math.abs(temperature - set_temperature) > TEMPERATURE_TOLERANCE;
