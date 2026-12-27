---
title: How TanStack Query and React.memo Work Together to Skip Re-renders
published: false
tags: react, typescript, webdev, beginners
series: Building an EV Energy Dashboard
---

My dashboard polls the energy API every five seconds. Solar power changes on every poll, but the battery percentage changes only once every 30 seconds.

So if the battery still reads **68%**, why would React run my battery card again?

In the first part of this series, I decided to fetch the readings once in the dashboard and pass each card the data it needs. I’ve kept that design and moved the polling into TanStack Query. That gives me a way to try a small experiment with a single setting.

## Two readings, two objects

Here’s a simplified version of my battery card.

```tsx
import { memo } from "react";

type Battery = { percent: number };

const BatteryCard = memo(function BatteryCard({
  battery,
}: {
  battery: Battery;
}) {
  return <p>Battery {battery.percent}%</p>;
});
```

When the parent re-renders, React’s `memo()` compares each prop with its previous value using `Object.is()` by default. My card has just one prop, `battery`.

Try this in the browser console.

```js
const previous = { percent: 68 };
const incoming = { percent: 68 };

Object.is(previous.percent, incoming.percent); // true
Object.is(previous, incoming);                 // false
```

The numbers match. The objects occupy different places in memory. That’s what happens when I parse the same JSON twice with `response.json()`.

React compares the two objects by reference. It doesn’t look inside them to check whether `percent` changed.

## Before — turn off structural sharing

TanStack Query enables structural sharing by default. I’ll switch it off for the first run so I can see what `memo()` does on its own.

This example uses the first home in my API’s array. It assumes a `QueryClientProvider` is already in place and the card above is in the same file.

```tsx
import { useQuery } from "@tanstack/react-query";

type Reading = {
  solar: { powerKW: number };
  battery: Battery;
};

async function fetchEnergy(): Promise<Reading[]> {
  const response = await fetch("/api/energy", { cache: "no-store" });
  if (!response.ok) throw new Error("Couldn’t fetch energy readings");
  return response.json();
}

function Dashboard() {
  const { data, error } = useQuery({
    queryKey: ["energy"],
    queryFn: fetchEnergy,
    refetchInterval: 5000,
    structuralSharing: false,
  });

  const home = data?.[0];
  if (!home) return <p>{error ? error.message : "Waiting for readings…"}</p>;

  return (
    <>
      <p>Solar {home.solar.powerKW} kW</p>
      <BatteryCard battery={home.battery} />
    </>
  );
}
```

Solar power goes from 5.2 kW to 5.3 kW. The dashboard re-renders and passes a freshly parsed battery object to the card. Even though the battery still reads 68%, the prop comparison fails and React renders the card again.

I might never notice by looking at the page. React can run the component, see that the text still says “Battery 68%” and leave the DOM alone.

## After — let TanStack Query reuse unchanged objects

I’ll delete one line. Everything else, including the card and its `memo()` wrapper, stays the same.

```diff
 const { data, error } = useQuery({
   queryKey: ["energy"],
   queryFn: fetchEnergy,
   refetchInterval: 5000,
-  structuralSharing: false,
 });
```

When the response arrives, TanStack Query compares the new JSON data with the previous cached data. It walks through the arrays and plain objects, reusing the old references wherever the contents are equal. That’s **structural sharing**.

Here’s what I’d expect if I saved the query’s `data` before and after that same solar update.

```ts
Object.is(before, after);                       // false
Object.is(before[0], after[0]);                 // false
Object.is(before[0].solar, after[0].solar);     // false
Object.is(before[0].battery, after[0].battery); // true
```

That last line is the one my card cares about. The dashboard gets the new solar reading and passes the **same battery object** back to the card. Now `memo()` can skip the render.

When the battery reaches 69%, TanStack Query gives it a new object and the card updates.

## How to see the difference

Open the Profiler in React DevTools and record about 35 seconds with each version. Look for a dashboard update where solar power changes and the battery percentage stays the same. Select that update and check whether `BatteryCard` rendered.

Here’s the expected result for a few sample readings, assuming the card’s only prop is `battery` and the parent renders on each poll.

| Elapsed time | Solar | Battery | Sharing off | Sharing on |
| --- | --- | --- | --- | --- |
| 0s | 5.2 kW | 68% | Mount | Mount |
| 5s | 5.3 kW | 68% | Render | Skip |
| 10s | 5.4 kW | 68% | Render | Skip |
| 30s | 5.3 kW | 69% | Render | Render |

The demo uses wall-clock time, so the first battery change might happen a few seconds into your recording.

## One way to undo the benefit

These two lines display exactly the same percentage.

```tsx
// Reuses the object from the query cache
<BatteryCard battery={home.battery} />

// Creates a new object every time Dashboard renders
<BatteryCard battery={{ ...home.battery }} />
```

That spread creates a fresh reference just before React compares the props. It undoes the work TanStack Query did for this card.

If the card only ever needs a number, I could also simplify its props and pass `percent={home.battery.percent}`. React can compare two numbers directly. That’s already how my solar card handles its daily total.

## Where are the selectors?

There’s no `select` in this example. The dashboard subscribes to the full query, and each card receives props. If I move the query into individual cards later, I can use `select` to choose which part of the cached data each card observes.

For now, I can explain the whole interaction in one sentence. **TanStack Query preserves the battery object when its contents stay the same, and React.memo uses that stable reference to skip work.**
