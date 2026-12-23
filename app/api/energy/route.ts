import { homes, type EnergySnapshot } from "../../data";

export function GET() {
  // Replay a 15-minute demo using wall time so all clients see the same samples.
  const seconds = Math.floor(Date.now() / 1000) % 900;
  // Use the tick to vary the readings slightly for each home to simulate live data changes.
  const tick = Math.floor(seconds / 5);
  const readings: EnergySnapshot[] = homes.map((source, index) => {
    // Add some variation to the readings based on the tick and index to simulate live data changes.
    const { solar, home, battery, ev } = source; // Destructure the source object to get the current readings
    const phase = tick + index;
    const minutes = Math.floor(seconds / 60);

    return {
      ...source,
      solar: {
        powerKW: solar.powerKW + (phase % 5) / 10, // Simulate solar power fluctuations
        todayKWh: Math.round((solar.todayKWh + solar.powerKW * minutes / 60) * 100) / 100,// Update today's energy production based on the current solar power and elapsed time
      },
      home: { powerKW: home.powerKW + (phase % 3) / 10 },
      battery: { percent: battery.percent + Math.floor(seconds / 30) },
      ev: {
        powerKW: ev.powerKW + ((Math.floor(seconds / 10) + index) % 4) / 10,
        percent: ev.percent + minutes,
      },
    };
  });

  return Response.json(readings, {
    headers: { "Cache-Control": "no-store" },
  });
}
