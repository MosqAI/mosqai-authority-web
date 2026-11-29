import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { FacilitiesList } from "@/components/intelligence/facilities";
import { NeedsBackend } from "@/components/intelligence/ui";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import { listFacilities } from "@/lib/intelligence";
import { can, getSessionUser } from "@/lib/session";

export async function generateMetadata() {
  const { locale } = await getI18n();
  return { title: intelText(locale).facilities.title };
}

export default async function FacilitiesPage() {
  const [{ locale }, facilities, user] = await Promise.all([getI18n(), listFacilities(), getSessionUser()]);
  const x = intelText(locale);
  return (
    <PageContainer>
      <PageHeader title={x.facilities.title} description={x.facilities.description} />
      {facilities ? <FacilitiesList facilities={facilities} canEdit={can.registerDevices(user.role)} /> : <NeedsBackend x={x} />}
    </PageContainer>
  );
}
