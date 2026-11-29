"use client";

import { useState, useTransition } from "react";
import { createFacilityAction, updateFacilityAction } from "@/app/(console)/intelligence-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { intelText } from "@/i18n/intelligence";
import type { Facility } from "@/lib/intelligence-types";

const input = "w-full rounded-lg border border-glass-border bg-white px-3 py-2 text-sm text-ink";
const KINDS = ["HOSPITAL", "HEALTH_CENTRE", "HEALTH_POST", "CLINIC"] as const;

export function FacilitiesList({ facilities, canEdit }: { facilities: Facility[]; canEdit: boolean }) {
  const { f, locale } = useI18n();
  const x = intelText(locale).facilities;
  const common = intelText(locale).common;
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [source, setSource] = useState<Record<string, string>>({});
  const [form, setForm] = useState<Record<string, string>>({ kind: "HEALTH_CENTRE" });

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError("");
      const r = await fn();
      if (!r.ok) setError(r.error ?? common.failed);
      else after?.();
    });
  const field = (k: keyof typeof x.fields, type = "text") => (
    <label className="flex flex-col gap-1 text-xs text-ink-soft">
      {x.fields[k]}
      <input
        type={type}
        step="any"
        required={!["phone", "services"].includes(k)}
        className={input}
        value={form[k] ?? ""}
        onChange={(e) => setForm((s) => ({ ...s, [k]: e.target.value }))}
      />
    </label>
  );

  return (
    <>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <tbody>
              {facilities.map((fc) => (
                <tr key={fc.id} className={`border-t border-glass-border first:border-t-0 ${fc.active ? "" : "opacity-60"}`}>
                  <td className="px-6 py-4 align-top">
                    <p className="font-medium text-ink">{fc.name}</p>
                    <p className="text-xs text-ink-faint">{x.kinds[fc.kind]} · {fc.address}, {fc.district}{fc.phone ? ` · ${fc.phone}` : ""}</p>
                    {!!fc.services.length && <p className="text-xs text-ink-faint">{fc.services.join(", ")}</p>}
                  </td>
                  <td className="px-4 py-4 align-top">
                    {fc.verifiedAt ? (
                      <Badge tone="success">{fmt(x.verified, { date: f.date(fc.verifiedAt) })}</Badge>
                    ) : (
                      <Badge tone="warning">{x.unverified}</Badge>
                    )}
                    {fc.verificationSource && <p className="mt-1 max-w-64 text-[11px] text-ink-faint">{fc.verificationSource}</p>}
                  </td>
                  {canEdit && (
                    <td className="px-6 py-4 text-right align-top">
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex gap-2">
                          <input
                            className={`${input} w-64 text-xs`}
                            placeholder={x.verifyHint}
                            aria-label={x.verify}
                            value={source[fc.id] ?? ""}
                            onChange={(e) => setSource((s) => ({ ...s, [fc.id]: e.target.value }))}
                          />
                          <Button disabled={pending || (source[fc.id] ?? "").trim().length < 5} onClick={() => act(() => updateFacilityAction(fc.id, { verificationSource: source[fc.id] }))}>
                            {x.verify}
                          </Button>
                        </div>
                        <Button variant="secondary" disabled={pending} onClick={() => act(() => updateFacilityAction(fc.id, { active: !fc.active }))}>
                          {fc.active ? x.hide : x.show}
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {!facilities.length && (
                <tr>
                  <td className="px-6 py-10 text-center text-sm text-ink-faint">{x.unverified}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {canEdit && (
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink">{x.add}</h2>
          <form
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              act(() => createFacilityAction(form as never), () => setForm({ kind: "HEALTH_CENTRE" }));
            }}
          >
            {field("name")}
            <label className="flex flex-col gap-1 text-xs text-ink-soft">
              {x.fields.kind}
              <select className={input} value={form.kind} onChange={(e) => setForm((s) => ({ ...s, kind: e.target.value }))}>
                {KINDS.map((k) => (
                  <option key={k} value={k}>{x.kinds[k]}</option>
                ))}
              </select>
            </label>
            {field("district")}
            {field("address")}
            {field("lat", "number")}
            {field("lng", "number")}
            {field("phone")}
            {field("services")}
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={pending}>{common.save}</Button>
            </div>
          </form>
          <p className="mt-3 text-[11px] text-ink-faint">{x.partner}</p>
        </Card>
      )}
    </>
  );
}
