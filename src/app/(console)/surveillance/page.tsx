import { Card, CardHeader } from "@/components/ui/card";
import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { CasesTrend } from "@/components/intelligence/charts";
import { ClassBadge, Count, DemoBanner, FilterBar, FilterSelect, NeedsBackend, Notes, Stat } from "@/components/intelligence/ui";
import { Badge } from "@/components/ui/badge";
import { fmt } from "@/i18n/config";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import { CLASSES, getSurveillance, period, type Surveillance } from "@/lib/intelligence";

export async function generateMetadata() {
  const { locale } = await getI18n();
  return { title: intelText(locale).surveillance.title };
}

const one = <T extends string>(v: unknown, allowed?: readonly T[]) =>
  typeof v === "string" && v && (!allowed || allowed.includes(v as T)) ? (v as T) : undefined;

export default async function SurveillancePage({ searchParams }: PageProps<"/surveillance">) {
  const q = await searchParams;
  const { t, f, locale } = await getI18n();
  const x = intelText(locale);
  const filters: Surveillance["filters"] = {
    days: period(q.days),
    disease: one(q.disease),
    area: one(q.area),
    classification: one(q.classification, CLASSES),
    status: one(q.status, ["OPEN", "DUE", "FINISHED"] as const),
  };
  const data = await getSurveillance(filters);
  const s = x.surveillance;

  return (
    <PageContainer>
      <PageHeader title={s.title} description={s.description} />
      {!data ? (
        <NeedsBackend x={x} />
      ) : (
        <>
          <DemoBanner show={data.hasDemo} x={x} />
          <FilterBar x={x} days={filters.days} t={t.common}>
            <FilterSelect name="disease" label={s.disease} value={filters.disease} all={x.common.all} options={data.diseaseOptions.map((d) => ({ value: d.code, label: d.name }))} />
            <FilterSelect name="area" label={s.area} value={filters.area} all={x.common.all} options={data.areaNames.map((a) => ({ value: a, label: a }))} />
            <FilterSelect name="classification" label={s.classification} value={filters.classification} all={x.common.all} options={CLASSES.map((c) => ({ value: c, label: x.classification[c] }))} />
            <FilterSelect name="status" label={s.status} value={filters.status} all={x.common.all} options={(["OPEN", "DUE", "FINISHED"] as const).map((v) => ({ value: v, label: x.status[v] }))} />
          </FilterBar>

          <section aria-label={s.classification} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {CLASSES.map((c) => (
              <Stat
                key={c}
                label={x.classification[c]}
                value={<Count value={data.totals.cases[c]} x={x} format={f.number} />}
                sub={
                  <>
                    {x.common.previous}: <Count value={data.previous.cases[c]} x={x} format={f.number} />
                  </>
                }
              />
            ))}
            <Stat label={s.affected} value={<Count value={data.totals.households} x={x} format={f.number} />} sub={fmt(x.common.lastDays, { days: data.period.days })} />
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Card className="min-w-0 p-6">
              <CardHeader title={s.trend} description={`${f.date(`${data.period.from}T12:00:00Z`)} – ${f.date(`${data.period.to}T12:00:00Z`)}`} />
              <div className="mt-4">
                {data.trend ? (
                  <CasesTrend data={data.trend.map((b) => ({ to: b.to, ...b.cases }))} labels={x.classification} />
                ) : (
                  <p className="py-10 text-center text-sm text-ink-faint">{x.common.withheldHint}</p>
                )}
              </div>
            </Card>
            <Card className="p-6">
              <CardHeader title={s.followUp} description={data.followUp ? undefined : s.nationalOnly} />
              {data.followUp && (
                <dl className="mt-4 divide-y divide-glass-border text-sm">
                  {(["open", "due", "finished"] as const).map((k) => (
                    <div key={k} className="flex justify-between py-3">
                      <dt className="text-ink-soft">{s[k]}</dt>
                      <dd className="font-semibold text-ink">{f.number(data.followUp![k])}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Card>
          </div>

          <Card className="overflow-hidden">
            <h2 className="px-6 pt-5 pb-2 text-sm font-semibold text-ink">{s.byDisease}</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs text-ink-faint">
                  <tr>
                    <th className="px-6 py-3 font-medium">{s.disease}</th>
                    {CLASSES.map((c) => (
                      <th key={c} className="px-4 py-3 text-right font-medium">{x.classification[c]}</th>
                    ))}
                    <th className="px-6 py-3 text-right font-medium">{s.affected}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.diseases.map((d) => (
                    <tr key={d.code} className="border-t border-glass-border">
                      <td className="px-6 py-3">
                        <span className="font-medium text-ink">{d.name}</span>{" "}
                        <Badge tone={d.support === "FULL" ? "info" : "neutral"}>{s.support[d.support]}</Badge>
                      </td>
                      {CLASSES.map((c) => (
                        <td key={c} className="px-4 py-3 text-right text-ink-soft"><Count value={d.cases[c]} x={x} format={f.number} /></td>
                      ))}
                      <td className="px-6 py-3 text-right text-ink-soft"><Count value={d.households} x={x} format={f.number} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="px-6 pt-5 pb-2 text-sm font-semibold text-ink">{s.byArea}</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs text-ink-faint">
                  <tr>
                    <th className="px-6 py-3 font-medium">{s.area}</th>
                    {CLASSES.map((c) => (
                      <th key={c} className="px-4 py-3 text-right font-medium"><ClassBadge value={c} x={x} /></th>
                    ))}
                    <th className="px-6 py-3 text-right font-medium">{s.affected}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.areas.map((a) => (
                    <tr key={a.name} className="border-t border-glass-border">
                      <td className="px-6 py-3">
                        <span className="block font-medium text-ink">{a.name}</span>
                        <span className="text-[11px] text-ink-faint">{a.district}</span>
                      </td>
                      {CLASSES.map((c) => (
                        <td key={c} className="px-4 py-3 text-right text-ink-soft"><Count value={a.cases[c]} x={x} format={f.number} /></td>
                      ))}
                      <td className="px-6 py-3 text-right text-ink-soft"><Count value={a.households} x={x} format={f.number} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Notes notice={data.notice} x={x} />
        </>
      )}
    </PageContainer>
  );
}
