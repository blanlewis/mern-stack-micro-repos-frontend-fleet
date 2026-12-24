"use client";

import { useMemo, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import { DataGrid } from "@mui/x-data-grid";

import StatusChip from "@/components/StatusChip";
import { formatEta, formatKm, VEHICLE_STATUS } from "@/utils/format";

const SEARCH_FIELDS = [
  "trailer_number",
  "driver_name",
  "cargo",
  "origin",
  "destination",
  "current_location",
];

const COLUMNS = [
  { field: "trailer_number", headerName: "Trailer", width: 145 },
  {
    field: "status",
    headerName: "Status",
    width: 110,
    renderCell: ({ value }) => <StatusChip status={value} />,
  },
  {
    field: "current_location",
    headerName: "Current location",
    minWidth: 145,
    flex: 1,
  },
  {
    field: "route",
    headerName: "Route",
    minWidth: 190,
    flex: 1,
    valueGetter: (value, row) => `${row.origin} → ${row.destination}`,
  },
  {
    field: "distance_remaining_km",
    headerName: "Remaining",
    type: "number",
    width: 105,
    valueFormatter: formatKm,
  },
  {
    field: "eta",
    headerName: "ETA",
    width: 145,
    valueFormatter: formatEta,
  },
  { field: "driver_name", headerName: "Driver", width: 145 },
  { field: "vehicle_type", headerName: "Type", width: 105 },
];

export default function FleetTable({
  vehicles,
  isLoading,
  selectedId,
  onSelect,
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(null);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();

    return vehicles.filter(
      (vehicle) =>
        (!status || vehicle.status === status) &&
        SEARCH_FIELDS.some((field) =>
          vehicle[field].toLowerCase().includes(term)
        )
    );
  }, [vehicles, search, status]);

  const filters = [
    { key: null, label: "All", count: vehicles.length },
    ...Object.entries(VEHICLE_STATUS).map(([key, { label }]) => ({
      key,
      label,
      count: vehicles.filter((vehicle) => vehicle.status === key).length,
    })),
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, p: 1 }}>
        <TextField
          size="small"
          placeholder="Search trailer, driver or place"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ flex: "1 1 220px" }}
          slotProps={{
            htmlInput: { "aria-label": "Search trailer, driver or place" },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 0.5 }}>
          {filters.map(({ key, label, count }) => (
            <Chip
              key={label}
              size="small"
              label={`${label} ${count}`}
              color={status === key ? "primary" : "default"}
              onClick={() => setStatus(key)}
              aria-pressed={status === key}
            />
          ))}
        </Box>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <DataGrid
          aria-label="Fleet"
          rows={rows}
          columns={COLUMNS}
          loading={isLoading}
          density="compact"
          hideFooter
          disableColumnMenu
          rowSelectionModel={{
            type: "include",
            ids: new Set(selectedId ? [selectedId] : []),
          }}
          onRowClick={({ id }) => onSelect(id)}
          onCellKeyDown={({ id }, event) => {
            if (event.key === "Enter") onSelect(id);
          }}
          localeText={{ noRowsLabel: "No trailers to show" }}
          sx={{
            border: 0,
            borderTop: 1,
            borderColor: "divider",
            borderRadius: 0,
            "& .MuiDataGrid-row": { cursor: "pointer" },
            "& .MuiDataGrid-cell:focus": { outline: "none" },
          }}
        />
      </Box>
    </Box>
  );
}
