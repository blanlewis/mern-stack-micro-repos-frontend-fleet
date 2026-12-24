import { headers } from "next/headers";
import { AppShell } from "@tms/shared-ui";
import { HOST_HEADER } from "@tms/shared-ui/navigation";

import FleetVisibility from "@/components/FleetVisibility";

export default async function FleetPage() {
  // Opened through the host: all applications in the menu. Opened directly:
  // only this one. One deployment serves both.
  const isHost = (await headers()).get(HOST_HEADER) === "true";

  return (
    <AppShell appKey="fleet" isHost={isHost} title="Fleet Real-Time Visibility">
      <FleetVisibility />
    </AppShell>
  );
}
