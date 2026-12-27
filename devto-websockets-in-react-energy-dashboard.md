---
title: "WebSockets in React: Keeping an Energy Dashboard Live"
published: false
description: "A practical walkthrough of a WebSocket server, a React client, reconnects, and an HTTP fallback."
tags: javascript, react, typescript, websocket
---

Imagine checking your energy dashboard every few seconds to ask, “Anything new?” That works, but it is a little like repeatedly calling a friend to see whether they have an update.

With a WebSocket, you open a connection once. The server can then send a new reading as soon as it has one—more like keeping a phone line open.

This article walks through how a small energy dashboard uses that connection, how the browser handles disconnects, and how HTTP polling provides a backup.

## HTTP requests versus a WebSocket

An ordinary HTTP request is a question and an answer:

```text
Browser: What are the readings?
Server:  Here they are.
```

If the browser wants fresh data later, it makes another request. This is called polling.

A WebSocket starts with an HTTP-based handshake, then upgrades to a persistent connection. Both sides can send messages over that connection. In this dashboard, the server pushes readings to the browser; the browser does not send readings back.

```text
Browser: Let's open a live connection.
Server:  Connected.
Server:  Here are the readings.
Server:  Here are the latest readings.
Server:  Here are the latest readings.
```

The connection is not a guarantee that the network will stay healthy forever. The browser still needs to handle silence, disconnects, and reconnect attempts.

## The server sends readings to connected browsers

The demo server uses the `ws` package. It listens on port `3001` at the `/energy` path, sends a reading as soon as a browser connects, and broadcasts updated readings every five seconds.

Here is the core idea:

```js
const server = new WebSocketServer({
  port: 3001,
  path: "/energy",
});

server.on("connection", socket => {
  socket.send(JSON.stringify(getEnergyReadings()));
});

setInterval(() => {
  const message = JSON.stringify(getEnergyReadings());

  for (const socket of server.clients) {
    if (socket.readyState === WebSocket.OPEN && !socket.bufferedAmount) {
      socket.send(message);
    }
  }
}, 5000);
```

Think of the server as a radio station and each open socket as a listener. The server sends the same update to every connected listener. The `readyState` check avoids sending to a connection that is no longer open; `bufferedAmount` avoids adding more data when that socket already has unsent data queued.

The initial message matters: a browser gets data immediately instead of waiting for the first five-second broadcast.

## The browser opens the connection

The browser uses the built-in `WebSocket` API. The dashboard can use a configured URL, or construct one from the page's hostname:

```ts
const protocol = location.protocol === "https:" ? "wss" : "ws";
const url =
  process.env.NEXT_PUBLIC_ENERGY_WS_URL ||
  `${protocol}://${location.hostname}:3001/energy`;

const socket = new WebSocket(url);
```

Use `wss://` for secure pages served over HTTPS. Browsers generally block an insecure `ws://` connection from an HTTPS page.

Creating a `WebSocket` does not mean it has connected successfully yet. The browser reports events such as messages and closure separately, so the client needs handlers for those events.

## Keep the React effect focused on setup and cleanup

The dashboard's `useEffect` starts the socket helper and returns its cleanup function:

```tsx
useEffect(() => startEnergySocket({
  url: getEnergySocketUrl(),
  onReconnect: () => setStatus("reconnecting"),
  onReadings: readings => {
    void client.cancelQueries({ queryKey: energyQuery.queryKey });
    client.setQueryData(energyQuery.queryKey, readings);
    setStatus("live");
  },
}), [client]);
```

This is a useful React pattern: an effect starts an external process, then returns a function that stops it. The connection helper owns the socket details; the hook decides what a reconnect or a new reading means to the dashboard.

When a valid update arrives, the hook writes it into the TanStack Query cache. The cards all read from that shared cache, so they update without each card opening its own socket.

Canceling an in-progress HTTP query before updating the cache helps prevent an older HTTP response from replacing a newer pushed reading.

## Treat every message as untrusted input

A WebSocket message arrives as data, not as a TypeScript object. The client first parses the JSON and then checks that it matches the shape the dashboard expects:

```ts
function parseEnergyMessage(data: unknown): EnergySnapshot[] | undefined {
  if (typeof data !== "string") return undefined;

  let readings: unknown;
  try {
    readings = JSON.parse(data);
  } catch {
    return undefined;
  }

  return isSnapshotList(readings) ? readings : undefined;
}
```

The `isSnapshotList` check verifies that there is one reading for each expected home, that the numeric fields are finite numbers, and that `readyAt` is a string. Invalid or malformed messages are ignored rather than written into the cache.

This is similar to checking a package label before putting it on a shelf: the connection tells us where the package came from, but the contents still need to be checked.

## Detect a quiet connection and reconnect

A socket can remain technically open even when useful messages have stopped arriving. The client starts a silence timer and resets it when a valid reading arrives. If the server is quiet for 15 seconds, the client closes that socket and schedules a reconnect.

The reconnect delay uses exponential backoff:

```text
1 second → 2 seconds → 4 seconds → 8 seconds → ... → 30 seconds maximum
```

This is like waiting longer between knocks when nobody answers. It avoids hammering a server that may be offline. Once a valid message arrives, the delay resets to one second.

The client keeps separate timer IDs for the silence timeout and the reconnect attempt. They represent different jobs: one watches for a quiet connection; the other waits before trying again. When the React component unmounts, cleanup marks the connection as stopped, clears both timers, and closes the socket.

## Keep HTTP polling as a backup

WebSockets are great for live updates, but a dashboard should still be useful if the socket server is temporarily unavailable. This app uses HTTP polling only while reconnecting:

```ts
useQuery({
  ...energyQuery,
  enabled: status === "reconnecting",
  refetchInterval: status === "reconnecting" ? 5000 : false,
});
```

When the socket reconnects and a valid reading arrives, the status becomes `"live"` and the HTTP polling stops. The user can also still request a manual refresh.

This gives the app two paths to fresh data:

```text
Normal:       WebSocket pushes readings
Reconnecting: HTTP polling continues while the socket retries
Recovered:    A valid socket message arrives; HTTP polling stops
```

## Putting the pieces together

The communication flow is:

1. The browser opens a WebSocket to `/energy`.
2. The server sends an initial JSON snapshot, then broadcasts new snapshots every five seconds.
3. The browser parses and validates each message.
4. Valid readings update the shared query cache, and the dashboard shows a live status.
5. If the socket closes or goes quiet, the browser switches to HTTP polling and retries with increasing delays.
6. When a valid socket message arrives again, the dashboard returns to live updates and stops polling.

WebSockets do not remove the need for error handling. They change the shape of communication: instead of repeatedly asking for updates, the client keeps a connection open and listens. With validation, cleanup, reconnects, and a fallback in place, that live connection can make the UI feel immediate without making it fragile.

## A few production considerations

This is a small demo, but the same structure scales to real applications. Before deploying, consider:

- Use `wss://` and authenticate connections when readings are private.
- Validate the message shape on the server as well as the client.
- Limit payload sizes and decide which origins are allowed to connect.
- Decide what should happen when a client receives messages faster than it can process them.
- Monitor connection failures and reconnect rates so outages are visible.

The important idea is to treat the socket as a managed resource: open it, validate what comes through it, recover when it fails, and always close it when the UI no longer needs it.
