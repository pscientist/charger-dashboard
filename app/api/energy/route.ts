import { getEnergyReadings } from "../../data";

export function GET() {
  return Response.json(getEnergyReadings(), {
    headers: { "Cache-Control": "no-store" },
  });
}
