// Shapes and constants shared by server pages and client components (no server imports).

export const PERIODS = [7, 30, 90, 365] as const;
export type Period = (typeof PERIODS)[number];
export const period = (v: unknown, fallback: Period = 30): Period =>
  PERIODS.includes(Number(v) as Period) ? (Number(v) as Period) : fallback;

export const CLASSES = ["SUSPECTED", "TEST_CONFIRMED", "UNVERIFIED", "TESTED_NEGATIVE"] as const;
export type Classification = (typeof CLASSES)[number];
type Cases<T = number> = Record<Classification, T>;
export interface Range {
  from: string;
  to: string;
  days: number;
}
export interface Notice {
  selfReported: string;
  association: string;
  privacy: string;
}
/** Area counts: null means withheld, never zero. */
export interface AreaHealth {
  suppressed: boolean;
  cases: Cases<number | null>;
  households: number | null;
}
type Species = "ANOPHELES" | "CULEX" | "AEDES" | "OTHER" | "UNIDENTIFIED";
interface Mosquitoes {
  captures: number | null;
  rate: number | null;
  reportedDays: number;
  possibleDays: number;
  coverage: number | null;
  species: Record<Species, number>;
}
interface Comparison extends Range {
  captures: number | null;
  rate: number | null;
  change: number | null;
}
export interface DiseaseCounts {
  code: string;
  name: string;
  category: string;
  support: "FULL" | "AWARENESS";
  cases: Cases<number | null>;
  households: number | null;
}

export interface Overview {
  period: Range;
  devices: { total: number; connected: number };
  households: { registered: number; sharing: number; withDevices: number };
  capturedAllTime: number;
  mosquitoes: Mosquitoes & { previous: Comparison; yearEarlier: Comparison };
  health: {
    cases: Cases;
    households: number;
    previous: { cases: Cases; households: number };
    yearEarlier: { cases: Cases; households: number };
    diseases: DiseaseCounts[];
  };
  series: { from: string; to: string; captures: number | null; rate: number | null; cases: Cases; households: number }[];
  completeness: {
    deviceDayCoverage: number | null;
    speciesIdentified: number | null;
    sharingHouseholds: number;
    respondingHouseholds: number;
    householdCoverage: number | null;
    onsetDateRecorded: number | null;
    positivesWithTestDetails: number | null;
  };
  changes: { area: string; change: number }[];
  recent: { id: string; title: string; location: string; createdAt: string }[];
  provenance: Notice & { containsDemo: boolean; generatedAt: string };
}

export interface Surveillance {
  period: Range;
  filters: { days: number; disease?: string; area?: string; classification?: Classification; status?: "OPEN" | "DUE" | "FINISHED" };
  totals: AreaHealth;
  previous: AreaHealth;
  diseases: DiseaseCounts[];
  areas: ({ name: string; district: string } & AreaHealth)[];
  trend: { from: string; to: string; cases: Cases<number | null> }[] | null;
  followUp: { open: number; due: number; finished: number } | null;
  areaNames: string[];
  diseaseOptions: { code: string; name: string }[];
  hasDemo: boolean;
  notice: Notice;
}

export interface HealthMap {
  period: Range;
  diseases: { code: string; name: string }[];
  areas: {
    name: string;
    lat: number;
    lng: number;
    captures: number | null;
    rate: number | null;
    previousRate: number | null;
    change: number | null;
    health: AreaHealth;
    distribution: { name: string; households: number | null }[];
  }[];
  hasDemo: boolean;
  notice: Notice;
}

export interface DeviceActivity {
  period: Range;
  hasDemo: boolean;
  current: Mosquitoes;
  previous: Mosquitoes & { change: number | null };
  yearEarlier: Mosquitoes & { change: number | null };
  devices: (Mosquitoes & { id: string; area: string; status: string; change: number | null })[];
}

export interface DeviceHistory {
  performance: { days: number; reportedDays: number; captures: number; disconnections: number; signalDbm: number | null };
  events: { id: string; kind: "POWER" | "MODE" | "CONNECTIVITY" | "SCHEDULE"; value: string; at: string }[];
  schedules: { id: string; action: "ON" | "OFF"; time: string; days: number[]; enabled: boolean }[];
  householdLinked: boolean;
  isDemo: boolean;
}

export interface HouseholdRecord {
  code: string;
  area: string | null;
  sizeBand: string;
  source: "SELF_REPORTED" | "DEMO";
  reports: number;
  confirmed: number;
  followUpDue: number;
  lastReportedOn: string | null;
  lastCheckInOn: string | null;
}
export interface Households {
  totals: { registered: number; sharing: number; responded30d: number };
  areas: { name: string; sharing: number | null; responded30d: number | null }[];
  restricted: boolean;
  hasDemo: boolean;
  records: HouseholdRecord[] | null;
  notice: Notice;
}
export interface HouseholdDetail {
  code: string;
  area: string | null;
  sizeBand: string;
  source: "SELF_REPORTED" | "DEMO";
  checkIns: { on: string; anyoneIll: boolean }[];
  reports: {
    disease: string;
    reportedOn: string;
    onsetDate: string | null;
    people: number;
    classification: Classification;
    visitedCare: boolean | null;
    testStatus: string;
    testType: string | null;
    testDate: string | null;
    progress: string;
    followUpDueAt: string | null;
    source: "SELF_REPORTED" | "DEMO";
    updates: { on: string; via: "APP" | "COMPANION" }[];
  }[];
}

export interface ReportSummary {
  id: string;
  date: string;
  type: string;
  cadence: "WEEKLY" | "MONTHLY" | "YEARLY" | null;
  periodStart: string;
  periodEnd: string;
  areas: number;
  status: "COMPLETED" | "PROCESSING" | "FAILED";
  downloadable: boolean;
}
export interface ReportDetail extends ReportSummary {
  notes: string[];
  containsDemo: boolean;
  tables: { title: string; columns: string[]; rows: (string | number | null)[][] }[];
}

export interface Disease {
  code: string;
  name: string;
  category: string;
  status: "DRAFT" | "ACTIVE" | "RETIRED";
  support: "FULL" | "AWARENESS";
  vectors: string[];
  vectorNote: string;
  content: { summary: string; symptoms: string[]; urgentSigns: string[]; prevention: string[]; care: string };
  testTypes: string[];
  reportBases: string[];
  checkInQuestion: string;
  followUpDays: number[];
  followUpSteps: string[];
  sourceTitle: string;
  sourceUrl: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  validated: boolean;
}

export interface Facility {
  id: string;
  name: string;
  kind: "HOSPITAL" | "HEALTH_CENTRE" | "HEALTH_POST" | "CLINIC";
  district: string;
  address: string;
  lat: number;
  lng: number;
  phone: string | null;
  services: string[];
  active: boolean;
  verificationSource: string | null;
  verifiedAt: string | null;
}

