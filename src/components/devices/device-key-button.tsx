"use client";

import { KeyRound } from "lucide-react";
import { useState, useTransition } from "react";
import { issueDeviceKeyAction } from "@/app/(console)/devices/actions";
import { SecretValue } from "@/components/devices/secret-value";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/client";

/** Issues a new camera key. Asks twice, because the old key stops working at once. */
export function DeviceKeyButton({ id }: { id: string }) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const [key, setKey] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  const press = () => {
    if (!confirming) return setConfirming(true);
    startTransition(async () => {
      const res = await issueDeviceKeyAction(id);
      setConfirming(false);
      setFailed(!res.ok);
      if (res.ok) setKey(res.deviceKey);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" className="py-3 text-sm" onClick={press} disabled={pending}>
        <KeyRound className="size-4" aria-hidden /> {confirming ? t.devices.keyConfirm : t.devices.newKey}
      </Button>
      {key && (
        <>
          <p className="text-xs text-ink-soft">{t.devices.keyHint}</p>
          <SecretValue label={t.devices.deviceKey} value={key} />
        </>
      )}
      {failed && <p className="text-xs text-rose-600">{t.common.actionFailed}</p>}
    </div>
  );
}
