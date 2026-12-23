import { useEnergySelector } from "../hooks/useEnergyDataWithTS";

export default function BatteryCard({ index }: { index: number }) {
  // Select the battery percentage from the current home using the custom hook
  const percent = useEnergySelector(index, home => home.battery.percent);

  return <section className="card stat storage">
    <div className="gauge" aria-hidden="true"><div style={{ height: percent + "%" }}/></div>
    <div>Battery<strong>{percent}%</strong><span>Charging</span>
      <small className="frequency">Every 30s</small>
    </div>
  </section>;
}
