import { useEnergySelector } from "../hooks/useEnergyDataWithTS";
import { Icon } from "../icons";

export default function SolarCard({ index }: { index: number }) {
  const total = useEnergySelector(index, home => home.solar.todayKWh);
  return <section className="card stat">
    <Icon name="panel"/><div>Solar today<strong>{total.toFixed(1)} kWh</strong></div>
  </section>;
}
