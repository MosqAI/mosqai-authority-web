import { AlertsList } from "@/components/alerts/alerts-list";
import { PageContainer } from "@/components/ui/page-header";
import { getI18n } from "@/i18n/server";
import { getAlerts } from "@/lib/api";
import { backendEnabled } from "@/lib/backend";
import { can, getSessionUser } from "@/lib/session";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.alerts.title };
}

export default async function AlertsPage() {
  const [alerts, user] = await Promise.all([getAlerts(), getSessionUser()]);

  return (
    <PageContainer>
      <AlertsList alerts={alerts} canAct={can.registerDevices(user.role)} live={backendEnabled} />
    </PageContainer>
  );
}
