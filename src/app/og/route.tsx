import { ImageResponse } from "next/og";
import { getLatestUkWeeklyAverage } from "@/lib/data/desnz-weekly-prices";

export const revalidate = 10800;

export async function GET() {
  const { figures } = await getLatestUkWeeklyAverage();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 72, background: "#172033", color: "#ffffff" }}>
        <div style={{ display: "flex", fontSize: 30, color: "#6fcfd1" }}>Fuel Crisis England</div>
        <div style={{ display: "flex", fontSize: 56, marginTop: 16 }}>UK petrol and diesel prices</div>
        <div style={{ display: "flex", gap: 80, marginTop: 48 }}>
          {(["petrol", "diesel"] as const).map((fuel) => (
            <div key={fuel} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 34 }}>{fuel === "petrol" ? "Petrol" : "Diesel"}</div>
              <div style={{ display: "flex", fontSize: 120 }}>{figures[fuel].current.toFixed(1)}p</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 40, color: "#cbd5e1" }}>{figures.petrol.dataPeriod}. National averages a litre, GOV.UK / DESNZ.</div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
