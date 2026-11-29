import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import type { DeviceHistory } from "@/lib/intelligence";

export async function DeviceOperations({ history: h }: { history: DeviceHistory }) {
  const { f, locale } = await getI18n();
  const x = intelText(locale);
  const d = x.device;
  const p = h.performance;
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="p-6">
        <h2 className="text-sm font-semibold text-ink">{d.performance}</h2>
        {h.isDemo && <p className="mt-2 text-xs text-amber-700">{x.common.demo}</p>}
        <dl className="mt-3 divide-y divide-glass-border text-sm">
          {[
            [d.reported, `${p.reportedDays} / ${p.days}`],
            [d.captures, p.reportedDays ? f.number(p.captures) : x.common.noData],
            [d.drops, f.number(p.disconnections)],
            [d.signal, p.signalDbm === null ? x.common.noData : `${p.signalDbm} dBm`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2.5">
              <dt className="text-ink-soft">{k}</dt>
              <dd className="font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-5 text-xs font-semibold text-ink">{d.household}</h3>
        <p className="mt-1 text-sm text-ink">{h.householdLinked ? d.linked : d.unlinked}</p>
        <p className="mt-1 text-[11px] text-ink-faint">{d.householdHint}</p>
      </Card>
      <Card className="p-6">
        <h2 className="text-sm font-semibold text-ink">{d.schedules}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {h.schedules.filter((s) => s.enabled).map((s) => (
            <li key={s.id} className="flex justify-between gap-3">
              <span className="text-ink">{s.time} · {s.days.length ? s.days.map((n) => d.weekdays[n]).join(", ") : d.everyDay}</span>
              <Badge tone={s.action === "ON" ? "success" : "neutral"}>{s.action === "ON" ? d.on : d.off}</Badge>
            </li>
          ))}
          {!h.schedules.some((s) => s.enabled) && <li className="text-ink-faint">{d.noSchedule}</li>}
        </ul>
      </Card>
      <Card className="p-6">
        <h2 className="text-sm font-semibold text-ink">{d.history}</h2>
        <ul className="mt-3 max-h-72 space-y-2.5 overflow-y-auto text-sm">
          {h.events.map((e) => (
            <li key={e.id} className="flex justify-between gap-3">
              <span className="text-ink">{d.events[`${e.kind}_${e.value}`] ?? e.value}</span>
              <span className="shrink-0 text-xs text-ink-faint">{f.dateTime(e.at)}</span>
            </li>
          ))}
          {!h.events.length && <li className="text-ink-faint">{d.noHistory}</li>}
        </ul>
      </Card>
    </div>
  );
}
