import { Icon } from "../icons";

export default function PowerBox({ icon, label, power }: {
  icon: "solar" | "home" | "car" | "battery";
  label: string;
  power: number;
}) {
  return <div className={`power ${icon}`}>
    <Icon name={icon}/>
    <div>
      {label}
      <strong>{icon === "battery" && power > 0 && "+"}{power.toFixed(1)} kW</strong>
      <small className="frequency">Every {icon === "car" ? 10 : 5}s</small>
    </div>
  </div>;
}
