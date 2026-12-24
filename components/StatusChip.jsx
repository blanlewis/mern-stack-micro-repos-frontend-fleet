import Chip from "@mui/material/Chip";

import { VEHICLE_STATUS } from "@/utils/format";

export default function StatusChip({ status }) {
  const { label, color } = VEHICLE_STATUS[status];

  return <Chip size="small" variant="outlined" label={label} color={color} />;
}
