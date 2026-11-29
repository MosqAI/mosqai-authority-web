"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { backend } from "@/lib/backend";
import { can, requireRole } from "@/lib/session";

// Every action checks the role here as well; the backend checks it again.
export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

async function run(paths: string[], fn: () => Promise<{ id?: string } | void>): Promise<ActionResult> {
  try {
    const out = await fn();
    for (const p of paths) revalidatePath(p);
    return { ok: true, id: out?.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "failed" };
  }
}

const reportSchema = z.object({
  type: z.enum(["PUBLIC_HEALTH", "MOSQUITO_ACTIVITY", "DISEASE_REPORTING", "SYSTEM_PERFORMANCE"]),
  cadence: z.enum(["WEEKLY", "MONTHLY", "YEARLY"]),
  current: z.boolean(),
});
export async function generateReportAction(input: z.input<typeof reportSchema>) {
  await requireRole(can.registerDevices);
  const json = reportSchema.parse(input);
  return run(["/reports"], () => backend<{ id: string }>("/reports", { method: "POST", json }));
}

export async function alertAction(id: string, action: "acknowledge" | "dismiss") {
  await requireRole(can.registerDevices);
  z.uuid().parse(id);
  return run(["/alerts", "/"], () => backend(`/alerts/${id}/${action}`, { method: "POST" }).then(() => undefined));
}

const facilitySchema = z.object({
  name: z.string().trim().min(3).max(120),
  kind: z.enum(["HOSPITAL", "HEALTH_CENTRE", "HEALTH_POST", "CLINIC"]),
  district: z.string().trim().min(2).max(60),
  address: z.string().trim().min(3).max(160),
  lat: z.coerce.number().min(-3).max(-1),
  lng: z.coerce.number().min(28.8).max(31),
  phone: z.string().trim().max(20).optional(),
  services: z.string().max(400).optional(),
});
export async function createFacilityAction(input: z.input<typeof facilitySchema>) {
  await requireRole(can.registerDevices);
  const parsed = facilitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the fields: coordinates must be inside Rwanda." } as ActionResult;
  const { phone, services, ...rest } = parsed.data;
  const json = {
    ...rest,
    phone: phone || null,
    services: (services ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  };
  return run(["/facilities"], () => backend("/facilities", { method: "POST", json }).then(() => undefined));
}

export async function updateFacilityAction(id: string, patch: { verificationSource?: string; active?: boolean }) {
  await requireRole(can.registerDevices);
  z.uuid().parse(id);
  const json = z.object({ verificationSource: z.string().trim().min(5).max(300).optional(), active: z.boolean().optional() }).parse(patch);
  return run(["/facilities"], () => backend(`/facilities/${id}`, { method: "PATCH", json }).then(() => undefined));
}

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const diseaseSchema = z.object({
  code: z.string(),
  name: z.string(),
  category: z.string(),
  summary: z.string(),
  symptoms: z.string(),
  urgentSigns: z.string(),
  prevention: z.string(),
  care: z.string(),
  vectorNote: z.string(),
  testTypes: z.string(),
  checkInQuestion: z.string(),
  sourceTitle: z.string(),
  sourceUrl: z.string(),
});
export async function createDiseaseAction(input: z.input<typeof diseaseSchema>) {
  await requireRole(can.manageUsers);
  const d = diseaseSchema.parse(input);
  const json = {
    code: d.code.trim(),
    name: d.name.trim(),
    category: d.category.trim(),
    support: "AWARENESS",
    sortOrder: 100,
    vectors: [],
    vectorNote: d.vectorNote.trim(),
    content: { summary: d.summary.trim(), symptoms: lines(d.symptoms), urgentSigns: lines(d.urgentSigns), prevention: lines(d.prevention), care: d.care.trim() },
    testTypes: lines(d.testTypes),
    reportBases: ["SYMPTOMS", "PROVIDER", "TEST"],
    checkInQuestion: d.checkInQuestion.trim(),
    followUpDays: [2, 7],
    followUpSteps: ["CARE", "TEST", "PROGRESS"],
    sourceTitle: d.sourceTitle.trim(),
    sourceUrl: d.sourceUrl.trim(),
  };
  return run(["/diseases"], () => backend("/diseases", { method: "POST", json }).then(() => undefined));
}

export async function diseaseStatusAction(code: string, status: "ACTIVE" | "RETIRED", reviewedBy?: string) {
  await requireRole(can.manageUsers);
  const json = { status, ...(reviewedBy ? { reviewedBy: z.string().trim().min(3).max(120).parse(reviewedBy) } : {}) };
  return run(["/diseases"], () => backend(`/diseases/${encodeURIComponent(code)}`, { method: "PATCH", json }).then(() => undefined));
}
