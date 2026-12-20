import { Icon } from "../icons";

export default function SolarCard({ total }: { total: number }) {
  return <section className="card stat">
    <Icon name="panel"/><div>Solar today<strong>{total.toFixed(1)} kWh</strong></div>
  </section>;
}
