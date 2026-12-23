import { memo } from "react";
import type { EnergySnapshot } from "../data";

function BatteryCard({ battery }: { battery: EnergySnapshot["battery"] }) {
  const { percent } = battery;
  return <section className="card stat storage">
    <div className="gauge" aria-hidden="true"><div style={{ height: percent + "%" }}/></div>
    <div>Battery<strong>{percent}%</strong><span>Charging</span></div>
  </section>;
}

export default memo(BatteryCard);
