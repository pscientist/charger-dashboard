import { useQuery, type QueryFunctionContext } from "@tanstack/react-query";
import type { EnergySnapshot } from "../data";

async function fetchEnergy({ signal }: QueryFunctionContext): Promise<EnergySnapshot[]> {
  const response = await fetch("/api/energy", { signal, cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Failed to fetch energy data (HTTP ${response.status})`);
  }

  return response.json();
}

export function useEnergyDataWithTS(initialData: EnergySnapshot[]) {
  const { data, error, refetch, isFetching } = useQuery({
    queryKey: ["energy"],
    queryFn: fetchEnergy,
    initialData,
    staleTime: 0,
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: false,
  });

  return { data, refetch, isFetching, error: error ? "Unable to retrieve live readings" : null };
}
