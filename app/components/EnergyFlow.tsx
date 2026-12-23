import { useEnergySelector } from "../hooks/useEnergyDataWithTS";
import { Icon } from "../icons";
import PowerBox from "./PowerBox";

export default function EnergyFlow({ index }: { index: number }) {
  const { solarKW, homeKW, carKW } = useEnergySelector(index, home => ({
    solarKW: home.solar.powerKW,
    homeKW: home.home.powerKW,
    carKW: home.ev.powerKW,
  }));
  // In both demo homes, all surplus goes to battery storage.
  return <section className="card flow" aria-label="Current power flow">
    <h2>Energy flow</h2>
    <div className="diagram">
      <PowerBox icon="solar" label="Solar" power={solarKW}/>
      <svg className="arrows" aria-hidden="true" viewBox="0 0 100 300" preserveAspectRatio="none">
        <path d="M0 150H95M16 150Q40 150 40 114V83Q40 44 64 44H95M16 150Q40 150 40 186V217Q40 256 64 256H95"/>
        {[44,150,256].map(y => <path key={y} d={`M88 ${y-9}l8 9-8 9`}/>)}
      </svg>
      <PowerBox icon="home" label="Home" power={homeKW}/>
      <PowerBox icon="car" label="Car" power={carKW}/>
      <PowerBox icon="battery" label="Battery" power={solarKW-homeKW-carKW}/>
    </div>
    <p><Icon name="grid"/> Grid <b>0.0 kW</b> <small className="frequency">Fixed</small></p>
  </section>;
}
