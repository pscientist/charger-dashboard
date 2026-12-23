import { useEnergySelector } from "../hooks/useEnergyDataWithTS";
import { useRef } from "react";
import type { EnergySnapshot } from "../data";
import { Icon } from "../icons";

export default function EVCard({ index, savedSettings, onSave }: {
  index: number;
  savedSettings?: EnergySnapshot["chargingSettings"];
  onSave: (updated: EnergySnapshot["chargingSettings"]) => void;
}) {
  const { evPercent, settings } = useEnergySelector(index, home => ({
    evPercent: home.ev.percent,
    settings: savedSettings ?? home.chargingSettings,
  }));
  const dialog = useRef<HTMLDialogElement>(null);
  const { targetPercent, readyAt } = settings;
  const [hour, minute] = readyAt.split(":");
  return <section className="card ev">
    <Icon name="car"/>
    <div>
      <h2>My EV <small>{evPercent}%</small></h2>
      <small className="frequency">Charge level · Every 1 min</small>
      <progress aria-label="EV battery" value={evPercent} max="100"/>
      <p>Target {targetPercent}% &nbsp;·&nbsp; Ready by {Number(hour)%12 || 12}:{minute} {Number(hour)<12 ? "am" : "pm"}</p>
    </div>
    <button onClick={() => dialog.current?.showModal()}>Manage charging</button>
    <dialog onClose={e => e.currentTarget.querySelector("form")?.reset()} ref={dialog} aria-labelledby="settings">
      <form onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        onSave({ targetPercent: Number(fields.get("target")), readyAt: String(fields.get("time")) });
        dialog.current?.close();
      }}>
        <h2 id="settings">Manage charging</h2>
        <label>Charge target (%)<input name="target" required type="number" min={evPercent+1} max="100" defaultValue={targetPercent}/></label>
        <label>Ready by<input name="time" required type="time" defaultValue={readyAt}/></label>
        <p>Demo settings reset on refresh.</p>
        <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
        <button>Save changes</button>
      </form>
    </dialog>
  </section>;
}
