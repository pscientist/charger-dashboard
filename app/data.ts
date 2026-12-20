export type EnergySnapshot = {
  name: string;
  solarKW: number;
  homeKW: number;
  carKW: number;
  batteryPercent: number;
  todayKWh: number;
  evPercent: number;
  targetPercent: number;
  readyAt: string;
};

export const homes: EnergySnapshot[] = [
  {
    name: "My home", solarKW: 5.2, homeKW: 1.4, carKW: 3,
    batteryPercent: 68, todayKWh: 18.6, evPercent: 62,
    targetPercent: 80, readyAt: "10:30",
  },
  {
    name: "Beach house", solarKW: 4.8, homeKW: 1.1, carKW: 2.5,
    batteryPercent: 45, todayKWh: 14.2, evPercent: 53,
    targetPercent: 90, readyAt: "13:00",
  },
];
