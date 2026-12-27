export type EnergySnapshot = {
  house_name: string;
  solar: { powerKW: number; todayKWh: number };
  home: { powerKW: number };
  battery: { percent: number };
  ev: { powerKW: number; percent: number };
  chargingSettings: { targetPercent: number; readyAt: string };
};

export const homes: EnergySnapshot[] = [
  {
    house_name: "My home",
    solar: { powerKW: 5.2, todayKWh: 18.6 }, // 5.2 kW solar production, 18.6 kWh produced today
    home: { powerKW: 1.4 }, // 1.4 kW home consumption
    battery: { percent: 68 }, // 68% battery charge, receiving surplus solar power after home and ev consumption
    ev: { powerKW: 3, percent: 62 },// 3 kW EV charging, 62% battery charge
    chargingSettings: { targetPercent: 80, readyAt: "10:30" }, // EV charging settings: target 80% charge, ready by 10:30
  },
  {
    house_name: "Beach house",
    solar: { powerKW: 4.8, todayKWh: 14.2 },
    home: { powerKW: 1.1 },
    battery: { percent: 45 },
    ev: { powerKW: 2.5, percent: 53 },
    chargingSettings: { targetPercent: 90, readyAt: "13:00" },
  },
];

export function getEnergyReadings(): EnergySnapshot[] {
  // Replay a 15-minute demo using wall time so all clients see the same samples.
  const seconds = Math.floor(Date.now() / 1000) % 900;
  // Use the tick to vary the readings slightly for each home to simulate live data changes.
  const tick = Math.floor(seconds / 5);
  return homes.map((source, index) => {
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
}
