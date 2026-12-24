# Fleet Real-Time Visibility (frontend)

Next.js, MUI and Leaflet. Runs on port 3001 and needs the fleet service on port 5001.

    npm install
    npm run dev

Open http://localhost:3001. It redirects to `/fleet`.

## Structure

- `app/fleet/page.jsx`: the page. Decides between standalone and host menu.
- `components/`: table, map, slider and cards.
- `hooks/`: live vehicles (refreshed every 5 seconds) and the selected route.
- `services/fleetService.js`: GraphQL calls.
- `utils/`: playback calculations and formatting.

Set `NEXT_PUBLIC_FLEET_API_URL` (see `.env.example`) when the service is not on localhost. Next.js reads it at build time.

## Shared UI

`@tms/shared-ui` is installed from the folder next to this one. After editing it, run `npm run update:shared-ui` and restart.

Before deploying from separate repositories, push the shared UI to GitHub and change the dependency to `github:<owner>/mern-stack-micro-repos-shared-ui`.

## Running inside the host (multi-zones)

Pages are under `/fleet` and assets under `/fleet-static`. The host must:

1. Rewrite `/fleet`, `/fleet/:path*` and `/fleet-static/:path*` to this app.
2. Set the request header `x-tms-host: true` on `/fleet` requests, in its `proxy.js`.

With that header the side menu shows all three applications. Without it, only Fleet Visibility.
