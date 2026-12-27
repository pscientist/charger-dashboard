---
title: How to Use TanStack Query Selectors to Skip Unnecessary React Re-renders
published: false
tags: react, typescript, webdev, beginners
series: Building an EV Energy Dashboard
---

My energy dashboard checks for fresh readings every five seconds. Imagine the API sends back these three updates for the same home.

| Time | Solar power | Battery |
| --- | --- | --- |
| 10:00:00 | 5.2 kW | 68% |
| 10:00:05 | 5.3 kW | 68% |
| 10:00:10 | 5.4 kW | 69% |

The energy flow diagram needs all three readings. The battery card could skip the middle one. How can I tell React which updates matter to each card?

In Part 2, my dashboard subscribed to the full query and passed a battery object down as a prop. I used `React.memo` to skip rendering the card when that prop stayed the same.

In Part 3, I’ll let the battery card subscribe to **just the percentage** using TanStack Query’s `select` option. I’ll also keep one polling timer for the whole dashboard.

## Start with a plain JavaScript function

A selector is a function that picks out the value I want. Here’s a small example you can run in the browser console.

```js
const records = [
  { house_name: "My home", battery: { percent: 68 } },
  { house_name: "Beach house", battery: { percent: 45 } },
];

const selectPercent = home => home.battery.percent;

selectPercent(records[0]); // 68
selectPercent(records[1]); // 45
```

The index chooses the home. The selector chooses what to read from that home.

With TanStack Query, I can pass that same function to a custom hook inside my card.

```tsx
const percent = useEnergySelector(index, selectPercent);
```

Or I can write the function inline. Here’s a simplified version of `BatteryCard.tsx`.

```tsx
import { useEnergySelector } from "../hooks/useEnergyDataWithTS";

export default function BatteryCard({ index }: { index: number }) {
  const percent = useEnergySelector(index, home => home.battery.percent);

  return <p>Battery {percent}%</p>;
}
```

The dashboard still uses `useState` to remember which home I picked in the dropdown. It passes that index directly to the cards.

```tsx
<BatteryCard index={index} />
<SolarCard index={index} />
```

So where do the readings come from?

## Give both hooks the same cache key

I’ve kept the `QueryClientProvider` and the `fetchEnergy` function from Part 2. The API returns an array containing both homes. In `app/hooks/useEnergyDataWithTS.ts`, I put the options my hooks share into one object.

```ts
const energyQuery = {
  queryKey: ["energy"],
  queryFn: fetchEnergy,
  initialData: homes,
  refetchOnWindowFocus: false,
  retry: false,
};
```

| Option | What it does in this dashboard |
| --- | --- |
| `queryKey` | Identifies the cache entry for the full array of readings. |
| `queryFn` | Gives TanStack Query a function to call when it needs fresh readings. |
| `initialData` | Seeds an empty cache entry with the demo homes from `data.ts` so the cards can display values immediately. |
| `refetchOnWindowFocus` | Setting this to `false` turns off the extra refetch when I return to the tab. |
| `retry` | Setting this to `false` lets the toolbar show a failed request straight away. The next scheduled poll can still run. |

Notice that I wrote `fetchEnergy` without parentheses. I’m handing TanStack Query the function so it can call it later.

Both homes are already in the response, so I can switch homes without changing the query key. If the API took a home ID and returned just that home, I’d include the ID in the key.

## Let the toolbar do the polling

The toolbar’s `LiveStatus` component calls this hook.

```ts
export function useEnergyStatus() {
  const { error, refetch, isFetching } = useQuery({
    ...energyQuery,
    refetchInterval: 5000,
  });

  return { error, refetch, isFetching };
}
```

The three dots in `...energyQuery` copy the shared options into the object I pass to `useQuery`. Then I add a polling interval of 5,000 milliseconds.

The toolbar uses `error` for its status message, `refetch` for the refresh button and `isFetching` to disable the button while a request is in progress.

Keeping this hook inside `LiveStatus` matters. When `isFetching` changes, React can update the toolbar without running the dashboard parent and all its cards again.

## Let each card choose what it needs

Here’s the second hook in the same file.

```ts
export function useEnergySelector<T>(
  index: number,
  select: (home: EnergySnapshot) => T
): T {
  const { data } = useQuery({
    ...energyQuery,
    enabled: false,
    select: records => select(records[index]),
  });

  return data;
}
```

The line that surprised me was `enabled: false`. If I disable the query here, how does the battery reading ever change?

**The card still subscribes to the cache.** This setting stops the card from starting automatic requests. Every five seconds, the toolbar fetches fresh readings and updates the shared `["energy"]` entry. The card can see those updates even with automatic fetching disabled.

There’s a trade-off. If I remove `LiveStatus` from the dashboard, the cards can still display cached readings, but the five-second polling stops.

Here’s how the two hooks work together.

| Behaviour | `useEnergyStatus` | `useEnergySelector` |
| --- | --- | --- |
| Shares cached data | ✅ | ✅ |
| Automatically fetches | ✅ | ❌ |
| Polls every 5 seconds | ✅ | ❌ |
| Subscribes to cache updates | ✅ | ✅ |
| Uses a selector | ❌ | ✅ |

## Why does select appear twice?

This line took me a moment to read.

```ts
select: records => select(records[index]),
```

The first `select` is the name of a TanStack Query option. The second is the function the card passed to my hook. If I rename that parameter to `pickValue` and expand the arrow function, the steps are easier to see.

```ts
select: records => {
  const home = records[index];
  return pickValue(home);
},
```

For the beach house, `index` is `1`. Using the sample data above, the battery card gets `45`. The full array stays in the cache, ready for the other cards to use.

## What does the T mean?

Here’s a smaller TypeScript example.

```ts
function example<T>(value: T): T {
  return value;
}

example(68);     // Returns 68
example("Home"); // Returns "Home"
```

The `<T>` declares a type parameter. Using `T` for both the input and the return type tells TypeScript to carry the input type through to the result.

Here’s the type signature of our hook, with the implementation omitted.

```ts
declare function useEnergySelector<T>(
  index: number,
  select: (home: EnergySnapshot) => T
): T;
```

The selector always receives one `EnergySnapshot`. The two uses of `T` link **what the selector returns** to **what the hook returns**.

```tsx
const percent = useEnergySelector(index, home => home.battery.percent);
// number

const name = useEnergySelector(index, home => home.house_name);
// string
```

The energy flow diagram needs three values, so its selector returns an object.

```tsx
const { solarKW, homeKW, carKW } = useEnergySelector(index, home => ({
  solarKW: home.solar.powerKW,
  homeKW: home.home.powerKW,
  carKW: home.ev.powerKW,
}));
```

TypeScript infers the shape of that object too. The parentheses around `{ ... }` tell JavaScript that the arrow function returns an object.

## Do I still need React.memo?

For the polling updates in this example, I’ve removed it. The battery card reads only the selected `data`. When solar power changes, TanStack Query can run the selector, get `68` again and skip notifying the card of a change.

**Running a selector and rendering a component are two different things.** Here’s how to see the difference.

1. Add `console.count("BatteryCard render")` inside `BatteryCard`, just before its `return`.
2. Open the browser’s Network tab, filter for `/api/energy` and keep the dashboard visible for about 35 seconds.
3. Compare the battery percentage in each response with the count in the console. The demo changes the battery percentage every 30 seconds, so several requests should go by without the count increasing.
4. Switch homes. The dashboard updates the `index` prop and the card renders with the other home’s reading.

React Strict Mode can run components extra times in development. Look for the quiet stretches between battery changes rather than an exact count.

A parent render can still cause the card to render. For example, saving EV settings updates state in the dashboard parent. If that work becomes expensive, `memo()` is still worth considering.

For the five-second polling loop, the key was deciding who needs each update. The toolbar cares when a request starts and finishes. The battery card cares when **68% becomes 69%**.
