"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/client";

/** A value that is shown once, with a copy button. */
export function SecretValue({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value).catch(() => {});
    setCopied(true);
  };
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-glass-border bg-white p-4 shadow-sm">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium tracking-wide text-ink-faint uppercase">{label}</p>
        <p className="font-mono text-xs font-semibold break-all text-ink select-all">{value}</p>
      </div>
      <Button variant="secondary" onClick={copy}>
        {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
        {copied ? t.devices.copied : t.devices.copy}
      </Button>
    </div>
  );
}
