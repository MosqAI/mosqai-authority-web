import { AnalyticsView } from "@/components/analytics/analytics-view";
import { getI18n } from "@/i18n/server";
import { PageContainer } from "@/components/ui/page-header";
import { getAreaDays, getAreas, getHourlyShare } from "@/lib/api";
import { DeviceActivityTable } from "@/components/intelligence/device-activity";
import { getDeviceActivity, period } from "@/lib/intelligence";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.analytics.title };
}

export default async function AnalyticsPage({ searchParams }: PageProps<"/analytics">) {
  const days = period((await searchParams).days);
  const [areas, series, hourly, devices] = await Promise.all([getAreas(), getAreaDays(), getHourlyShare(), getDeviceActivity(days)]);

  return (
    <PageContainer>
      <AnalyticsView areas={areas} series={series} hourly={hourly} />
      {devices && <DeviceActivityTable data={devices} days={days} />}
    </PageContainer>
  );
}
