import type { ReactElement, ReactNode } from "react";
import type { Dayjs } from "dayjs";
import { z } from "zod";

export type DashboardMenuRoute = "/order/create" | "/document" | "/item-checklist" | "/item-return" | "/master-main" | "/mail" | "/report" | "/activity-log";

export type DashboardRoute = DashboardMenuRoute | "/master-voucher" | "/profile";

export type DashboardMenuItem = {
  route: DashboardMenuRoute;
  label: string;
  icon: string;
  backgroundClassName: string;
};

export type DashboardQueryParams = {
  pageNumber: number;
  pageSize: number;
  searchTerm: string;
};

export type DashboardAccess = Record<DashboardMenuRoute, boolean>;

export type DashboardChartDatum = {
  label: string;
  count: number;
};

export type DashboardChartSummary = {
  maxCount: number;
  totalOrders: number;
};

export type DashboardNavigation = {
  navigateTo: (route: DashboardRoute) => void;
};

export type DashboardOrderState = {
  isLoading: boolean;
  isError: boolean;
  chartData: DashboardChartDatum[];
};

const DashboardRevenuePeriodSchema = z.enum(["daily", "weekly", "monthly", "yearly"]);

/** Revenue chart granularity selected in the Revenue Overview tabs. */
export type DashboardRevenuePeriod = z.infer<typeof DashboardRevenuePeriodSchema>;

/** Rental status slice keys returned by `GET /api/dashboard/rental-status`. */
export type DashboardRentalStatus = "completed" | "ongoing" | "cancelled";

/** Return state of an upcoming return row. */
export type DashboardReturnStatus = "returned" | "overdue" | "ongoing";

/** Tone used for KPI icons and sparklines. */
export type DashboardTone = "success" | "primary" | "accent" | "danger";

/** Inclusive date range in `YYYY-MM-DD`. */
export type DashboardDateRange = {
  startDate: string;
  endDate: string;
};

export type DashboardRevenuePeriodOption = {
  value: DashboardRevenuePeriod;
  label: string;
};

export type DashboardStatusConfig = {
  label: string;
  dotClassName: string;
  strokeClassName: string;
};

export type DashboardBadgeConfig = {
  label: string;
  badgeClassName: string;
};

export type DashboardToneConfig = {
  iconClassName: string;
  surfaceClassName: string;
  strokeClassName: string;
};

/** Rented equipment line inside one order. */
export type DashboardOrderItem = {
  itemId: string;
  name: string;
  qty: number;
};

/** Rental order normalized for the utilization calculation. */
export type DashboardOrderRecord = {
  startDate: Date | null;
  endDate: Date | null;
  returnDate: Date | null;
  status: number;
  items: DashboardOrderItem[];
};

/** Inclusive date bounds parsed from a {@link DashboardDateRange}. */
export type DashboardRangeBounds = {
  start: Date;
  end: Date;
};

/** Query params shared by the `/api/dashboard/*` endpoints, dates in `YYYY-MM-DD`. */
export type DashboardRangeParams = {
  dateFrom: string;
  dateTo: string;
};

export type DashboardRevenueParams = DashboardRangeParams & {
  period: DashboardRevenuePeriod;
};

export type DashboardLimitParams = DashboardRangeParams & {
  limit: number;
};

export type DashboardYearParams = {
  year: number;
};

/** Chart point in percent of the plot box (0-100). */
export type DashboardChartPoint = {
  x: number;
  y: number;
};

/** Y-axis scale with a rounded maximum and tick step. */
export type DashboardChartScale = {
  max: number;
  step: number;
};

/**
 * Field schemas for external data. `null` is treated as missing so `.default()` is the single
 * fallback (Section 9.1); consumers never fall back again.
 */
const TextSchema = z.preprocess((value) => value ?? undefined, z.string().default(""));

const AmountSchema = z.preprocess((value) => value ?? undefined, z.number().default(0));

const DashboardItemLineSchema = z.object({
  item_id: TextSchema,
  item_name: TextSchema,
  qty: AmountSchema,
});

const LabelSchema = z.preprocess((value) => (value === null || value === "" ? undefined : value), z.string().default("-"));

const StatusSchema = z.preprocess((value) => value ?? undefined, z.boolean().default(false));

const DashboardProjectSchema = z.object({
  qty: z.preprocess((value) => value ?? undefined, z.number().default(1)),
  items: z.preprocess((value) => value ?? undefined, z.array(DashboardItemLineSchema).default([])),
});

const DashboardTransactionSchema = z.object({
  start_at: TextSchema,
  end_at: TextSchema,
  rental_transaction_items: z.preprocess((value) => value ?? undefined, z.array(DashboardItemLineSchema).default([])),
  rental_transaction_project: z.preprocess((value) => value ?? undefined, z.array(DashboardProjectSchema).default([])),
});

const DashboardQuotationSchema = z.object({
  transaction: z.preprocess((value) => value ?? {}, DashboardTransactionSchema),
});

const DashboardInvoiceSchema = z.object({
  quotation: z.preprocess((value) => value ?? {}, DashboardQuotationSchema),
});

/** Rental order fields the utilization card reads from `GET /api/rental-order/paged`. */
export const DashboardRentalOrderSchema = z.object({
  id: TextSchema,
  status: AmountSchema,
  invoice: z.preprocess((value) => value ?? {}, DashboardInvoiceSchema),
});

export type DashboardRentalOrder = z.infer<typeof DashboardRentalOrderSchema>;

/** Rental order list; an unreadable response becomes a failed, empty list. */
export const DashboardRentalOrderListSchema = z.object({
  status: StatusSchema,
  data: z.preprocess((value) => value ?? undefined, z.array(DashboardRentalOrderSchema).default([])),
}).catch({ status: false, data: [] });

export type DashboardRentalOrderList = z.infer<typeof DashboardRentalOrderListSchema>;

export type DashboardRentalOrderListInput = z.input<typeof DashboardRentalOrderListSchema>;

/** Item return fields the dashboard reads from `GET /api/rental-return/paged`. */
export const DashboardReturnSchema = z.object({
  order_id: TextSchema,
  return_date: TextSchema,
});

export type DashboardReturn = z.infer<typeof DashboardReturnSchema>;

export const DashboardReturnListSchema = z.object({
  data: z.preprocess((value) => value ?? undefined, z.array(DashboardReturnSchema).default([])),
}).catch({ data: [] });

export type DashboardReturnListInput = z.input<typeof DashboardReturnListSchema>;

/** Item stock used to compute utilization, read from `GET /api/item/get-all-item`. */
export const DashboardItemStockSchema = z.object({
  id: TextSchema,
  name: TextSchema,
  stock: AmountSchema,
});

export type DashboardItemStock = z.infer<typeof DashboardItemStockSchema>;

export const DashboardItemStockListSchema = z.object({
  data: z.preprocess((value) => value ?? undefined, z.array(DashboardItemStockSchema).default([])),
}).catch({ data: [] });

export type DashboardItemStockListInput = z.input<typeof DashboardItemStockListSchema>;

const DashboardKpiResponseSchema = z.object({
  value: AmountSchema,
  change_percent: z.preprocess((value) => value ?? null, z.number().nullable()),
  trend: z.preprocess((value) => value ?? undefined, z.array(z.number()).default([])),
});

/** `GET /api/dashboard/overview`: headline KPIs with daily trends. */
export const DashboardOverviewResponseSchema = z.object({
  status: StatusSchema,
  data: z.preprocess((value) => value ?? {}, z.object({
    total_revenue: z.preprocess((value) => value ?? {}, DashboardKpiResponseSchema),
    total_orders: z.preprocess((value) => value ?? {}, DashboardKpiResponseSchema),
    active_rentals: AmountSchema,
    overdue_returns: AmountSchema,
  })),
});

export type DashboardOverviewResponse = z.infer<typeof DashboardOverviewResponseSchema>;

export type DashboardOverviewResponseInput = z.input<typeof DashboardOverviewResponseSchema>;

/** `GET /api/dashboard/revenue-trend`: revenue per period bucket. */
export const DashboardRevenueTrendResponseSchema = z.object({
  status: StatusSchema,
  data: z.preprocess((value) => value ?? {}, z.object({
    period: z.preprocess((value) => value ?? undefined, DashboardRevenuePeriodSchema.default("monthly")),
    points: z.preprocess((value) => value ?? undefined, z.array(z.object({ period_start: TextSchema, revenue: AmountSchema })).default([])),
  })),
});

export type DashboardRevenueTrendResponse = z.infer<typeof DashboardRevenueTrendResponseSchema>;

export type DashboardRevenueTrendResponseInput = z.input<typeof DashboardRevenueTrendResponseSchema>;

/** `GET /api/dashboard/rental-status`: order count per status key. */
export const DashboardRentalStatusResponseSchema = z.object({
  status: StatusSchema,
  data: z.preprocess((value) => value ?? {}, z.object({
    total: AmountSchema,
    slices: z.preprocess((value) => value ?? undefined, z.array(z.object({ key: TextSchema, count: AmountSchema, percentage: AmountSchema })).default([])),
  })),
});

export type DashboardRentalStatusResponse = z.infer<typeof DashboardRentalStatusResponseSchema>;

export type DashboardRentalStatusResponseInput = z.input<typeof DashboardRentalStatusResponseSchema>;

/** `GET /api/dashboard/orders-per-month`: twelve months of one year. */
export const DashboardOrdersPerMonthResponseSchema = z.object({
  status: StatusSchema,
  data: z.preprocess((value) => value ?? {}, z.object({
    months: z.preprocess((value) => value ?? undefined, z.array(z.object({ month: AmountSchema, orders: AmountSchema })).default([])),
  })),
});

export type DashboardOrdersPerMonthResponse = z.infer<typeof DashboardOrdersPerMonthResponseSchema>;

export type DashboardOrdersPerMonthResponseInput = z.input<typeof DashboardOrdersPerMonthResponseSchema>;

/** `GET /api/dashboard/top-equipment`: most rented items. */
export const DashboardTopEquipmentResponseSchema = z.object({
  status: StatusSchema,
  data: z.preprocess((value) => value ?? undefined, z.array(z.object({ name: TextSchema, total_rented: AmountSchema })).default([])),
});

export type DashboardTopEquipmentResponse = z.infer<typeof DashboardTopEquipmentResponseSchema>;

export type DashboardTopEquipmentResponseInput = z.input<typeof DashboardTopEquipmentResponseSchema>;

const BooleanSchema = z.preprocess((value) => value ?? undefined, z.boolean().default(false));

/** `GET /api/dashboard/upcoming-returns`: returns due in the range. */
export const DashboardUpcomingReturnsResponseSchema = z.object({
  status: StatusSchema,
  data: z.preprocess((value) => value ?? undefined, z.array(z.object({
    order_id: TextSchema,
    order_no: TextSchema,
    customer_name: LabelSchema,
    event_name: LabelSchema,
    start_at: TextSchema,
    return_date: TextSchema,
    is_returned: BooleanSchema,
    is_overdue: BooleanSchema,
  })).default([])),
});

export type DashboardUpcomingReturnsResponse = z.infer<typeof DashboardUpcomingReturnsResponseSchema>;

export type DashboardUpcomingReturnsResponseInput = z.input<typeof DashboardUpcomingReturnsResponseSchema>;

/** Parsed responses of every desktop dashboard endpoint. */
export type DashboardResponses = {
  overview: DashboardOverviewResponse;
  revenueTrend: DashboardRevenueTrendResponse;
  rentalStatus: DashboardRentalStatusResponse;
  ordersPerMonth: DashboardOrdersPerMonthResponse;
  topEquipment: DashboardTopEquipmentResponse;
  upcomingReturns: DashboardUpcomingReturnsResponse;
};

export type DashboardSeriesPoint = {
  label: string;
  value: number;
};

export type DashboardKpi = {
  value: number;
  changePercent: number | null;
  sparkline: number[];
};

export type DashboardKpis = {
  revenue: DashboardKpi;
  orders: DashboardKpi;
  activeRentals: DashboardKpi;
  overdueReturns: DashboardKpi;
};

export type DashboardStatusSlice = {
  status: DashboardRentalStatus;
  count: number;
  percent: number;
};

export type DashboardEquipmentRank = {
  name: string;
  qty: number;
};

export type DashboardEquipmentUsage = {
  name: string;
  percent: number;
};

export type DashboardUpcomingReturn = {
  id: string;
  orderNo: string;
  customerName: string;
  eventName: string;
  startDate: string;
  returnDate: string;
  status: DashboardReturnStatus;
};

export type DashboardAnalytics = {
  kpis: DashboardKpis;
  comparisonLabel: string;
  revenueSeries: DashboardSeriesPoint[];
  totalOrders: number;
  statusSlices: DashboardStatusSlice[];
  monthlyOrders: DashboardSeriesPoint[];
  topEquipment: DashboardEquipmentRank[];
  utilization: DashboardEquipmentUsage[];
  upcomingReturns: DashboardUpcomingReturn[];
};

/** Failure flag of every dashboard endpoint. */
export type DashboardEndpointErrors = Record<keyof DashboardResponses, boolean>;

/** Failure flag of every dashboard card source. */
export type DashboardErrors = DashboardEndpointErrors & { utilization: boolean };

/** Data sources shown in a card body; the overview feeds the KPI cards. */
export type DashboardCardSource = Exclude<keyof DashboardErrors, "overview">;

export type DashboardEndpointState = {
  isLoading: boolean;
  errors: DashboardEndpointErrors;
  responses: DashboardResponses;
};

export type DashboardUtilizationState = {
  isLoading: boolean;
  isError: boolean;
  utilization: DashboardEquipmentUsage[];
};

export type DashboardAnalyticsState = {
  isLoading: boolean;
  errors: DashboardErrors;
  analytics: DashboardAnalytics;
};

export type DashboardFilterState = {
  dateRange: DashboardDateRange;
  revenuePeriod: DashboardRevenuePeriod;
  onDateRangeChange: (range: DashboardDateRange) => void;
  onRevenuePeriodChange: (period: DashboardRevenuePeriod) => void;
};

export type DashboardProfile = {
  name: string;
  role: string;
  initials: string;
};

export type DashboardProps = {
  isLoading: boolean;
  voucherCount: number | null;
  menuItems: DashboardMenuItem[];
  orderState: DashboardOrderState;
  analyticsState: DashboardAnalyticsState;
  filter: DashboardFilterState;
  profile: DashboardProfile;
  onNavigate: (route: DashboardRoute) => void;
};

/** Keyword that picks the icon of an equipment row. */
export type DashboardEquipmentIconKey = "drum" | "bass" | "guitar" | "keyboard" | "speaker" | "microphone" | "default";

/** Inputs of the desktop analytics mapping. */
export type DashboardAnalyticsInput = {
  responses: DashboardResponses;
  utilization: DashboardEquipmentUsage[];
  range: DashboardDateRange;
};

/** Content of one KPI card. */
export type DashboardKpiCardConfig = {
  title: string;
  icon: ReactElement;
  tone: DashboardTone;
  value: string;
  footer: ReactNode;
  kpi: DashboardKpi;
  valueClassName: string;
};

/** One arc of the status donut, as SVG dash values on a 100-unit circle. */
export type DashboardDonutSegment = {
  status: DashboardRentalStatus;
  dashArray: string;
  dashOffset: number;
};

/** Value emitted by the header date range picker. */
export type DashboardPickerValue = [Dayjs | null, Dayjs | null] | null;
