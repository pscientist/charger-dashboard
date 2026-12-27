---
title: From Polling to WebSockets in a React Dashboard
published: false
tags: react, websocket, typescript, beginners
series: Building an EV Energy Dashboard
---

Imagine you manage a restaurant. Every five seconds, you call the kitchen.

> “How many pizzas are left?”
>
> “Ten.”
>
> “How many now?”
>
> “Still ten.”

That’s **polling**. In Part 3, my dashboard did the same thing. Every five seconds, it asked `/api/energy` for the latest readings.

Now imagine you leave the phone line open. The chef can call out “Nine pizzas left!” and you can update the menu board. Nobody has to dial again.

That’s the idea behind a **WebSocket**. In Part 4, I’ll keep the same five-second rhythm. The difference is who starts each update. The server sends the readings without waiting for the browser to ask.

## Who does what?

| In the restaurant | In the dashboard |
| --- | --- |
| The open phone line carries the chef’s updates. | **WebSocket** delivers the readings. |
| The manager keeps the menu board up to date. | **TanStack Query** stores the latest readings in a shared cache. |
| Each display shows its own menu item. | **React** renders each card using the value its selector picks. |

If we already have a WebSocket, why keep TanStack Query? Think about what happens when the chef stops talking. The phone line goes quiet, but you can still look up how many pizzas are left on the board.

Let’s follow one update from the kitchen to the battery card.

## 1. The server sends the readings

In `energy-server.mjs`, the server sends this message as soon as a browser connects.

```js
socket.send(JSON.stringify(getEnergyReadings()));
```

`getEnergyReadings()` creates the same demo readings for both homes that I use in the HTTP route. `JSON.stringify()` turns them into text so I can send them over the connection.

Every five seconds, the server sends a fresh set of readings to all connected dashboards.

## 2. The dashboard updates the shared cache

The toolbar calls `useEnergyStatus()` from `app/hooks/useEnergyDataWithTS.ts`. This hook opens one connection for the whole dashboard inside a React `useEffect`.

```ts
currentSocket = new WebSocket(url);
```

When a message arrives, the browser runs `onmessage`. Here’s a simplified version of that handler.

```ts
currentSocket.onmessage = event => {
  const readings = JSON.parse(event.data);
  if (!isSnapshotList(readings)) return;

  client.setQueryData(energyQuery.queryKey, readings);
  setStatus("live");
};
```

`JSON.parse()` turns the text back into JavaScript data. `isSnapshotList()` checks that we received the expected homes and readings. The full handler also catches invalid JSON.

The line that connects WebSocket to TanStack Query is easy to miss.

```ts
client.setQueryData(energyQuery.queryKey, readings);
```

I get `client` from `useQueryClient()`. The query key is still `["energy"]`, so this line updates the same cache entry our cards already read in Part 3.

## 3. The battery card checks its percentage

Here’s the selector from Part 3. I didn’t have to change it.

```tsx
const percent = useEnergySelector(index, home => home.battery.percent);
```

Imagine these two messages arrive five seconds apart.

| Message | Solar power | Battery |
| --- | --- | --- |
| First | 5.2 kW | 68% |
| Second | 5.3 kW | 68% |

The energy flow diagram needs the new solar reading. The battery selector still returns `68`, so TanStack Query can skip notifying the battery card about this update.

It’s like selling a pizza. The pizza count changes, and the pasta display can stay exactly as it is.

## What if the line goes quiet?

If the connection closes or we go 15 seconds without a valid reading, the toolbar shows **Reconnecting**. The dashboard goes back to polling every five seconds while it tries to reconnect.

As soon as a valid WebSocket message arrives, the toolbar shows **Live** and polling stops. The refresh button still works whenever I want to check manually.

## See it in your browser

1. With Node.js 24 installed, run `npm ci` and then `npm run dev`. This starts both servers.
2. Open [the dashboard](http://localhost:3000) and open the **Network** tab in Chrome DevTools.
3. Select **WS** and reload the page. Choose the connection ending in `/energy` and open **Messages**.
4. Watch for about 35 seconds. A message arrives every five seconds, but the demo battery percentage changes only every 30 seconds.

That’s the part I find easiest to remember. **WebSocket delivers the readings. TanStack Query remembers them. React shows the values each card cares about.**
