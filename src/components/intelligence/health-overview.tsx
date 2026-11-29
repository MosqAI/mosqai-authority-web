import { Card, CardHeader } from "@/components/ui/card";
import { fmt } from "@/i18n/config";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import type { Overview } from "@/lib/intelligence";
import { AssociationChart } from "./charts";
import { Count, DemoBanner, FilterBar, NeedsBackend, Notes, pct, SectionLink, signed, Stat } from "./ui";

/** Dashboard overview of device observations beside household self-reports. */
export async function HealthOverview({ overview: o, days }: { overview: Overview | null; days: number }) {
  const { t, f, locale } = await getI18n();
  const x = intelText(locale);
  const v = x.overview;
  if (!o) return <NeedsBackend x={x} />;
  const species = Object.entries(o.mosquitoes.species) as [string, number][];
  const speciesTotal = species.reduce((a, [, n]) => a + n, 0);
  const c = o.completeness;

  return (
    <div className="flex flex-col gap-5">
      <DemoBanner show={o.provenance.containsDemo} x={x} />
      <FilterBar x={x} days={days} t={t.common} />

      <section aria-label={x.common.deviceObservations} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label={v.connected} value={`${f.number(o.devices.connected)} / ${f.number(o.devices.total)}`} />
        <Stat
          label={v.households}
          value={f.number(o.households.withDevices)}
          sub={fmt(v.householdsSub, { sharing: f.number(o.households.sharing), registered: f.number(o.households.registered) })}
        />
        <Stat
          label={v.captured}
          value={o.mosquitoes.captures === null ? x.common.noData : f.number(o.mosquitoes.captures)}
          sub={`${signed(o.mosquitoes.previous.change)} ${x.common.previous} · ${fmt(v.capturedSub, { allTime: f.number(o.capturedAllTime) })}`}
        />
        <Stat
          label={v.suspected}
          value={f.number(o.health.cases.SUSPECTED)}
          sub={`${x.common.previous}: ${f.number(o.health.previous.cases.SUSPECTED)}`}
          tone="text-amber-700"
        />
        <Stat
          label={v.confirmed}
          value={f.number(o.health.cases.TEST_CONFIRMED)}
          sub={fmt(v.affected, { count: f.number(o.health.households) })}
          tone="text-rose-600"
        />
      </section>

      <Card className="min-w-0 p-6">
        <CardHeader title={x.common.associationTitle} description={o.provenance.association} action={<SectionLink href="/surveillance">{t.common.seeAll}</SectionLink>} />
        <div className="mt-4">
          <AssociationChart
            data={o.series.map((s) => ({ from: s.from, to: s.to, rate: s.rate === null ? null : Math.round(s.rate * 10) / 10, suspected: s.cases.SUSPECTED, confirmed: s.cases.TEST_CONFIRMED }))}
            labels={{ rate: x.common.perTrapDay, suspected: x.classification.SUSPECTED, confirmed: x.classification.TEST_CONFIRMED }}
          />
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-6">
          <CardHeader title={v.distribution} description={x.common.householdReports} />
          <ul className="mt-4 space-y-3 text-sm">
            {o.health.diseases.map((d) => (
              <li key={d.code} className="flex items-center justify-between gap-3">
                <span className="text-ink">{d.name}</span>
                <span className="text-right text-xs text-ink-soft">
                  {x.classification.SUSPECTED} <Count value={d.cases.SUSPECTED} x={x} format={f.number} /> ·{" "}
                  {x.classification.TEST_CONFIRMED} <Count value={d.cases.TEST_CONFIRMED} x={x} format={f.number} />
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <CardHeader title={v.species} description={x.common.deviceObservations} action={<SectionLink href="/analytics">{t.common.seeAll}</SectionLink>} />
          <ul className="mt-4 space-y-2.5 text-sm">
            {species.map(([k, n]) => (
              <li key={k} className="flex items-center gap-3">
                <span className="w-32 text-ink">{k === "UNIDENTIFIED" ? v.unidentified : t.enums.species[k as "ANOPHELES"] ?? k}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/70">
                  <span className="block h-full rounded-full bg-accent/70" style={{ width: `${speciesTotal ? (n / speciesTotal) * 100 : 0}%` }} />
                </span>
                <span className="w-14 text-right text-xs text-ink-soft">{f.number(n)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <CardHeader title={v.changes} description={fmt(x.common.lastDays, { days: o.period.days })} />
          <ul className="mt-4 space-y-2.5 text-sm">
            {o.changes.map((ch) => (
              <li key={ch.area} className="flex justify-between gap-3">
                <span className="text-ink">{ch.area}</span>
                <span className={ch.change > 0 ? "text-rose-600" : "text-emerald-600"}>{signed(ch.change)}</span>
              </li>
            ))}
            {!o.changes.length && <li className="text-ink-faint">{v.noChanges}</li>}
          </ul>
        </Card>
      </div>

      <Card className="p-6">
        <CardHeader title={v.completeness} />
        <dl className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {[
            [v.deviceCoverage, pct(c.deviceDayCoverage)],
            [v.identified, pct(c.speciesIdentified)],
            [v.householdCoverage, `${pct(c.householdCoverage)} (${f.number(c.respondingHouseholds)} / ${f.number(c.sharingHouseholds)})`],
            [v.onset, pct(c.onsetDateRecorded)],
            [v.testDetails, pct(c.positivesWithTestDetails)],
          ].map(([k, val]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-glass-border py-1.5">
              <dt className="text-ink-soft">{k}</dt>
              <dd className="font-medium text-ink">{val}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Notes notice={o.provenance} x={x} association />
    </div>
  );
}
