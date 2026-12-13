"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { BOTTOMS, FIT_NOTES, TOPS } from "@/data/sizeCharts";
import { cn } from "@/lib/utils";
import { SizeChartTable } from "../product/SizeChartTable";
import { Button } from "../ui/Button";
import { TextField } from "../ui/Fields";
import { ArrowRightIcon, RulerIcon } from "../ui/icons";
import { Tabs, panelId, tabId } from "../ui/Tabs";

type Tab = "tops" | "bottoms" | "headwear";
type Unit = "in" | "cm";

const MEASURE = [
  { name: "Chest", text: "Wrap the tape around the fullest part of your chest, under your arms and across your shoulder blades. Keep it level and snug, not tight." },
  { name: "Waist", text: "Measure around your natural waistline — the narrowest part of your torso, usually just above the belly button." },
  { name: "Hip", text: "Measure around the fullest part of your hips and seat, keeping the tape parallel to the floor." },
  { name: "Inseam", text: "Measure from your crotch seam to where you want the hem to sit. Easiest with a pair that already fits you well." },
  { name: "Head", text: "Wrap the tape around your head just above your eyebrows and ears, where a cap or beanie would sit." },
];

const EASE = { fitted: 2, regular: 4, oversized: 8 } as const;
type Fit = keyof typeof EASE;

function FitFinder() {
  const id = useId();
  const [type, setType] = useState<"tops" | "bottoms">("tops");
  const [unit, setUnit] = useState<Unit>("in");
  const [value, setValue] = useState("");
  const [fit, setFit] = useState<Fit>("regular");
  const [result, setResult] = useState<{ size: string; note: string } | null>(null);
  const [error, setError] = useState("");

  const calc = (e: FormEvent) => {
    e.preventDefault();
    const n = parseFloat(value);
    const inches = unit === "cm" ? n / 2.54 : n;
    const lo = type === "tops" ? 30 : 24;
    const hi = type === "tops" ? 62 : 50;
    if (!Number.isFinite(n) || inches < lo || inches > hi) {
      setError(`Enter a ${type === "tops" ? "chest" : "waist"} measurement between ${unit === "in" ? `${lo} and ${hi} in` : `${Math.round(lo * 2.54)} and ${Math.round(hi * 2.54)} cm`}.`);
      setResult(null);
      return;
    }
    setError("");
    if (type === "tops") {
      const target = inches + EASE[fit];
      const hit = TOPS.find((t) => t.chest >= target) ?? TOPS[TOPS.length - 1];
      const beyond = target > TOPS[TOPS.length - 1].chest;
      setResult({
        size: hit.size,
        note: beyond
          ? `Your measurement is above our current range, so ${hit.size} is the largest available — it'll fit closer than the ${fit} look.`
          : `${hit.size} has a ${hit.chest} in garment chest, giving about ${Math.round((hit.chest - inches) * 10) / 10} in of room for a ${fit} fit.`,
      });
    } else {
      const hit = BOTTOMS.find((b) => b.waist >= inches) ?? BOTTOMS[BOTTOMS.length - 1];
      setResult({
        size: hit.size,
        note: `Size ${hit.size} has a ${hit.waist} in waist. Most pairs have a drawcord or elastic, so you can fine-tune the fit.`,
      });
    }
  };

  const seg = (active: boolean) =>
    cn("min-h-11 flex-1 px-4 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors", active ? "bg-fg text-bg" : "hover:bg-surface-2");

  return (
    <form onSubmit={calc} noValidate className="border border-line bg-surface p-6 sm:p-8" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="display text-4xl">Find my size</h2>
      <p className="mt-2 text-muted">Enter one measurement and we&apos;ll suggest where to start.</p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-[13px] font-semibold uppercase tracking-[0.1em]">I&apos;m shopping for</p>
          <div role="group" aria-label="Shopping for" className="flex border border-line-strong">
            <button type="button" aria-pressed={type === "tops"} onClick={() => { setType("tops"); setResult(null); }} className={seg(type === "tops")}>Tops</button>
            <button type="button" aria-pressed={type === "bottoms"} onClick={() => { setType("bottoms"); setResult(null); }} className={seg(type === "bottoms")}>Bottoms</button>
          </div>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold uppercase tracking-[0.1em]">Units</p>
          <div role="group" aria-label="Units" className="flex border border-line-strong">
            <button type="button" aria-pressed={unit === "in"} onClick={() => setUnit("in")} className={seg(unit === "in")}>Inches</button>
            <button type="button" aria-pressed={unit === "cm"} onClick={() => setUnit("cm")} className={seg(unit === "cm")}>Cm</button>
          </div>
        </div>

        <TextField
          label={type === "tops" ? `Chest (${unit})` : `Waist (${unit})`}
          inputMode="decimal"
          value={value}
          onChange={(e) => { setValue(e.target.value); if (error) setError(""); }}
          error={error}
          placeholder={type === "tops" ? (unit === "in" ? "e.g. 40" : "e.g. 102") : unit === "in" ? "e.g. 32" : "e.g. 81"}
          wrapperClassName="sm:col-span-1"
        />

        {type === "tops" && (
          <fieldset>
            <legend className="mb-2 text-[13px] font-semibold uppercase tracking-[0.1em]">Preferred fit</legend>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(EASE) as Fit[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={fit === f}
                  onClick={() => setFit(f)}
                  className={cn("min-h-12 border px-2 text-[13px] font-medium capitalize transition-colors", fit === f ? "border-fg bg-fg text-bg" : "border-line-strong hover:border-fg")}
                >
                  {f}
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <Button type="submit" size="lg" className="mt-7">
        <RulerIcon size={18} /> Get my size
      </Button>

      <div aria-live="polite" className="mt-6">
        {result && (
          <div className="flex flex-wrap items-center gap-6 border border-line-strong p-5">
            <div>
              <p className="label text-muted">We suggest</p>
              <p className="display text-7xl">{result.size}</p>
            </div>
            <div className="min-w-[220px] flex-1">
              <p className="text-[15px] text-muted">{result.note}</p>
              <Link href={`/shop?size=${result.size}`} className="group mt-3 inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em]">
                Shop size {result.size} <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

export function SizeGuideClient() {
  const base = useId();
  const [tab, setTab] = useState<Tab>("tops");
  const [unit, setUnit] = useState<Unit>("in");

  return (
    <div className="container-x py-12 sm:py-16">
      <div className="grid gap-14 lg:grid-cols-[1fr_440px] lg:gap-16">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Tabs<Tab>
              base={base}
              label="Size chart category"
              value={tab}
              onChange={setTab}
              tabs={[
                { id: "tops", label: "Tops" },
                { id: "bottoms", label: "Bottoms" },
                { id: "headwear", label: "Headwear" },
              ]}
              className="flex-1 border-b-0"
            />
            {tab !== "headwear" && (
              <div role="group" aria-label="Units" className="inline-flex border border-line-strong">
                {(["in", "cm"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={unit === u}
                    onClick={() => setUnit(u)}
                    className={cn("min-h-11 px-5 text-[13px] font-semibold uppercase tracking-[0.1em]", unit === u ? "bg-fg text-bg" : "hover:bg-surface-2")}
                  >
                    {u === "in" ? "in" : "cm"}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div role="tabpanel" id={panelId(base, tab)} aria-labelledby={tabId(base, tab)} className="mt-4">
            <SizeChartTable set={tab} unit={unit} />
            <p className="mt-3 text-[13px] text-muted">
              {tab === "headwear"
                ? "Head circumference ranges are approximate."
                : "Garment measurements, laid flat. Allow ±0.5 in (1 cm) for variance. Chest and waist are full circumference."}
            </p>
          </div>

          <section aria-labelledby="fit-title" className="mt-16">
            <h2 id="fit-title" className="display text-4xl sm:text-5xl">Fit notes</h2>
            <dl className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2">
              {FIT_NOTES.map((f) => (
                <div key={f.name} className="bg-bg p-6">
                  <dt className="text-lg font-semibold">{f.name}</dt>
                  <dd className="mt-1.5 text-[15px] text-muted">{f.text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="measure-title" className="mt-16">
            <h2 id="measure-title" className="display text-4xl sm:text-5xl">How to measure</h2>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {MEASURE.map((m, i) => (
                <li key={m.name} className="grid grid-cols-[40px_1fr] gap-4 py-5 sm:grid-cols-[48px_160px_1fr]">
                  <span className="display text-3xl text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="text-lg font-semibold sm:pt-1">{m.name}</h3>
                  <p className="col-span-2 text-[15px] leading-relaxed text-muted sm:col-span-1 sm:pt-1.5">{m.text}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <FitFinder />
        </aside>
      </div>
    </div>
  );
}
