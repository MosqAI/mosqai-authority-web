import { ReportsView } from "@/components/reports/reports-view";
import { PageContainer } from "@/components/ui/page-header";
import { NeedsBackend } from "@/components/intelligence/ui";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import { listReports } from "@/lib/intelligence";
import { can, getSessionUser } from "@/lib/session";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.reports.title };
}

export default async function ReportsPage() {
  const [{ locale }, reports, user] = await Promise.all([getI18n(), listReports(), getSessionUser()]);
  return (
    <PageContainer>
      {reports ? <ReportsView reports={reports} canGenerate={can.registerDevices(user.role)} /> : <NeedsBackend x={intelText(locale)} />}
    </PageContainer>
  );
}
