import { useQuery, type QueryFunctionContext } from "@tanstack/react-query";
import { homes, type EnergySnapshot } from "../data";

async function fetchEnergy({ signal }: QueryFunctionContext): Promise<EnergySnapshot[]> {
  const response = await fetch("/api/energy", { signal, cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Failed to fetch energy data (HTTP ${response.status})`);
  }

  return response.json();
}

const energyQuery = {
  queryKey: ["energy"],
  queryFn: fetchEnergy,
  initialData: homes,
  initialDataUpdatedAt: 0, // Seed readings have no successful refresh time.
  refetchOnWindowFocus: false,// Disable automatic refetching when the window regains focus
  retry: false,// Disable automatic retries on failure beca
};

// Only the toolbar starts requests. Cards observe the same cache entry.
export function useEnergyStatus() {
  const { error, refetch, isFetching, dataUpdatedAt } = useQuery({
    ...energyQuery,
    refetchInterval: 5000,// Poll every 5 seconds
  });
  return { error, refetch, isFetching, dataUpdatedAt };
}

// Cards can "subscribe" to a value from the current home without triggering a fetch.
export function useEnergySelector<T>(index: number, select: (home: EnergySnapshot) => T): T {
  const { data } = useQuery({
    ...energyQuery,
    enabled: false,// Disable automatic fetching; prevents the cards from automatically fetching data
    select: records => select(records[index]),// Select the value from the current home based on the provided index and selector function
  });
  return data;
}
