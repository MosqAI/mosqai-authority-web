import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/ui/page-header";
import { ClassBadge, NeedsBackend } from "@/components/intelligence/ui";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import { BackendError } from "@/lib/backend";
import { getHousehold } from "@/lib/intelligence";
import { can, requireRole } from "@/lib/session";

export default async function HouseholdPage({ params }: PageProps<"/households/[code]">) {
  await requireRole(can.registerDevices);
  const [{ code }, { f, locale }] = await Promise.all([params, getI18n()]);
  const x = intelText(locale);
  const h = x.households;
  const data = await getHousehold(code).catch((e) => {
    if (e instanceof BackendError && (e.status === 404 || e.status === 403)) notFound();
    throw e;
  });
  const day = (d: string | null) => (d ? f.date(`${d}T12:00:00Z`) : h.none);

  return (
    <PageContainer>
      <Link href="/households" className="flex items-center gap-1 pt-2 text-xs text-ink-soft hover:text-ink">
        <ArrowLeft className="size-3.5" aria-hidden /> {h.title}
      </Link>
      {!data ? (
        <NeedsBackend x={x} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-ink">{data.code}</h1>
            {data.source === "DEMO" && <Badge tone="warning">{x.common.demo}</Badge>}
            <Badge tone="neutral">{x.common.selfReported}</Badge>
          </div>
          <p className="text-sm text-ink-soft">
            {h.area}: {data.area ?? h.areaHidden} · {h.size}: {data.sizeBand} · {h.viewed}
          </p>

          <Card className="p-6">
            <h2 className="text-sm font-semibold text-ink">{h.timeline}</h2>
            {!data.reports.length && <p className="mt-3 text-sm text-ink-faint">{h.none}</p>}
            <ol className="mt-4 space-y-4">
              {data.reports.map((r, i) => (
                <li key={i} className="rounded-xl border border-glass-border p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink">{r.disease}</span>
                    <ClassBadge value={r.classification} x={x} />
                    <span className="text-xs text-ink-faint">{day(r.reportedOn)}</span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-4">
                    {[
                      [h.people, r.people],
                      [h.onset, day(r.onsetDate)],
                      [h.test, `${r.testStatus}${r.testType ? ` · ${r.testType}` : ""}${r.testDate ? ` · ${day(r.testDate)}` : ""}`],
                      [h.progress, r.progress],
                      [h.nextFollowUp, r.followUpDueAt ? f.date(r.followUpDueAt) : h.none],
                      [h.updates, r.updates.length ? r.updates.map((u) => `${day(u.on)} (${u.via.toLowerCase()})`).join(", ") : h.none],
                    ].map(([k, v]) => (
                      <div key={String(k)}>
                        <dt className="text-ink-faint">{k}</dt>
                        <dd className="text-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-6">
            <h2 className="text-sm font-semibold text-ink">{h.checkIns}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.checkIns.map((c, i) => (
                <li key={i}>
                  <Badge tone={c.anyoneIll ? "warning" : "success"}>{day(c.on)} · {c.anyoneIll ? h.ill : h.well}</Badge>
                </li>
              ))}
              {!data.checkIns.length && <li className="text-sm text-ink-faint">{h.none}</li>}
            </ul>
          </Card>
        </>
      )}
    </PageContainer>
  );
}
