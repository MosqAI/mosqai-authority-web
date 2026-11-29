import { Info, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Badge, type Tone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { IntelText } from "@/i18n/intelligence";
import { PERIODS, type Classification, type Notice } from "@/lib/intelligence";
import { fmt } from "@/i18n/config";

export const classTone: Record<Classification, Tone> = {
  SUSPECTED: "warning",
  TEST_CONFIRMED: "danger",
  UNVERIFIED: "neutral",
  TESTED_NEGATIVE: "success",
};

export function NeedsBackend({ x }: { x: IntelText }) {
  return (
    <Card className="flex items-start gap-3 p-6 text-sm text-ink-soft">
      <Info className="mt-0.5 size-4 shrink-0 text-ink-faint" aria-hidden />
      {x.common.needsBackend}
    </Card>
  );
}

/** Shown whenever any number on the page comes from demonstration data. */
export function DemoBanner({ show, x }: { show: boolean; x: IntelText }) {
  if (!show) return null;
  return (
    <p role="note" className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
      <ShieldAlert className="size-4 shrink-0" aria-hidden /> {x.common.demo}
    </p>
  );
}

export function Notes({ notice, x, association = false }: { notice: Notice; x: IntelText; association?: boolean }) {
  return (
    <div className="space-y-1 text-[11px] leading-relaxed text-ink-faint">
      {x.languageNote && <p>{x.languageNote}</p>}
      <p>{notice.selfReported}</p>
      {association && <p>{notice.association}</p>}
      <p>{notice.privacy}</p>
    </div>
  );
}

/** A count that may be withheld. Withheld is never shown as zero. */
export function Count({ value, x, format = String }: { value: number | null; x: IntelText; format?: (n: number) => string }) {
  if (value !== null) return <>{format(value)}</>;
  return (
    <span className="text-ink-faint" title={x.common.withheldHint}>
      {x.common.withheld}
    </span>
  );
}

export function ClassBadge({ value, x }: { value: Classification; x: IntelText }) {
  return <Badge tone={classTone[value]}>{x.classification[value]}</Badge>;
}

/** Plain GET form: filters live in the URL, work without JavaScript and can be shared. */
export function FilterBar({
  x,
  days,
  children,
  t,
}: {
  x: IntelText;
  days: number;
  children?: React.ReactNode;
  t: { lastDays: string };
}) {
  const select = "glass-strong rounded-lg py-2 pr-8 pl-3 text-xs font-medium text-ink";
  return (
    <form className="flex flex-wrap items-end gap-2.5" method="get">
      <label className="flex flex-col gap-1 text-[11px] text-ink-faint">
        {x.common.period}
        <select name="days" defaultValue={days} className={select}>
          {PERIODS.map((p) => (
            <option key={p} value={p}>
              {fmt(t.lastDays, { days: p })}
            </option>
          ))}
        </select>
      </label>
      {children}
      <button type="submit" className="rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-white hover:bg-accent-strong">
        {x.common.apply}
      </button>
    </form>
  );
}

export function FilterSelect({
  name,
  label,
  value,
  options,
  all,
}: {
  name: string;
  label: string;
  value?: string;
  options: { value: string; label: string }[];
  all: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-[11px] text-ink-faint">
      {label}
      <select name={name} defaultValue={value ?? ""} className="glass-strong max-w-56 rounded-lg py-2 pr-8 pl-3 text-xs font-medium text-ink">
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Stat({ label, value, sub, tone = "text-ink" }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: string }) {
  return (
    <Card className="flex flex-col gap-2 p-5">
      <h3 className="text-[13px] text-ink-soft">{label}</h3>
      <p className={`text-2xl leading-none font-semibold tracking-tight ${tone}`}>{value}</p>
      {sub && <p className="text-[11px] text-ink-faint">{sub}</p>}
    </Card>
  );
}

export function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-xs text-ink-soft transition hover:text-accent">
      {children}
    </Link>
  );
}

export const pct = (n: number | null) => (n === null ? "—" : `${Math.round(n * 100)}%`);
export const signed = (n: number | null) => (n === null ? "—" : `${n > 0 ? "+" : ""}${Math.round(n * 100)}%`);
