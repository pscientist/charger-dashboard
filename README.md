# Energy dashboard

Use Node.js 24 and run `npm ci`, then `npm run dev`. Open http://localhost:3000.
For a production build, run `npm run build` followed by `npm start`.
Both launch commands run Next.js and the demo WebSocket server together.

## Check live readings

Open the browser Network panel and select the WebSocket ending in `/energy`.
The server sends both homes immediately and every five seconds. The toolbar
shows **Live** after the first valid message. The refresh button still calls
`/api/energy` on demand.

To test recovery, run `npx next dev` and `npm run socket` in separate terminals
instead of using the combined launcher. Stop the socket process. The toolbar
shows **Reconnecting** and the dashboard polls HTTP every five seconds.
Restart the socket process. Once a reading arrives, polling stops. Retry
delays start at one second and increase up to 30 seconds.

## Hosting

The demo uses `ws://localhost:3001/energy` when opened on localhost.
For a different port set `ENERGY_WS_PORT` for the socket process and
`NEXT_PUBLIC_ENERGY_WS_URL` for Next.js before starting development or building.
The socket server reads environment variables directly from the shell.
For HTTPS, proxy a secure `wss://` URL to the long-running socket process.
The demo broadcasts simulated readings to all connected clients.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
