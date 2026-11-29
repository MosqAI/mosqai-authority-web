import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/intelligence/print-button";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/ui/page-header";
import { DemoBanner, NeedsBackend } from "@/components/intelligence/ui";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import { BackendError } from "@/lib/backend";
import { getReport } from "@/lib/intelligence";

export default async function ReportPage({ params }: PageProps<"/reports/[id]">) {
  const [{ id }, { f, locale }] = await Promise.all([params, getI18n()]);
  const x = intelText(locale);
  const r = await getReport(id).catch((e) => {
    if (e instanceof BackendError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  });
  if (!r) return <PageContainer><NeedsBackend x={x} /></PageContainer>;
  const cell = (v: string | number | null) => (v === null ? "—" : typeof v === "number" ? f.number(v) : v);

  return (
    <PageContainer>
      <div className="flex flex-wrap items-end justify-between gap-3 pt-2 print:hidden">
        <Link href="/reports" className="flex items-center gap-1 text-xs text-ink-soft hover:text-ink">
          <ArrowLeft className="size-3.5" aria-hidden /> {x.reports.back}
        </Link>
        <div className="flex gap-2">
          <a href={`/reports/${r.id}/csv`} className="inline-flex items-center gap-1.5 rounded-lg border border-glass-border bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-glass-strong">
            <Download className="size-4" aria-hidden /> {x.reports.csv}
          </a>
          <PrintButton label={x.reports.print} />
        </div>
      </div>
      <header>
        <h1 className="text-2xl font-semibold text-ink">
          {x.reports.types[r.type] ?? r.type} · {r.cadence ? x.reports.cadence[r.cadence] : ""}
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          {f.date(`${r.periodStart}T12:00:00Z`)} – {f.date(`${r.periodEnd}T12:00:00Z`)} · {x.reports.generated} {f.dateTime(r.date)}
        </p>
      </header>
      <DemoBanner show={r.containsDemo} x={x} />
      {r.tables.map((table) => (
        <Card key={table.title} className="overflow-hidden break-inside-avoid">
          <h2 className="px-6 pt-5 pb-2 text-sm font-semibold text-ink">{table.title}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-ink-faint">
                <tr>
                  {table.columns.map((c) => (
                    <th key={c} className="px-4 py-2.5 font-medium first:pl-6">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, i) => (
                  <tr key={i} className="border-t border-glass-border">
                    {row.map((v, k) => (
                      <td key={k} className={`px-4 py-2 first:pl-6 ${k ? "text-ink-soft" : "font-medium text-ink"}`}>{cell(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
      <footer className="space-y-1 text-[11px] leading-relaxed text-ink-faint">
        {r.notes.map((n) => (
          <p key={n}>{n}</p>
        ))}
      </footer>
    </PageContainer>
  );
}
