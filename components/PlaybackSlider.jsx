"use client";

import FlagIcon from "@mui/icons-material/Flag";
import SportsScoreIcon from "@mui/icons-material/SportsScore";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Slider from "@mui/material/Slider";

import { formatKm } from "@/utils/format";

export default function PlaybackSlider({ vehicle, isLive, onChange }) {
  return (
    <Paper
      elevation={3}
      sx={{
        position: "absolute",
        zIndex: 1000,
        left: 16,
        right: 16,
        bottom: 28,
        display: "flex",
        alignItems: "center",
        gap: 2,
        px: 1.5,
        bgcolor: "rgba(255, 255, 255, 0.92)",
      }}
    >
      <FlagIcon titleAccess={`Start: ${vehicle.origin}`} />
      <Slider
        aria-label="Trip position"
        min={0}
        max={vehicle.distance_total_km}
        step={0.1}
        value={vehicle.distance_covered_km}
        onChange={(event, value) => onChange(value)}
        valueLabelDisplay="auto"
        valueLabelFormat={formatKm}
        getAriaValueText={formatKm}
      />
      <SportsScoreIcon titleAccess={`Destination: ${vehicle.destination}`} />
      <Button
        size="small"
        variant={isLive ? "contained" : "outlined"}
        color="error"
        disableElevation
        aria-pressed={isLive}
        onClick={() => onChange(null)}
        sx={{ flexShrink: 0 }}
      >
        Live
      </Button>
    </Paper>
  );
}
