import Link from "next/link";
import { Badge, deviceStatusTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { fmt } from "@/i18n/config";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import type { DeviceActivity } from "@/lib/intelligence";
import { DemoBanner, FilterBar, signed } from "./ui";

export async function DeviceActivityTable({ data, days }: { data: DeviceActivity; days: number }) {
  const { t, f, locale } = await getI18n();
  const x = intelText(locale);
  const a = x.activity;
  const rate = (n: number | null) => (n === null ? x.common.noData : n.toFixed(1));
  const compare = [
    [a.current, data.current, null],
    [a.previous, data.previous, data.previous.change],
    [a.yearEarlier, data.yearEarlier, data.yearEarlier.change],
  ] as const;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3 pt-4">
        <h2 className="text-lg font-semibold text-ink">{a.title}</h2>
        <FilterBar x={x} days={days} t={t.common} />
      </div>
      <DemoBanner show={data.hasDemo} x={x} />
      <Card className="overflow-hidden">
        <h3 className="px-6 pt-5 pb-2 text-sm font-semibold text-ink">{a.historical}</h3>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-ink-faint">
            <tr>
              <th className="px-6 py-2.5 font-medium">{x.common.period}</th>
              <th className="px-4 py-2.5 text-right font-medium">{a.captures}</th>
              <th className="px-4 py-2.5 text-right font-medium">{x.common.perTrapDay}</th>
              <th className="px-6 py-2.5 text-right font-medium">{a.change}</th>
            </tr>
          </thead>
          <tbody>
            {compare.map(([label, m, change]) => (
              <tr key={label} className="border-t border-glass-border">
                <td className="px-6 py-2.5 text-ink">{label}</td>
                <td className="px-4 py-2.5 text-right text-ink-soft">{m.captures === null ? x.common.noData : f.number(m.captures)}</td>
                <td className="px-4 py-2.5 text-right text-ink-soft">{rate(m.rate)}</td>
                <td className="px-6 py-2.5 text-right text-ink-soft">{change === null ? "" : signed(change)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card className="overflow-hidden">
        <div className="max-h-[480px] overflow-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="sticky top-0 bg-white text-xs text-ink-faint">
              <tr>
                <th className="px-6 py-3 font-medium">{a.device}</th>
                <th className="px-4 py-3 text-right font-medium">{a.captures}</th>
                <th className="px-4 py-3 text-right font-medium">{a.rate}</th>
                <th className="px-4 py-3 text-right font-medium">{a.change}</th>
                <th className="px-6 py-3 text-right font-medium">{a.reported}</th>
              </tr>
            </thead>
            <tbody>
              {data.devices.map((d) => (
                <tr key={d.id} className="border-t border-glass-border">
                  <td className="px-6 py-2.5">
                    <Link href={`/devices/${d.id}`} className="font-medium text-accent hover:underline">{d.id}</Link>{" "}
                    <Badge tone={deviceStatusTone[d.status as "ONLINE"] ?? "neutral"}>{t.enums.deviceStatus[d.status as "ONLINE"] ?? d.status}</Badge>
                    <span className="block text-[11px] text-ink-faint">{d.area}</span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-ink-soft">{d.captures === null ? x.common.noData : f.number(d.captures)}</td>
                  <td className="px-4 py-2.5 text-right text-ink-soft">{rate(d.rate)}</td>
                  <td className="px-4 py-2.5 text-right text-ink-soft">{signed(d.change)}</td>
                  <td className="px-6 py-2.5 text-right text-ink-soft">{fmt("{a} / {b}", { a: d.reportedDays, b: d.possibleDays })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
