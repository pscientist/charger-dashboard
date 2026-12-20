export default function BatteryCard({ percent }: { percent: number }) {
  return <section className="card stat">
    <div className="gauge" aria-hidden="true"><div style={{ height: percent + "%" }}/></div>
    <div>Battery<strong>{percent}%</strong><span>Charging</span></div>
  </section>;
}
