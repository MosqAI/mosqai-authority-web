import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import type { Species } from "@/lib/types";

/** One trap picture: thumbnail, what the AI saw in it and when. */
export async function CaptureRow({
  title,
  at,
  imageUrl,
  mosquitoes,
  bySpecies,
  needsReview,
  isDemo,
}: {
  title?: React.ReactNode;
  at: string;
  imageUrl: string | null;
  mosquitoes: number | null;
  bySpecies: Partial<Record<Species, number>>;
  needsReview: boolean;
  isDemo?: boolean;
}) {
  const { t, f } = await getI18n();
  const found = (Object.entries(bySpecies) as [Species, number][]).filter(([, n]) => n > 0);
  const unidentified = (mosquitoes ?? 0) - found.reduce((a, [, n]) => a + n, 0);
  return (
    <li className="flex items-center gap-3 py-3">
      {imageUrl ? (
        <a href={imageUrl} target="_blank" rel="noreferrer" className="shrink-0">
          {/* A signed, short-lived backend link: the image optimiser would only cache it past its expiry. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={t.devices.photoAlt} className="size-12 rounded-lg border border-glass-border object-cover" loading="lazy" />
        </a>
      ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-100">
          <Camera className="size-4 text-ink-faint" aria-hidden />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{title ?? fmt(t.devices.found, { count: mosquitoes ?? 0 })}</p>
        <p className="mt-1 flex flex-wrap gap-1.5">
          {found.map(([species, n]) => (
            <Badge key={species} tone={species === "ANOPHELES" || species === "AEDES" ? "danger" : "neutral"}>
              {n} × {t.enums.species[species]}
            </Badge>
          ))}
          {unidentified > 0 && (
            <Badge tone="warning">
              {unidentified} × {t.devices.unidentified}
            </Badge>
          )}
          {needsReview && <Badge tone="info">{t.devices.needsReview}</Badge>}
          {isDemo && <Badge tone="neutral">{t.devices.demo}</Badge>}
        </p>
      </div>
      <time className="shrink-0 text-[11px] text-ink-faint" dateTime={at}>
        {f.dateTime(at)}
      </time>
    </li>
  );
}
