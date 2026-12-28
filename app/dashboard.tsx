"use client";

import { Suspense, useState } from "react";
import { homes, type EnergySnapshot } from "./data";
import { Icon } from "./icons";
import SunshineBanner from "./components/SunshineBanner";
import EnergyFlow from "./components/EnergyFlow";
import BatteryCard from "./components/BatteryCard";
import SolarCard from "./components/SolarCard";
import EVCard from "./components/EVCard";
import { useEnergyStatus } from "./hooks/useEnergyDataWithTS";

type ChargingSettings = EnergySnapshot["chargingSettings"];

export default function Dashboard() {
  return (
    <Suspense fallback={<main role="status">Connecting…</main>}>
      <DashboardView />
    </Suspense>
  );
}

function LiveStatus() {
  const { status, error, refetch, isFetching, dataUpdatedAt } = useEnergyStatus();
  return (
    <>
      <span role="status" className={error ? "offline" : undefined}>
        {error ? "Unable to retrieve live readings" : status === "reconnecting"
          ? "Reconnecting… · Using HTTP polling" : status === "live"
          ? `Live · Updated ${new Date(dataUpdatedAt).toLocaleTimeString()}`
          : "Connecting…"}
      </span>
      <button className="refresh" aria-label="Refresh energy readings" disabled={isFetching}
        onClick={() => refetch()}><Icon name="refresh"/></button>
    </>
  );
}

function DashboardView() {
  const [index, setIndex] = useState(0);
  const [settings, setSettings] = useState<Record<string, ChargingSettings>>({});
  const houseName = homes[index].house_name;

  function saveSettings({ targetPercent, readyAt }: ChargingSettings) {
    setSettings(previous => ({
      ...previous,
      [houseName]: { targetPercent, readyAt },
    }));
  }

  return (
    <main>
      <header>
        <div className="dashboard-title">
          <h1>
            <svg aria-hidden="true" viewBox="0 0 48 48" width="1.1em" height="1.1em">
              <defs>
                <linearGradient id="energy-clear" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#45ffc0" />
                  <stop offset="1" stopColor="#00ace5" />
                </linearGradient>
              </defs>
              <path fill="url(#energy-clear)" fillRule="evenodd"
                d="M44 3C20 3 4 10 4 27a17 17 0 0 0 17 17C38 44 45 27 44 3Z
                   M33 10 13 27h10l-6 12 19-18H26Z" />
            </svg>
            <span>EnergyClear</span>
          </h1>
          <p>Hello Owner</p>
        </div>
        <div className="toolbar">
          <label><Icon name="home"/>
            <select aria-label="Select home" value={index} onChange={e => setIndex(Number(e.target.value))}>
              {homes.map((record,i) => <option key={record.house_name} value={i}>{record.house_name}</option>)}
            </select><Icon name="down"/>
          </label>
          <LiveStatus />
        </div>
      </header>
      <SunshineBanner/>
      <div className="cards">
        <EnergyFlow index={index} />
        <BatteryCard index={index} />
        <SolarCard index={index} />
        <EVCard index={index} key={houseName} savedSettings={settings[houseName]} onSave={saveSettings} />
      </div>
      <footer>Demo data</footer>
    </main>
  );
}
