import BannerApp from "@/assets/banner-app.png";
import ActivityLogMenuIcon from "@/assets/icon-activity-log-menu.png";
import DocumentMenuIcon from "@/assets/icon-document-menu.png";
import EmailMenuIcon from "@/assets/icon-email-menu.webp";
import ItemChecklistMenuIcon from "@/assets/icon-item-checklist-menu.png";
import MasterDataMenuIcon from "@/assets/icon-masterdata-menu.png";
import OrderMenuIcon from "@/assets/icon-order-menu.png";
import ReportMenuIcon from "@/assets/icon-report-menu.png";
import ReturnMenuIcon from "@/assets/icon-return-menu.png";

import type { DashboardBadgeConfig, DashboardCardSource, DashboardEquipmentIconKey, DashboardMenuItem, DashboardQueryParams, DashboardRentalStatus, DashboardReturnStatus, DashboardRevenuePeriodOption, DashboardStatusConfig, DashboardTone, DashboardToneConfig } from "./Dashboard.type";

export const DASHBOARD_BANNER: string = BannerApp;

/** Name of the data in each card, used by its loading and error state. */
export const DASHBOARD_CARD_LABELS: Record<DashboardCardSource, string> = {
  revenueTrend: "pendapatan",
  rentalStatus: "status rental",
  ordersPerMonth: "order bulanan",
  topEquipment: "alat terlaris",
  utilization: "utilisasi alat",
  upcomingReturns: "pengembalian",
};

export const DASHBOARD_MENU_ITEMS: DashboardMenuItem[] = [
  { route: "/order/create", label: "Create Order", icon: OrderMenuIcon, backgroundClassName: "bg-action-primary-subtle" },
  { route: "/document", label: "Document", icon: DocumentMenuIcon, backgroundClassName: "bg-background-subtle" },
  { route: "/item-checklist", label: "Item Checklist", icon: ItemChecklistMenuIcon, backgroundClassName: "bg-background-subtle" },
  { route: "/item-return", label: "Item Return", icon: ReturnMenuIcon, backgroundClassName: "bg-action-primary-subtle" },
  { route: "/master-main", label: "Master Data", icon: MasterDataMenuIcon, backgroundClassName: "bg-background-subtle" },
  { route: "/mail", label: "Mail", icon: EmailMenuIcon, backgroundClassName: "bg-action-primary-subtle" },
  { route: "/report", label: "Report", icon: ReportMenuIcon, backgroundClassName: "bg-action-primary-subtle" },
  { route: "/activity-log", label: "Activity Log", icon: ActivityLogMenuIcon, backgroundClassName: "bg-action-primary-subtle" },
];

/** Only `total_count` is read, so one row per page is enough. */
export const DASHBOARD_COUNT_QUERY: DashboardQueryParams = { pageNumber: 1, pageSize: 1, searchTerm: "" };

export const DASHBOARD_ORDER_QUERY: DashboardQueryParams = { pageNumber: 1, pageSize: 1000, searchTerm: "" };

export const DASHBOARD_CHART_DAYS = 7;

export const DASHBOARD_ACTIVE_VOUCHER_STATUS = 1;

/** Rental order `status` values (see Report.config). */
export const DASHBOARD_ORDER_STATUS = { CANCELLED: 0, ACTIVE: 1, DONE: 2 } as const;

export const DASHBOARD_RETURN_QUERY: DashboardQueryParams = { pageNumber: 1, pageSize: 1000, searchTerm: "" };

export const DASHBOARD_UPCOMING_RETURN_LIMIT = 5;

export const DASHBOARD_RANK_LIMIT = 5;

export const DASHBOARD_WEEKLY_BUCKETS = 12;

export const DASHBOARD_YEARLY_BUCKETS = 5;

export const DASHBOARD_DAILY_MAX_BUCKETS = 31;

export const DASHBOARD_CHART_TICKS = 6;

export const DASHBOARD_DAY_MS = 86_400_000;

export const DASHBOARD_MONTH_LABELS: string[] = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];

export const DASHBOARD_RANGE_FORMAT = "MMM D, YYYY";

export const DASHBOARD_DATE_FORMAT = "YYYY-MM-DD";

export const DASHBOARD_DEFAULT_ROLE = "User";

export const DASHBOARD_DEFAULT_USER_NAME = "User";

export const DASHBOARD_REVENUE_PERIODS: DashboardRevenuePeriodOption[] = [
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
  { value: "yearly", label: "Tahunan" },
];

export const DASHBOARD_STATUS_ORDER: DashboardRentalStatus[] = ["completed", "ongoing", "cancelled"];

export const DASHBOARD_STATUS_CONFIG: Record<DashboardRentalStatus, DashboardStatusConfig> = {
  completed: { label: "Completed", dotClassName: "bg-success", strokeClassName: "stroke-success" },
  ongoing: { label: "Ongoing", dotClassName: "bg-action-primary", strokeClassName: "stroke-action-primary" },
  cancelled: { label: "Cancelled", dotClassName: "bg-danger", strokeClassName: "stroke-danger" },
};

export const DASHBOARD_RETURN_STATUS_CONFIG: Record<DashboardReturnStatus, DashboardBadgeConfig> = {
  returned: { label: "Returned", badgeClassName: "bg-success-subtle text-success-strong" },
  ongoing: { label: "Ongoing", badgeClassName: "bg-action-primary-subtle text-action-primary" },
  overdue: { label: "Overdue", badgeClassName: "bg-danger-subtle text-danger-strong" },
};

export const DASHBOARD_TONE_CONFIG: Record<DashboardTone, DashboardToneConfig> = {
  success: { iconClassName: "text-success", surfaceClassName: "bg-success-subtle", strokeClassName: "stroke-success" },
  primary: { iconClassName: "text-action-primary", surfaceClassName: "bg-action-primary-subtle", strokeClassName: "stroke-action-primary" },
  accent: { iconClassName: "text-accent-600", surfaceClassName: "bg-accent-50 dark:bg-accent-950/40", strokeClassName: "stroke-accent-500" },
  danger: { iconClassName: "text-danger", surfaceClassName: "bg-danger-subtle", strokeClassName: "stroke-danger" },
};

/** Keywords matched (in order) against an equipment name to choose its icon. */
export const DASHBOARD_EQUIPMENT_KEYWORDS: [DashboardEquipmentIconKey, string[]][] = [
  ["drum", ["drum", "cajon", "perkusi", "snare", "cymbal"]],
  ["bass", ["bass"]],
  ["guitar", ["guitar", "gitar", "ukulele"]],
  ["keyboard", ["keyboard", "piano", "synth", "organ"]],
  ["speaker", ["speaker", "monitor", "sound", "subwoofer", "amp"]],
  ["microphone", ["mic", "microphone", "mikrofon"]],
];
