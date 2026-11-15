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

/** Revenue chart granularity selected in the Revenue Overview tabs. */
export type DashboardRevenuePeriod = "daily" | "weekly" | "monthly" | "yearly";

/** Rental lifecycle bucket derived from order status, rental dates and returns. */
export type DashboardRentalStatus = "completed" | "ongoing" | "confirmed" | "cancelled";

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

/** Rental order normalized once for every dashboard calculation. */
export type DashboardOrderRecord = {
  id: string;
  orderNo: string;
  customerName: string;
  orderDate: Date | null;
  startDate: Date | null;
  endDate: Date | null;
  returnDate: Date | null;
  status: number;
  revenue: number;
  items: DashboardOrderItem[];
};

/** Inclusive date bounds parsed from a {@link DashboardDateRange}. */
export type DashboardRangeBounds = {
  start: Date;
  end: Date;
};

/** One labelled time bucket of a chart. */
export type DashboardBucket = {
  label: string;
  start: Date;
  end: Date;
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

const DashboardProjectSchema = z.object({
  qty: z.preprocess((value) => value ?? undefined, z.number().default(1)),
  items: z.preprocess((value) => value ?? undefined, z.array(DashboardItemLineSchema).default([])),
});

const DashboardCustomerSchema = z.object({
  name: z.preprocess((value) => value ?? undefined, z.string().default("-")),
});

const DashboardTransactionSchema = z.object({
  customer_name: TextSchema,
  customer: z.preprocess((value) => value ?? {}, DashboardCustomerSchema),
  start_at: TextSchema,
  end_at: TextSchema,
  grand_total: AmountSchema,
  rental_transaction_items: z.preprocess((value) => value ?? undefined, z.array(DashboardItemLineSchema).default([])),
  rental_transaction_project: z.preprocess((value) => value ?? undefined, z.array(DashboardProjectSchema).default([])),
});

const DashboardQuotationSchema = z.object({
  transaction: z.preprocess((value) => value ?? {}, DashboardTransactionSchema),
});

const DashboardInvoiceSchema = z.object({
  grand_total: z.number().nullish(),
  quotation: z.preprocess((value) => value ?? {}, DashboardQuotationSchema),
});

/** Rental order fields the dashboard reads from `GET /api/rental-order/paged`. */
export const DashboardRentalOrderSchema = z.object({
  id: TextSchema,
  order_no: TextSchema,
  order_date: TextSchema,
  created_at: TextSchema,
  status: AmountSchema,
  invoice: z.preprocess((value) => value ?? {}, DashboardInvoiceSchema),
});

export type DashboardRentalOrder = z.infer<typeof DashboardRentalOrderSchema>;

/** Rental order list; an unreadable response becomes a failed, empty list. */
export const DashboardRentalOrderListSchema = z.object({
  status: z.preprocess((value) => value ?? undefined, z.boolean().default(false)),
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
  equipment: string;
  startDate: string;
  endDate: string;
  status: DashboardRentalStatus;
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

export type DashboardAnalyticsState = {
  isLoading: boolean;
  isError: boolean;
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

/** Inputs of the desktop analytics computation. */
export type DashboardAnalyticsInput = {
  records: DashboardOrderRecord[];
  items: DashboardItemStock[];
  range: DashboardDateRange;
  period: DashboardRevenuePeriod;
  now: Date;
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
