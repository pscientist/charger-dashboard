import { homes, type EnergySnapshot } from "../../data";

function randomReading(min: number, max: number) {
  return Math.round((min + Math.random() * (max - min)) * 10) / 10;
}

export function GET() {
  const readings: EnergySnapshot[] = homes.map((home) => ({
    ...home,
    solarKW: randomReading(0, 10),
    homeKW: randomReading(0.5, 5),
    carKW: randomReading(0, 7),
    batteryPercent: Math.floor(Math.random() * 101),
    todayKWh: randomReading(0, 50),
    evPercent: Math.floor(Math.random() * 101),
  }));

  return Response.json(readings, {
    headers: { "Cache-Control": "no-store" },
  });
}
