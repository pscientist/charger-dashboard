---
title: Building a React Energy Dashboard with Custom Hooks, Context and Polling
published: false
tags: react, typescript, webdev, beginners
series: Building an EV Energy Dashboard
---

What happens if I poll my energy API every five seconds and the server takes five seconds to respond?

That question came up as I planned the switch from mock data to live readings on my EV charging dashboard. First, I had to decide where those readings should live.

## 1. Call the custom hook once

My solar, home battery and EV cards all use the same `EnergySnapshot`. I could call `useEnergySnapshot()` inside each card, but if the hook manages its own state and fetches on mount, each card starts a separate request.

Instead, I’ll call it once in `Dashboard`, handle loading and errors there, and pass each card the readings it needs.

## 2. Consider the cost of Context

A shared provider could call the hook once and let every card read the same data, loading status and error.

Here’s the catch. Say the home battery goes from 60% to 61% while the EV sits idle. When the provider publishes a new snapshot, the EV card re-renders too, even if it only reads `evPercent`.

For a few lightweight cards, that may be fine. I’d measure before optimising.

## 3. Let each request finish

`setInterval` won’t wait for a response. If a request takes seven seconds, the next one starts while it’s still running.

With recursive `setTimeout`, I schedule the next poll after each request settles, even if it fails.

```text
Fetch (5s) → Wait (5s) → Fetch (5s) → Wait (5s) → …
```

That puts ten seconds between request starts. I’ll keep the last successful readings visible during each refresh so the dashboard stays usable.

## Coming up

I’ll use React Profiler to see which cards re-render, then explore Zustand selectors, TanStack Query and alternatives to polling.
