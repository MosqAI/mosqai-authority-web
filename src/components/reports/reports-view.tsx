"use client";

import { Download, Eye, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { generateReportAction } from "@/app/(console)/intelligence-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/fields";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination, paginate } from "@/components/ui/pagination";
import { useI18n } from "@/i18n/client";
import { intelText } from "@/i18n/intelligence";
import type { ReportSummary } from "@/lib/intelligence-types";

const TYPES = ["PUBLIC_HEALTH", "MOSQUITO_ACTIVITY", "DISEASE_REPORTING", "SYSTEM_PERFORMANCE"] as const;
const CADENCES = ["WEEKLY", "MONTHLY", "YEARLY"] as const;

export function ReportsView({ reports, canGenerate }: { reports: ReportSummary[]; canGenerate: boolean }) {
  const { t, f, locale } = useI18n();
  const x = intelText(locale).reports;
  const router = useRouter();
  const [type, setType] = useState<(typeof TYPES)[number]>("PUBLIC_HEALTH");
  const [cadence, setCadence] = useState<(typeof CADENCES)[number]>("MONTHLY");
  const [current, setCurrent] = useState(false);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const filtered = useMemo(() => reports.filter((r) => !filter || r.type === filter), [reports, filter]);
  const { rows, current: currentPage, pageCount } = paginate(filtered, page);

  const generate = () =>
    start(async () => {
      setError("");
      const r = await generateReportAction({ type, cadence, current });
      if (r.ok && r.id) router.push(`/reports/${r.id}`);
      else if (!r.ok) setError(r.error);
    });

  return (
    <>
      <PageHeader title={t.reports.title} description={t.reports.description} />

      <Card className="p-5">
        {canGenerate ? (
          <div className="flex flex-wrap items-end gap-2.5">
            <Select label={t.reports.reportType} value={type} onChange={(e) => setType(e.target.value as typeof type)}>
              {TYPES.map((k) => (
                <option key={k} value={k}>{x.types[k]}</option>
              ))}
            </Select>
            <Select label={x.period} value={cadence} onChange={(e) => setCadence(e.target.value as typeof cadence)}>
              {CADENCES.map((k) => (
                <option key={k} value={k}>{x.cadence[k]}</option>
              ))}
            </Select>
            <Select label={x.timing} value={current ? "current" : "last"} onChange={(e) => setCurrent(e.target.value === "current")}>
              <option value="last">{x.last}</option>
              <option value="current">{x.current}</option>
            </Select>
            <Button onClick={generate} disabled={pending}>
              <Plus className="size-4" aria-hidden /> {pending ? "…" : x.generate}
            </Button>
            {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
          </div>
        ) : (
          <p className="text-xs text-ink-soft">{x.viewerNote}</p>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5 pb-2">
          <h2 className="text-base font-semibold text-ink">{t.reports.recent}</h2>
          <Select label={t.reports.reportType} value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
            <option value="">{t.reports.allTypes}</option>
            {TYPES.map((k) => (
              <option key={k} value={k}>{x.types[k]}</option>
            ))}
          </Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs text-ink-faint">
              <tr>
                <th className="px-6 py-3 font-medium">{x.generated}</th>
                <th className="px-6 py-3 font-medium">{t.reports.type}</th>
                <th className="px-6 py-3 font-medium">{x.period}</th>
                <th className="px-6 py-3 text-right font-medium">{t.reports.action}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-glass-border hover:bg-accent-soft/50">
                  <td className="px-6 py-3.5 font-medium text-ink">{f.date(r.date)}</td>
                  <td className="px-6 py-3.5 text-ink-soft">
                    {x.types[r.type] ?? r.type}
                    {r.cadence && <Badge tone="neutral" className="ml-2">{x.cadence[r.cadence]}</Badge>}
                  </td>
                  <td className="px-6 py-3.5 text-ink-soft">
                    {f.date(`${r.periodStart}T12:00:00Z`)} – {f.date(`${r.periodEnd}T12:00:00Z`)}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {r.downloadable ? (
                      <span className="inline-flex gap-4">
                        <Link href={`/reports/${r.id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
                          <Eye className="size-3.5" aria-hidden /> {t.reports.view}
                        </Link>
                        <a href={`/reports/${r.id}/csv`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
                          <Download className="size-3.5" aria-hidden /> CSV
                        </a>
                      </span>
                    ) : (
                      <span className="text-xs text-ink-faint">{x.legacy}</span>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-ink-soft">{t.reports.empty}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} pageCount={pageCount} total={filtered.length} noun={t.reports.noun} onChange={setPage} />
      </Card>
    </>
  );
}
