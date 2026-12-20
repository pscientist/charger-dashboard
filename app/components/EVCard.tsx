import { useRef } from "react";
import type { EnergySnapshot } from "../data";
import { Icon } from "../icons";

export default function EVCard({ data, onSave }: {
  data: EnergySnapshot;
  onSave: (updated: EnergySnapshot) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { evPercent, targetPercent, readyAt } = data;
  const [hour, minute] = readyAt.split(":");
  return <section className="card ev">
    <Icon name="car"/>
    <div>
      <h2>My EV <small>{evPercent}%</small></h2>
      <progress aria-label="EV battery" value={evPercent} max="100"/>
      <p>Target {targetPercent}% &nbsp;·&nbsp; Ready by {Number(hour)%12 || 12}:{minute} {Number(hour)<12 ? "am" : "pm"}</p>
    </div>
    <button onClick={() => dialog.current?.showModal()}>Manage charging</button>
    <dialog onClose={e => e.currentTarget.querySelector("form")?.reset()} ref={dialog} aria-labelledby="settings">
      <form onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        onSave({ ...data, targetPercent: Number(fields.get("target")), readyAt: String(fields.get("time")) });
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
