"use client";

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "@/i18n/client";

const axis = { fontSize: 11, fill: "#64748b" };
export const CLASS_COLOR = { SUSPECTED: "#f59e0b", TEST_CONFIRMED: "#e11d48", UNVERIFIED: "#94a3b8", TESTED_NEGATIVE: "#10b981" };

/**
 * Device observations (line, right axis) beside household self-reports (bars, left axis).
 * Two scales and two kinds of mark, so they are never read as one measure.
 */
export function AssociationChart({
  data,
  labels,
}: {
  data: { from: string; to: string; rate: number | null; suspected: number | null; confirmed: number | null }[];
  labels: { rate: string; suspected: string; confirmed: string };
}) {
  const { f } = useI18n();
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.25)" />
        <XAxis dataKey="to" tickFormatter={(d: string) => f.shortDate(`${d}T12:00:00Z`)} tick={axis} axisLine={false} tickLine={false} minTickGap={16} />
        <YAxis yAxisId="cases" tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
        <YAxis yAxisId="rate" orientation="right" tick={axis} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} labelFormatter={(d) => f.date(`${d}T12:00:00Z`)} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar yAxisId="cases" dataKey="suspected" name={labels.suspected} stackId="c" fill={CLASS_COLOR.SUSPECTED} barSize={14} />
        <Bar yAxisId="cases" dataKey="confirmed" name={labels.confirmed} stackId="c" fill={CLASS_COLOR.TEST_CONFIRMED} barSize={14} radius={[4, 4, 0, 0]} />
        <Line yAxisId="rate" dataKey="rate" name={labels.rate} stroke="#7b3fe4" strokeWidth={2} dot={false} connectNulls={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

/** Reported cases over time, one line per classification; withheld buckets are gaps. */
export function CasesTrend({
  data,
  labels,
}: {
  data: Record<string, string | number | null>[];
  labels: Record<keyof typeof CLASS_COLOR, string>;
}) {
  const { f } = useI18n();
  return (
    <ResponsiveContainer width="100%" height={240}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.25)" />
        <XAxis dataKey="to" tickFormatter={(d: string) => f.shortDate(`${d}T12:00:00Z`)} tick={axis} axisLine={false} tickLine={false} minTickGap={16} />
        <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} labelFormatter={(d) => f.date(`${d}T12:00:00Z`)} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        {(Object.keys(CLASS_COLOR) as (keyof typeof CLASS_COLOR)[]).map((k) => (
          <Line key={k} dataKey={k} name={labels[k]} stroke={CLASS_COLOR[k]} strokeWidth={2} dot={false} connectNulls={false} />
        ))}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
