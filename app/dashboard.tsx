"use client";

import { Suspense, useState } from "react";
import type { EnergySnapshot } from "./data";
import { Icon } from "./icons";
import SunshineBanner from "./components/SunshineBanner";
import EnergyFlow from "./components/EnergyFlow";
import BatteryCard from "./components/BatteryCard";
import SolarCard from "./components/SolarCard";
import EVCard from "./components/EVCard";
import { useEnergyDataWithTS } from "./hooks/useEnergyDataWithTS";

type ChargingSettings = EnergySnapshot["chargingSettings"];

export default function Dashboard({ homes }: { homes: EnergySnapshot[] }) {
  return (
    <Suspense fallback={<DashboardView records={homes} />}>
      <LiveDashboard homes={homes} />
    </Suspense>
  );
}

// Component that fetches live energy data and renders the dashboard view
function LiveDashboard({ homes }: { homes: EnergySnapshot[] }) {
  const { data: records, error } = useEnergyDataWithTS(homes); // live data (mock)
  return <DashboardView records={records} error={error} />;
}

// View component for displaying the main dashboard content
function DashboardView({ records, error }: { records: EnergySnapshot[]; error?: string | null }) {
  const [index, setIndex] = useState(0);
  const [settings, setSettings] = useState<Record<string, ChargingSettings>>({});
  const data = records[index];

  // save target percent for a ed
  function saveSettings({ targetPercent, readyAt }: ChargingSettings) {
    setSettings(previous => ({
      ...previous,
      [data.house_name]: { targetPercent, readyAt },
    }));
  }

  return <main>
    <header>    
      <p>Good morning, Cathy</p>
      <h1>Your energy</h1>
      <div className="toolbar">
        <label><Icon name="home"/>
          <select aria-label="Select home" value={index} onChange={e => setIndex(Number(e.target.value))}>
            {records.map((record,i) => <option key={record.house_name} value={i}>{record.house_name}</option>)}
          </select><Icon name="down"/>
        </label>
        <span role="status" className={error ? "offline" : undefined}>
          {error === undefined ? "Connecting…" : error ?? "Live · Updated just now"}
        </span>
      </div>
    </header>
    <SunshineBanner/>
    <div className="cards">
      <EnergyFlow solarKW={data.solar.powerKW} 
                  homeKW={data.home.powerKW} 
                  carKW={data.ev.powerKW} />
      <BatteryCard battery={data.battery}/>
      <SolarCard total={data.solar.todayKWh}/>

      {/* evPercent, settings, onSave */}
      <EVCard evPercent={data.ev.percent} 
        settings={{ ...data.chargingSettings, ...settings[data.house_name] }} 
        onSave={saveSettings}/>
        key={data.house_name} {/* Ensure the EVCard re-renders when switching homes */}
    </div>
    <footer>Demo data</footer>
  </main>;
}
