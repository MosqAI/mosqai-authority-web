import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { DiseaseCatalogue } from "@/components/intelligence/disease-catalogue";
import { NeedsBackend } from "@/components/intelligence/ui";
import { intelText } from "@/i18n/intelligence";
import { getI18n } from "@/i18n/server";
import { listDiseases } from "@/lib/intelligence";
import { can, getSessionUser } from "@/lib/session";

export async function generateMetadata() {
  const { locale } = await getI18n();
  return { title: intelText(locale).diseases.title };
}

export default async function DiseasesPage() {
  const [{ locale }, diseases, user] = await Promise.all([getI18n(), listDiseases(), getSessionUser()]);
  const x = intelText(locale);
  return (
    <PageContainer>
      <PageHeader title={x.diseases.title} description={x.diseases.description} />
      {diseases ? <DiseaseCatalogue diseases={diseases} canEdit={can.manageUsers(user.role)} /> : <NeedsBackend x={x} />}
    </PageContainer>
  );
}
