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
