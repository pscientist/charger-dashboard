# EnergyClear

EnergyClear is a live home energy dashboard. See how much power your solar panels are generating, how much your home and EV are using, and how much charge is left in your home battery.

The demo streams simulated readings for two homes every five seconds. You can explore it without a smart meter, charger, or API key.

![EnergyClear dashboard showing solar generation, home consumption, battery level and EV charging](public/energyclear-dashboard.png)

## Explore the dashboard

- Switch between **My home** and **Beach house** to see each property's energy flow.
- Check current solar output in kW alongside today's total generation in kWh.
- Set a target charge and ready time for each EV. These demo settings reset when you reload the page.
- Follow the **Live** timestamp or refresh the readings manually.

## Download and run

Install [Node.js 24](https://nodejs.org/en/download) with npm. Then clone the repository with Git.

```sh
git clone https://github.com/pscientist/charger-dashboard.git
cd charger-dashboard
```

You can also [download the ZIP](https://github.com/pscientist/charger-dashboard/archive/refs/heads/main.zip), extract it, and open a terminal in the extracted folder.

From the project folder, install the dependencies and start the demo.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The command starts both Next.js and the WebSocket server on port 3001. The toolbar shows **Live** when the first reading arrives. Press **Ctrl+C** to stop both processes.

## Tech stack

| Layer | Technology |
| --- | --- |
| Dashboard and HTTP API | Next.js 16 App Router, React 19, TypeScript |
| Styling | Custom CSS |
| Data fetching and caching | TanStack Query v5 |
| Live readings | Node.js, ws, browser WebSocket API |
| Development tools | ESLint, concurrently, npm |

## Development

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Create a production build |
| `npm start` | Run the production build and WebSocket server |
| `npm run socket` | Run the WebSocket server alone |

### Test connection recovery

With the combined launcher stopped, run `npx next dev` and `npm run socket` in separate terminals. Open the dashboard and wait for **Live**.

1. Stop the socket server. The toolbar shows **Reconnecting** and the dashboard polls `/api/energy` every five seconds.
2. Restart it with `npm run socket`. Polling stops when the next live reading arrives.

WebSocket retries start one second apart and back off to 30 seconds. To inspect incoming readings, open the browser's Network panel and select the WebSocket ending in `/energy`.

### Hosting

The local demo connects to `ws://localhost:3001/energy`. To change the port, set `ENERGY_WS_PORT` in the socket server's shell and set `NEXT_PUBLIC_ENERGY_WS_URL` to the matching full URL before starting Next.js or building for production.

For HTTPS deployments, proxy a secure `wss://` URL to the long-running socket process. All connected clients receive the same simulated readings.
