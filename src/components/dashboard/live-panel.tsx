import Link from "next/link";
import { CaptureRow } from "@/components/captures/capture-row";
import { Card, CardHeader, PillLink } from "@/components/ui/card";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import type { LiveActivity, Species } from "@/lib/types";

/** Today, from every device, as the pictures arrive. */
export async function LivePanel({ live }: { live: LiveActivity }) {
  const { t, f } = await getI18n();
  const x = t.dashboard.live;
  const figures: [string, string][] = [
    [x.today, live.captures === null ? t.common.noData : f.number(live.captures)],
    ...(["ANOPHELES", "AEDES", "CULEX"] as Species[]).map(
      (s): [string, string] => [t.enums.species[s], live.captures === null ? "–" : f.number(live.bySpecies[s])],
    ),
    [t.devices.unidentified, live.captures === null ? "–" : f.number(live.unidentified)],
  ];
  return (
    <Card className="min-w-0 p-6" aria-label={x.title}>
      <CardHeader
        title={x.title}
        description={fmt(x.sub, { reporting: live.devices.reportingToday, online: live.devices.online, total: live.devices.total })}
        action={<PillLink href="/devices">{t.common.seeAll}</PillLink>}
      />
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-glass-border bg-white px-3 py-2.5">
            <dt className="text-[11px] text-ink-faint">{label}</dt>
            <dd className="mt-0.5 text-lg font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <h4 className="mt-5 text-xs font-semibold text-ink-soft">{x.latest}</h4>
      {live.recent.length ? (
        <ul className="divide-y divide-glass-border">
          {live.recent.slice(0, 6).map((c) => (
            <CaptureRow
              key={c.id}
              title={
                <Link href={`/devices/${c.deviceId}`} className="hover:text-accent">
                  {c.deviceId} · {c.areaName}
                </Link>
              }
              at={c.capturedAt}
              imageUrl={c.imageUrl}
              mosquitoes={c.mosquitoes}
              bySpecies={c.bySpecies}
              needsReview={c.needsReview}
              isDemo={c.isDemo}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-faint">{x.empty}</p>
      )}
    </Card>
  );
}
