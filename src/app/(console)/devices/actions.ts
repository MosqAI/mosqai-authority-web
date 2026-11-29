"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { issueDeviceKey, registerDevice } from "@/lib/api";

const schema = z.object({
  type: z.enum(["MOSQUITO_TRAP", "CAMERA_TRAP", "WEATHER_SENSOR"]),
  areaName: z.string().trim().min(1),
  sector: z.string().trim().min(1).max(80),
});

export type RegisterResult = { ok: true; id: string; pairingCode: string; deviceKey: string } | { ok: false };

export async function registerDeviceAction(input: z.input<typeof schema>): Promise<RegisterResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false };
  try {
    const { device, pairingCode, deviceKey } = await registerDevice(parsed.data);
    revalidatePath("/devices");
    revalidatePath("/");
    return { ok: true, id: device.id, pairingCode, deviceKey };
  } catch {
    return { ok: false };
  }
}

/** The backend checks the role; a refusal comes back as a plain failure. */
export async function issueDeviceKeyAction(id: string): Promise<{ ok: true; deviceKey: string } | { ok: false }> {
  const parsed = z.string().trim().min(1).max(20).safeParse(id);
  if (!parsed.success) return { ok: false };
  try {
    return { ok: true, deviceKey: (await issueDeviceKey(parsed.data)).deviceKey };
  } catch {
    return { ok: false };
  }
}
