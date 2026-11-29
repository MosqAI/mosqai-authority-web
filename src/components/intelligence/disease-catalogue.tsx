"use client";

import { useState, useTransition } from "react";
import { createDiseaseAction, diseaseStatusAction } from "@/app/(console)/intelligence-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { intelText } from "@/i18n/intelligence";
import type { Disease } from "@/lib/intelligence-types";

const input = "w-full rounded-lg border border-glass-border bg-white px-3 py-2 text-sm text-ink";
const FIELDS = ["code", "name", "category", "summary", "symptoms", "urgentSigns", "prevention", "care", "vectorNote", "testTypes", "checkInQuestion", "sourceTitle", "sourceUrl"] as const;
const LONG = new Set(["summary", "symptoms", "urgentSigns", "prevention", "testTypes"]);

export function DiseaseCatalogue({ diseases, canEdit }: { diseases: Disease[]; canEdit: boolean }) {
  const { locale } = useI18n();
  const x = intelText(locale).diseases;
  const common = intelText(locale).common;
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [reviewer, setReviewer] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError("");
      const r = await fn();
      if (!r.ok) setError(r.error ?? common.failed);
      else after?.();
    });

  return (
    <>
      {!canEdit && <p className="text-xs text-ink-faint">{x.adminOnly}</p>}
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {diseases.map((d) => (
          <Card key={d.code} className="flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-ink">{d.name}</h2>
              <Badge tone={d.status === "ACTIVE" ? "success" : d.status === "DRAFT" ? "info" : "neutral"}>{x.status[d.status]}</Badge>
              <Badge tone="neutral">{d.category}</Badge>
            </div>
            <p className="text-sm text-ink-soft">{d.content.summary}</p>
            <p className="text-xs text-ink-faint">{d.vectorNote}</p>
            <dl className="grid gap-1 text-xs">
              <div><dt className="inline text-ink-faint">{x.tests}: </dt><dd className="inline text-ink">{d.testTypes.join(", ") || "—"}</dd></div>
              <div>
                <dt className="inline text-ink-faint">{x.source}: </dt>
                <dd className="inline"><a href={d.sourceUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">{d.sourceTitle}</a></dd>
              </div>
            </dl>
            <p className={`text-xs ${d.validated ? "text-emerald-700" : "text-amber-700"}`}>
              {d.validated ? fmt(x.validated, { name: d.reviewedBy ?? "" }) : x.notValidated}
            </p>
            {canEdit && (
              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-glass-border pt-3">
                {d.status !== "ACTIVE" && (
                  <>
                    <input
                      className={`${input} max-w-64 text-xs`}
                      placeholder={x.reviewer}
                      aria-label={x.reviewer}
                      value={reviewer[d.code] ?? ""}
                      onChange={(e) => setReviewer((r) => ({ ...r, [d.code]: e.target.value }))}
                    />
                    <Button disabled={pending || (!d.validated && (reviewer[d.code] ?? "").trim().length < 3)} onClick={() => act(() => diseaseStatusAction(d.code, "ACTIVE", reviewer[d.code]))}>
                      {d.status === "RETIRED" ? x.restore : x.publish}
                    </Button>
                  </>
                )}
                {d.status === "ACTIVE" && (
                  <Button variant="secondary" disabled={pending} onClick={() => act(() => diseaseStatusAction(d.code, "RETIRED"))}>
                    {x.retire}
                  </Button>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      {canEdit && (
        <Card className="p-5">
          {!adding ? (
            <Button variant="secondary" onClick={() => setAdding(true)}>{x.add}</Button>
          ) : (
            <form
              className="grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                act(() => createDiseaseAction(Object.fromEntries(FIELDS.map((k) => [k, form[k] ?? ""])) as never), () => {
                  setAdding(false);
                  setForm({});
                });
              }}
            >
              {FIELDS.map((k) => (
                <label key={k} className={`flex flex-col gap-1 text-xs text-ink-soft ${LONG.has(k) ? "sm:col-span-2" : ""}`}>
                  {x.fields[k === "checkInQuestion" ? "checkIn" : k]}
                  {LONG.has(k) ? (
                    <textarea required={k !== "testTypes"} rows={3} className={input} value={form[k] ?? ""} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
                  ) : (
                    <input required className={input} value={form[k] ?? ""} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
                  )}
                </label>
              ))}
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={pending}>{common.save}</Button>
                <Button variant="secondary" onClick={() => setAdding(false)}>{common.cancel}</Button>
              </div>
            </form>
          )}
        </Card>
      )}
    </>
  );
}
