"use client";

import { useState } from "react";
import type { EnergySnapshot } from "./data";
import { Icon } from "./icons";
import SunshineBanner from "./components/SunshineBanner";
import EnergyFlow from "./components/EnergyFlow";
import BatteryCard from "./components/BatteryCard";
import SolarCard from "./components/SolarCard";
import EVCard from "./components/EVCard";
import { useEnergyData } from "./hooks/useEnergyData";

export default function Dashboard({ homes }: { homes: EnergySnapshot[] }) {
  // const [records, setRecords] = useState(homes);
  const { data: records, error } = useEnergyData(homes);
  const [index, setIndex] = useState(0);
  const data = records[index];

  return <main>
    <header>
      <p>Good morning, Cathy</p>
      <h1>Your energy</h1>
      <div className="toolbar">
        <label><Icon name="home"/>
          <select aria-label="Select home" value={index} onChange={e => setIndex(Number(e.target.value))}>
            {records.map((record,i) => <option key={record.name} value={i}>{record.name}</option>)}
          </select><Icon name="down"/>
        </label>
        <span>Live · Updated just now</span>
      </div>
    </header>
    <SunshineBanner/>
    <div className="cards">
      <EnergyFlow data={data}/>
      <BatteryCard percent={data.batteryPercent}/>
      <SolarCard total={data.todayKWh}/>
      <EVCard key={data.name} data={data} onSave={updated => setRecords(records.map((r,i) => i === index ? updated : r))}/>
    </div>
    <footer>Demo data</footer>
  </main>;
}
