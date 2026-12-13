import { BOTTOMS, HEADWEAR, TOPS, inToCm } from "@/data/sizeCharts";
import type { SizeSet } from "@/data/types";
import { cn } from "@/lib/utils";

type Unit = "in" | "cm";

const fmt = (n: number, unit: Unit) => (unit === "cm" ? String(inToCm(n)) : String(n));

function Table({ head, rows, highlight, caption }: { head: string[]; rows: (string | number)[][]; highlight?: string; caption: string }) {
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full min-w-[480px] text-left text-[15px] tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-surface">
            {head.map((h) => (
              <th key={h} scope="col" className="label whitespace-nowrap px-4 py-3.5 font-medium text-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r[0])} className={cn("border-b border-line last:border-0", highlight === r[0] && "bg-surface-2")}>
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="whitespace-nowrap px-4 py-3.5 font-semibold">
                    {c}
                  </th>
                ) : (
                  <td key={i} className="whitespace-nowrap px-4 py-3.5">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Size chart for one size set. `highlight` marks the row for a chosen size. */
export function SizeChartTable({ set, unit = "in", highlight }: { set: SizeSet | "headwear"; unit?: Unit; highlight?: string }) {
  if (set === "tops") {
    return (
      <Table
        caption={`Tops size chart, garment measurements in ${unit === "in" ? "inches" : "centimetres"}`}
        highlight={highlight}
        head={["Size", `Chest (${unit})`, `Length (${unit})`, `Shoulder (${unit})`, `Sleeve (${unit})`]}
        rows={TOPS.map((t) => [t.size, fmt(t.chest, unit), fmt(t.length, unit), fmt(t.shoulder, unit), fmt(t.sleeve, unit)])}
      />
    );
  }
  if (set === "bottoms") {
    return (
      <Table
        caption={`Bottoms size chart, garment measurements in ${unit === "in" ? "inches" : "centimetres"}`}
        highlight={highlight}
        head={["Waist", `Waist (${unit})`, `Hip (${unit})`, `Inseam (${unit})`, `Leg opening (${unit})`, `Rise (${unit})`]}
        rows={BOTTOMS.map((b) => [b.size, fmt(b.waist, unit), fmt(b.hip, unit), fmt(b.inseam, unit), fmt(b.opening, unit), fmt(b.rise, unit)])}
      />
    );
  }
  return (
    <Table
      caption="Headwear sizing"
      head={["Item", "Head circumference", "Notes"]}
      rows={HEADWEAR.map((h) => [h.item, h.fits, h.note])}
    />
  );
}
