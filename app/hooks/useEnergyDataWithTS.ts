import { useQuery, useQueryClient, type QueryFunctionContext } from "@tanstack/react-query";
import { useEffect, useState } from "react";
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
  // Disable automatic refetching when the window regains focus
  refetchOnWindowFocus: false,
  // Disable automatic retries after a failed fetch
  retry: false,
};


// The toolbar owns the connection. All cards observe the same cache entry.
export function useEnergyStatus() {
  const client = useQueryClient();
  const [status, setStatus] = useState<"connecting" | "live" | "reconnecting">("connecting");
  const { error, refetch, isFetching, dataUpdatedAt } = useQuery({
    ...energyQuery,
    // the query is enabled only while status === "reconnecting" and 
    // refetches every 5 seconds in that state. When WebSocket readings 
    // arrive, the status becomes "live" and polling stops.
    enabled: status === "reconnecting",
    refetchInterval: status === "reconnecting" ? 5000 : false,
  });

  useEffect(() => startEnergySocket({
    url: getEnergySocketUrl(),
    onReconnect: () => setStatus("reconnecting"),
    onReadings: readings => {
      void client.cancelQueries({ queryKey: energyQuery.queryKey });
      client.setQueryData(energyQuery.queryKey, readings);
      setStatus("live");
    },
  }), [client]);

  return { status, error, refetch, isFetching, dataUpdatedAt };
}

// Cards can "subscribe" to a value from the current home without triggering a fetch.
export function useEnergySelector<T>(index: number, select: (home: EnergySnapshot) => T): T {
  const { data } = useQuery({
    ...energyQuery,
    // Disable automatic fetching; prevents the cards from automatically fetching data
    enabled: false,
    // Select the value from the current home based on the provided index and selector function
    select: records => select(records[index]),
  });
  return data;
}

function isSnapshotList(value: unknown): value is EnergySnapshot[] {
  return Array.isArray(value) && value.length === homes.length &&
    value.every((reading, i) =>
      reading?.house_name === homes[i].house_name &&
      [reading.solar?.powerKW, reading.solar?.todayKWh, reading.home?.powerKW,
        reading.battery?.percent, reading.ev?.powerKW, reading.ev?.percent,
        reading.chargingSettings?.targetPercent].every(Number.isFinite) &&
      typeof reading.chargingSettings?.readyAt === "string"
    );
}

const INITIAL_RECONNECT_DELAY_MS = 1000;
const MAX_RECONNECT_DELAY_MS = 30000;
const SILENCE_TIMEOUT_MS = 15000;

/**
 * Returns the WebSocket URL for energy readings.
 * Prefers the environment variable NEXT_PUBLIC_ENERGY_WS_URL if set,
 * otherwise constructs the URL based on the current location.
 * @returns The WebSocket URL as a string.
 */
function getEnergySocketUrl(): string {
  if (process.env.NEXT_PUBLIC_ENERGY_WS_URL) {
    return process.env.NEXT_PUBLIC_ENERGY_WS_URL;
  }
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  return `${protocol}://${location.hostname}:3001/energy`;
}

/**
 * Parses a WebSocket message containing energy readings.
 * @param data The raw message data.
 * @returns An array of EnergySnapshot objects if the message is valid, otherwise undefined.
 */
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

type EnergySocketOptions = {
  url: string;
  onReconnect: () => void;
  onReadings: (readings: EnergySnapshot[]) => void;
};

/**
 * 
 * @param param0 The options for the energy socket, including the URL, reconnect callback, and readings callback.
 * @returns A function that stops the energy socket when called.
 */
function startEnergySocket({ url, onReconnect, onReadings }: EnergySocketOptions): () => void {
  let socket: WebSocket | undefined;
  let reconnectTimer: number | undefined;
  let silenceTimer: number | undefined;
  let reconnectDelay = INITIAL_RECONNECT_DELAY_MS;
  let stopped = false;

  function clearSilenceTimer() {
    if (silenceTimer !== undefined) {
      window.clearTimeout(silenceTimer);
      silenceTimer = undefined;
    }
  }

  function resetSilenceTimer(currentSocket: WebSocket) {
    clearSilenceTimer();
    silenceTimer = window.setTimeout(() => {
      silenceTimer = undefined;
      currentSocket.onclose = null;
      currentSocket.onmessage = null;
      currentSocket.close();
      scheduleReconnect();
    }, SILENCE_TIMEOUT_MS);
  }

  function scheduleReconnect() {
    if (stopped) return;

    onReconnect();
    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = undefined;
      connect();
    }, reconnectDelay);

    // Schedule the next reconnect attempt with exponential backoff.
    reconnectDelay = Math.min(reconnectDelay * 2, MAX_RECONNECT_DELAY_MS);
  }

  function handleMessage(currentSocket: WebSocket, event: MessageEvent) {
    if (stopped) return;

    const readings = parseEnergyMessage(event.data);
    if (!readings) return;

    resetSilenceTimer(currentSocket);
    reconnectDelay = INITIAL_RECONNECT_DELAY_MS;
    onReadings(readings);
  }

  function connect() {
    let currentSocket: WebSocket;
    try {
      currentSocket = new WebSocket(url);
    } catch {
      scheduleReconnect();
      return;
    }

    socket = currentSocket;
    // if successfully connected, start the silence timer 
    //    to detect inactivity
    resetSilenceTimer(currentSocket);
    currentSocket.onclose = () => {
      clearSilenceTimer();
      scheduleReconnect();
    };
    currentSocket.onmessage = event => handleMessage(currentSocket, event);
  }

  connect();

  return () => {
    stopped = true;
    clearSilenceTimer();
    if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
    socket?.close();
  };
}
