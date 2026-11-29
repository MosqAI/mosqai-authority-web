import { SurveillanceMap } from "@/components/map/surveillance-map";
import { getI18n } from "@/i18n/server";
import { getAreas, getDevices } from "@/lib/api";
import { env } from "@/lib/env";
import { getHealthMap, period } from "@/lib/intelligence";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.map.title };
}

export default async function MapPage({ searchParams }: PageProps<"/map">) {
  const { device, area, days: rawDays, disease } = await searchParams;
  const days = period(rawDays, 7);
  const [devices, areas, health] = await Promise.all([
    getDevices(),
    getAreas(),
    getHealthMap(days, typeof disease === "string" && disease ? disease : undefined),
  ]);

  return (
    <SurveillanceMap
      devices={devices}
      areas={areas}
      styleUrl={env.NEXT_PUBLIC_MAP_STYLE_URL}
      focusDeviceId={typeof device === "string" ? device : undefined}
      focusArea={typeof area === "string" ? area : undefined}
      health={health}
      days={days}
      disease={typeof disease === "string" ? disease : ""}
    />
  );
}
