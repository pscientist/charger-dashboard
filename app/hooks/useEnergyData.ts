import { useEffect, useState } from "react";
import type { EnergySnapshot } from "../data";

export function useEnergyData(initialData: EnergySnapshot[]) {
    const [ data, setData ] = useState(initialData);
    const [ error, setError ] = useState<string | null>(null);

    useEffect(() => {

        const controller = new AbortController();
        let timer: ReturnType<typeof setTimeout>;

        async function fetchEnergy() {
            try {
                const res = await fetch('/api/energy',
                    { signal: controller.signal,
                    cache: 'no-store'  
                    }
                );

                if (!res.ok) {
                    throw new Error("Failed to fetch energy data");
                }

                const readings = await res.json();

                if (!controller.signal.aborted) {
                    setData(readings);
                    setError(null);
                }

            } catch {
                if (!controller.signal.aborted) {
                    setError("Unable to retrieve live readings");
                }
            } finally {
                 if (!controller.signal.aborted) {
                    timer = setTimeout(fetchEnergy, 5000)
                 }
            }
        }

        fetchEnergy();

        return () => { controller.abort(); clearTimeout(timer); };
        
    }, []);
    
    return { data, error }

}
