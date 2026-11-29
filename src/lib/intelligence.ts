// Public-health intelligence from mosqai-backend (/v1/intelligence, /reports,
// /diseases, /facilities). There is no sample data for any of it: without a
// backend these return null and the pages say so, rather than inventing numbers.
import { backend, backendEnabled } from "./backend";

export * from "./intelligence-types";
import type { DeviceActivity, DeviceHistory, Disease, Facility, HealthMap, HouseholdDetail, Households, Overview, Period, ReportDetail, ReportSummary, Surveillance } from "./intelligence-types";

const qs = (params: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
  return q.toString();
};
const live = <T>(path: string) => (backendEnabled ? backend<T>(path) : Promise.resolve(null));

export const getOverview = (days: Period) => live<Overview>(`/intelligence/overview?days=${days}`);
export const getSurveillance = (filters: Surveillance["filters"]) => live<Surveillance>(`/intelligence/surveillance?${qs(filters)}`);
export const getHealthMap = (days: Period, disease?: string) => live<HealthMap>(`/intelligence/map?${qs({ days, disease })}`);
export const getDeviceActivity = (days: Period) => live<DeviceActivity>(`/intelligence/devices?days=${days}`);
export const getDeviceHistory = (id: string) => live<DeviceHistory>(`/devices/${encodeURIComponent(id)}/activity`);
export const getHouseholds = () => live<Households>("/intelligence/households");
export const getHousehold = (code: string) => live<HouseholdDetail>(`/intelligence/households/${encodeURIComponent(code)}`);
export const listReports = () => live<ReportSummary[]>("/reports");
export const getReport = (id: string) => live<ReportDetail>(`/reports/${encodeURIComponent(id)}`);
export const listDiseases = () => live<Disease[]>("/diseases");
export const listFacilities = () => live<Facility[]>("/facilities");
