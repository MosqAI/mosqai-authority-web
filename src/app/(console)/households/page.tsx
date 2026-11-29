import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { Count, DemoBanner, NeedsBackend, Notes, pct, Stat } from "@/components/intelligence/ui";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import { getHouseholds } from "@/lib/intelligence";

export async function generateMetadata() {
  const { locale } = await getI18n();
  return { title: intelText(locale).households.title };
}

export default async function HouseholdsPage() {
  const { f, locale } = await getI18n();
  const x = intelText(locale);
  const h = x.households;
  const data = await getHouseholds();
  const day = (d: string | null) => (d ? f.date(`${d}T12:00:00Z`) : h.none);

  return (
    <PageContainer>
      <PageHeader title={h.title} description={h.description} />
      {!data ? (
        <NeedsBackend x={x} />
      ) : (
        <>
          <DemoBanner show={data.hasDemo} x={x} />
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Stat label={h.registered} value={f.number(data.totals.registered)} />
            <Stat label={h.sharing} value={f.number(data.totals.sharing)} />
            <Stat
              label={h.responded}
              value={f.number(data.totals.responded30d)}
              sub={pct(data.totals.sharing ? data.totals.responded30d / data.totals.sharing : null)}
            />
          </section>

          <Card className="overflow-hidden">
            <h2 className="px-6 pt-5 pb-2 text-sm font-semibold text-ink">{h.coverage}</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs text-ink-faint">
                  <tr>
                    <th className="px-6 py-3 font-medium">{h.area}</th>
                    <th className="px-4 py-3 text-right font-medium">{h.sharing}</th>
                    <th className="px-6 py-3 text-right font-medium">{h.responded}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.areas.map((a) => (
                    <tr key={a.name} className="border-t border-glass-border">
                      <td className="px-6 py-3 font-medium text-ink">{a.name}</td>
                      <td className="px-4 py-3 text-right text-ink-soft"><Count value={a.sharing} x={x} /></td>
                      <td className="px-6 py-3 text-right text-ink-soft"><Count value={a.responded30d} x={x} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="px-6 pt-5 pb-2">
              <h2 className="text-sm font-semibold text-ink">{h.records}</h2>
              <p className="mt-0.5 text-xs text-ink-faint">{data.records ? h.viewed : h.restricted}</p>
            </div>
            {data.records && (
              <div className="max-h-[560px] overflow-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="sticky top-0 bg-white text-xs text-ink-faint">
                    <tr>
                      {[h.code, h.area, h.size, h.reports, h.confirmed, h.due, h.lastReport, h.lastCheckIn].map((c) => (
                        <th key={c} className="px-4 py-3 font-medium first:pl-6">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.records.map((r) => (
                      <tr key={r.code} className="border-t border-glass-border hover:bg-accent-soft/50">
                        <td className="px-4 py-2.5 pl-6">
                          <Link href={`/households/${r.code}`} className="font-medium text-accent hover:underline">{r.code}</Link>
                          {r.source === "DEMO" && <Badge tone="warning" className="ml-2">Demo</Badge>}
                        </td>
                        <td className="px-4 py-2.5 text-ink-soft">{r.area ?? <span className="text-ink-faint">{h.areaHidden}</span>}</td>
                        <td className="px-4 py-2.5 text-ink-soft">{r.sizeBand}</td>
                        <td className="px-4 py-2.5 text-ink-soft">{r.reports}</td>
                        <td className="px-4 py-2.5 text-ink-soft">{r.confirmed}</td>
                        <td className="px-4 py-2.5">{r.followUpDue ? <Badge tone="warning">{r.followUpDue}</Badge> : <span className="text-ink-faint">0</span>}</td>
                        <td className="px-4 py-2.5 text-ink-soft">{day(r.lastReportedOn)}</td>
                        <td className="px-4 py-2.5 text-ink-soft">{day(r.lastCheckInOn)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          <Notes notice={data.notice} x={x} />
        </>
      )}
    </PageContainer>
  );
}
