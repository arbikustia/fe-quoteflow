import type { z } from "zod";

import { DASHBOARD_ACTIVE_VOUCHER_STATUS, DASHBOARD_CHART_DAYS, DASHBOARD_DAILY_MAX_BUCKETS, DASHBOARD_DAY_MS, DASHBOARD_DEFAULT_ROLE, DASHBOARD_EQUIPMENT_KEYWORDS, DASHBOARD_MONTH_LABELS, DASHBOARD_ORDER_STATUS, DASHBOARD_RANK_LIMIT, DASHBOARD_STATUS_ORDER, DASHBOARD_WEEKLY_BUCKETS, DASHBOARD_YEARLY_BUCKETS } from "./Dashboard.config";
import type { DashboardAccess, DashboardAnalytics, DashboardAnalyticsInput, DashboardChartDatum, DashboardChartPoint, DashboardChartScale, DashboardChartSummary, DashboardDateRange, DashboardDonutSegment, DashboardEquipmentIconKey, DashboardEquipmentUsage, DashboardItemStock, DashboardItemStockListInput, DashboardKpis, DashboardMenuItem, DashboardOrderItem, DashboardOrderRecord, DashboardOverviewResponse, DashboardRangeBounds, DashboardRangeParams, DashboardRentalOrder, DashboardRentalOrderList, DashboardRentalOrderListInput, DashboardRentalStatusResponse, DashboardReturn, DashboardReturnListInput, DashboardReturnStatus, DashboardRevenueParams, DashboardRevenuePeriod, DashboardStatusSlice } from "./Dashboard.type";
import { DashboardItemStockListSchema, DashboardRentalOrderListSchema, DashboardReturnListSchema } from "./Dashboard.type";

import type { ApiVoucher } from "@/modules/master-data/master-voucher/MasterVoucher.type";
import type { ApiRentalOrder } from "@/modules/report/Report.type";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Check whether two dates fall on the same calendar day.
 * @param {Date} first - First date
 * @param {Date} second - Second date
 * @returns {boolean} - True when year, month and day match
 */
export const isSameDay = (first: Date, second: Date): boolean => first.getFullYear() === second.getFullYear()
  && first.getMonth() === second.getMonth()
  && first.getDate() === second.getDate();

/**
 * Count rental orders created per day for the last seven days.
 * @param {ApiRentalOrder[]} orders - Rental orders
 * @param {Date} today - Reference date (last bucket)
 * @returns {DashboardChartDatum[]} - One datum per day, oldest first
 */
export const buildOrderChartData = (orders: ApiRentalOrder[], today: Date): DashboardChartDatum[] => Array.from({ length: DASHBOARD_CHART_DAYS }, (_, index): DashboardChartDatum => {
  const date = new Date(today);

  date.setHours(0, 0, 0, 0);
  date.setDate(today.getDate() - (DASHBOARD_CHART_DAYS - 1 - index));

  return {
    label: date.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
    count: orders.filter((order) => isSameDay(new Date(order.created_at), date)).length,
  };
});

/**
 * Summarize chart data for bar scaling and the headline total.
 * @param {DashboardChartDatum[]} chartData - Chart data
 * @returns {DashboardChartSummary} - Highest daily count (min 1) and total orders
 */
export const summarizeChart = (chartData: DashboardChartDatum[]): DashboardChartSummary => ({
  maxCount: Math.max(...chartData.map((datum) => datum.count), 1),
  totalOrders: chartData.reduce((sum, datum) => sum + datum.count, 0),
});

/**
 * Count vouchers that are active.
 * @param {ApiVoucher[]} vouchers - Vouchers
 * @returns {number} - Active voucher count
 */
export const countActiveVouchers = (vouchers: ApiVoucher[]): number => vouchers.filter((voucher) => voucher.status === DASHBOARD_ACTIVE_VOUCHER_STATUS).length;

/**
 * Keep menu items the user may open.
 * @param {DashboardMenuItem[]} items - All menu items
 * @param {DashboardAccess} access - View permission per route
 * @returns {DashboardMenuItem[]} - Visible menu items
 */
export const filterMenuItems = (items: DashboardMenuItem[], access: DashboardAccess): DashboardMenuItem[] => items.filter((item) => access[item.route]);

/**
 * Parse an API date string.
 * @param {string} value - Raw date, empty when missing
 * @returns {Date | null} - Parsed date, null when missing or invalid
 */
export const _parseDate = (value: string): Date | null => {
  if (value === "") {
    return null;
  }

  const date = new Date(value.replace(" ", "T"));

  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Get the first millisecond of a day.
 * @param {Date} date - Date
 * @returns {Date} - Start of that day
 */
export const _startOfDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/**
 * Get the last millisecond of a day.
 * @param {Date} date - Date
 * @returns {Date} - End of that day
 */
export const _endOfDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

/**
 * Shift a date by whole days.
 * @param {Date} date - Date
 * @param {number} days - Days to add (negative to subtract)
 * @returns {Date} - Shifted date
 */
export const _addDays = (date: Date, days: number): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/**
 * Format a date as a `YYYY-MM-DD` key in local time.
 * @param {Date} date - Date
 * @returns {string} - Date key
 */
export const _toDateKey = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
};

/**
 * Build the calendar-month range that contains a date.
 * @param {Date} today - Reference date
 * @returns {DashboardDateRange} - First to last day of the month
 */
export const getMonthRange = (today: Date): DashboardDateRange => ({
  startDate: _toDateKey(new Date(today.getFullYear(), today.getMonth(), 1)),
  endDate: _toDateKey(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
});

/**
 * Parse a date range into inclusive day bounds.
 * @param {DashboardDateRange} range - Date range
 * @returns {DashboardRangeBounds} - Start of first day and end of last day
 */
export const _toRangeBounds = (range: DashboardDateRange): DashboardRangeBounds => {
  const [startYear, startMonth, startDay] = range.startDate.split("-").map(Number);
  const [endYear, endMonth, endDay] = range.endDate.split("-").map(Number);

  return {
    start: new Date(startYear, startMonth - 1, startDay),
    end: _endOfDay(new Date(endYear, endMonth - 1, endDay)),
  };
};

/**
 * Count the days in a range, both ends included.
 * @param {DashboardRangeBounds} bounds - Range bounds
 * @returns {number} - Day count (min 1)
 */
export const _getDayCount = (bounds: DashboardRangeBounds): number => Math.max(Math.round((_startOfDay(bounds.end).getTime() - _startOfDay(bounds.start).getTime()) / DASHBOARD_DAY_MS) + 1, 1);

/**
 * Describe the comparison period of the KPI change.
 * @param {DashboardRangeBounds} bounds - Current range
 * @returns {string} - "dari bulan lalu" for one full month, otherwise "dari periode sebelumnya"
 */
export const _getComparisonLabel = (bounds: DashboardRangeBounds): string => {
  const isFullMonth = bounds.start.getDate() === 1
    && bounds.start.getMonth() === bounds.end.getMonth()
    && bounds.start.getFullYear() === bounds.end.getFullYear()
    && _addDays(bounds.end, 1).getDate() === 1;

  return isFullMonth ? "dari bulan lalu" : "dari periode sebelumnya";
};

/**
 * Format a date as `10 Nov 2026`.
 * @param {Date | null} date - Date
 * @returns {string} - Display date, "-" when missing
 */
export const _formatDisplayDate = (date: Date | null): string => {
  if (!date) {
    return "-";
  }

  return `${date.getDate()} ${DASHBOARD_MONTH_LABELS[date.getMonth()]} ${date.getFullYear()}`;
};

/**
 * Collect the rented items of one order (loose items and project items).
 * @param {DashboardRentalOrder} order - Rental order
 * @returns {DashboardOrderItem[]} - Rented items with a name
 */
export const _getOrderItems = (order: DashboardRentalOrder): DashboardOrderItem[] => {
  const { transaction } = order.invoice.quotation;
  const looseItems = transaction.rental_transaction_items.map((item): DashboardOrderItem => ({ itemId: item.item_id, name: item.item_name, qty: item.qty }));
  const projectItems = transaction.rental_transaction_project.flatMap((project) => project.items.map((item): DashboardOrderItem => ({
    itemId: item.item_id,
    name: item.item_name,
    qty: item.qty * Math.max(project.qty, 1),
  })));

  return [...looseItems, ...projectItems].filter((item) => item.name !== "" && item.qty > 0);
};

/**
 * Parse the rental order response; schema defaults are the single fallback.
 * @param {DashboardRentalOrderListInput} [rawData] - Raw response, undefined while the query is loading
 * @returns {DashboardRentalOrderList} - Status flag and rental orders
 */
export const parseOrderList = (rawData?: DashboardRentalOrderListInput): DashboardRentalOrderList => DashboardRentalOrderListSchema.parse(rawData ?? {});

/**
 * Parse the item return response; schema defaults are the single fallback.
 * @param {DashboardReturnListInput} [rawData] - Raw response, undefined while the query is loading
 * @returns {DashboardReturn[]} - Item returns
 */
export const parseReturnList = (rawData?: DashboardReturnListInput): DashboardReturn[] => DashboardReturnListSchema.parse(rawData ?? {}).data;

/**
 * Parse the master item response into stock records; schema defaults are the single fallback.
 * @param {DashboardItemStockListInput} [rawData] - Raw response, undefined while the query is loading
 * @returns {DashboardItemStock[]} - Items with their stock
 */
export const parseItemStocks = (rawData?: DashboardItemStockListInput): DashboardItemStock[] => DashboardItemStockListSchema.parse(rawData ?? {}).data;

/**
 * Map parsed rental orders to records, joining each with its earliest return.
 * @param {DashboardRentalOrder[]} orders - Rental orders
 * @param {DashboardReturn[]} returns - Item returns
 * @returns {DashboardOrderRecord[]} - Dashboard order records
 */
export const normalizeOrders = (orders: DashboardRentalOrder[], returns: DashboardReturn[]): DashboardOrderRecord[] => {
  const returnByOrder = new Map<string, Date>();

  returns.forEach((itemReturn) => {
    const returnDate = _parseDate(itemReturn.return_date);
    const known = returnByOrder.get(itemReturn.order_id);

    if (returnDate && (!known || returnDate < known)) {
      returnByOrder.set(itemReturn.order_id, returnDate);
    }
  });

  return orders.map((order): DashboardOrderRecord => {
    const { transaction } = order.invoice.quotation;

    return {
      startDate: _parseDate(transaction.start_at),
      endDate: _parseDate(transaction.end_at),
      returnDate: returnByOrder.get(order.id) ?? null,
      status: order.status,
      items: _getOrderItems(order),
    };
  });
};

/**
 * Check whether an order was cancelled.
 * @param {DashboardOrderRecord} record - Order record
 * @returns {boolean} - True when cancelled
 */
export const _isCancelled = (record: DashboardOrderRecord): boolean => record.status === DASHBOARD_ORDER_STATUS.CANCELLED;

/**
 * Count the days a rental overlaps a range.
 * @param {DashboardOrderRecord} record - Order record
 * @param {DashboardRangeBounds} bounds - Range bounds
 * @returns {number} - Overlapping days
 */
export const _getOverlapDays = (record: DashboardOrderRecord, bounds: DashboardRangeBounds): number => {
  const rentalEnd = record.returnDate ?? record.endDate;

  if (!record.startDate || !rentalEnd) {
    return 0;
  }

  const start = Math.max(_startOfDay(record.startDate).getTime(), _startOfDay(bounds.start).getTime());
  const end = Math.min(_startOfDay(rentalEnd).getTime(), _startOfDay(bounds.end).getTime());

  return end < start ? 0 : Math.round((end - start) / DASHBOARD_DAY_MS) + 1;
};

/**
 * Compute how much of each item's stock was rented during the range (no dashboard endpoint covers this).
 * @param {DashboardOrderRecord[]} records - Order records
 * @param {DashboardItemStock[]} items - Item stocks
 * @param {DashboardDateRange} range - Selected range
 * @returns {DashboardEquipmentUsage[]} - Most utilized equipment
 */
export const buildUtilization = (records: DashboardOrderRecord[], items: DashboardItemStock[], range: DashboardDateRange): DashboardEquipmentUsage[] => {
  const bounds = _toRangeBounds(range);
  const dayCount = _getDayCount(bounds);
  const rentals = records.filter((record) => !_isCancelled(record));

  return items
    .filter((item) => item.stock > 0)
    .map((item) => {
      const unitDays = rentals.reduce((sum, record) => {
        const qty = record.items
          .filter((line) => (line.itemId ? line.itemId === item.id : line.name === item.name))
          .reduce((total, line) => total + line.qty, 0);

        return sum + qty * _getOverlapDays(record, bounds);
      }, 0);

      return { name: item.name, percent: Math.min(Math.round((unitDays / (item.stock * dayCount)) * 100), 100) };
    })
    .filter((usage) => usage.percent > 0)
    .sort((first, second) => second.percent - first.percent)
    .slice(0, DASHBOARD_RANK_LIMIT);
};

/**
 * Parse a dashboard endpoint response; an unreadable one becomes the schema defaults (`status: false`).
 * @param {TSchema} schema - Response schema
 * @param {z.input<TSchema>} [rawData] - Raw response, undefined while the query is loading
 * @returns {z.infer<TSchema>} - Parsed response
 */
export const parseResponse = <TSchema extends z.ZodType>(schema: TSchema, rawData?: z.input<TSchema>): z.infer<TSchema> => {
  const result = schema.safeParse(rawData ?? {});

  return result.success ? result.data : schema.parse({});
};

/**
 * Convert the selected range to dashboard query params.
 * @param {DashboardDateRange} range - Selected range
 * @returns {DashboardRangeParams} - `dateFrom` / `dateTo`
 */
export const toRangeParams = (range: DashboardDateRange): DashboardRangeParams => ({ dateFrom: range.startDate, dateTo: range.endDate });

/**
 * Widen the range so each revenue tab shows its usual history, anchored at the range end.
 * @param {DashboardDateRange} range - Selected range
 * @param {DashboardRevenuePeriod} period - Chart granularity
 * @returns {DashboardRevenueParams} - Revenue trend query params
 */
export const getRevenueParams = (range: DashboardDateRange, period: DashboardRevenuePeriod): DashboardRevenueParams => {
  const bounds = _toRangeBounds(range);
  const anchor = _startOfDay(bounds.end);

  switch (period) {
    case "daily": {
      const earliest = _addDays(anchor, -(DASHBOARD_DAILY_MAX_BUCKETS - 1));

      return { period, dateFrom: _toDateKey(bounds.start > earliest ? bounds.start : earliest), dateTo: range.endDate };
    }
    case "weekly": {
      // The API buckets weeks from Monday; start on one so the first bucket is a full week.
      const monday = _addDays(anchor, -((anchor.getDay() + 6) % 7));

      return { period, dateFrom: _toDateKey(_addDays(monday, -7 * (DASHBOARD_WEEKLY_BUCKETS - 1))), dateTo: range.endDate };
    }
    case "monthly":
      return { period, dateFrom: _toDateKey(new Date(anchor.getFullYear(), 0, 1)), dateTo: range.endDate };
    case "yearly":
      return { period, dateFrom: _toDateKey(new Date(anchor.getFullYear() - (DASHBOARD_YEARLY_BUCKETS - 1), 0, 1)), dateTo: range.endDate };
    default: {
      const exhaustive: never = period;

      return exhaustive;
    }
  }
};

/**
 * Label a revenue point by its period start.
 * @param {Date | null} start - Period start
 * @param {DashboardRevenuePeriod} period - Chart granularity
 * @returns {string} - "1 Nov", "Nov" or "2026"; "-" when missing
 */
export const _getRevenueLabel = (start: Date | null, period: DashboardRevenuePeriod): string => {
  if (!start) {
    return "-";
  }

  switch (period) {
    case "daily":
    case "weekly":
      return `${start.getDate()} ${DASHBOARD_MONTH_LABELS[start.getMonth()]}`;
    case "monthly":
      return DASHBOARD_MONTH_LABELS[start.getMonth()];
    case "yearly":
      return String(start.getFullYear());
    default: {
      const exhaustive: never = period;

      return exhaustive;
    }
  }
};

/**
 * Map the overview response to the four KPIs.
 * @param {DashboardOverviewResponse} overview - Overview response
 * @returns {DashboardKpis} - KPI values, changes and sparklines
 */
export const _mapKpis = (overview: DashboardOverviewResponse): DashboardKpis => {
  const { total_revenue: revenue, total_orders: orders, active_rentals: activeRentals, overdue_returns: overdueReturns } = overview.data;

  return {
    revenue: { value: revenue.value, changePercent: revenue.change_percent, sparkline: revenue.trend },
    orders: { value: orders.value, changePercent: orders.change_percent, sparkline: orders.trend },
    activeRentals: { value: activeRentals, changePercent: null, sparkline: [] },
    overdueReturns: { value: overdueReturns, changePercent: null, sparkline: [] },
  };
};

/**
 * Map the rental status response to the donut slices, in display order.
 * @param {DashboardRentalStatusResponse} rentalStatus - Rental status response
 * @returns {DashboardStatusSlice[]} - One slice per known status
 */
export const _mapStatusSlices = (rentalStatus: DashboardRentalStatusResponse): DashboardStatusSlice[] => DASHBOARD_STATUS_ORDER.map((status) => {
  const slice = rentalStatus.data.slices.find((item) => item.key === status);

  return { status, count: slice?.count ?? 0, percent: slice?.percentage ?? 0 };
});

/**
 * Derive the return state of an upcoming return.
 * @param {boolean} isReturned - Already returned
 * @param {boolean} isOverdue - Past its return date
 * @returns {DashboardReturnStatus} - Return state
 */
export const _getReturnStatus = (isReturned: boolean, isOverdue: boolean): DashboardReturnStatus => {
  if (isReturned) {
    return "returned";
  }

  return isOverdue ? "overdue" : "ongoing";
};

/**
 * Map every dashboard endpoint response to the desktop analytics.
 * @param {DashboardAnalyticsInput} input - Parsed responses, utilization and range
 * @returns {DashboardAnalytics} - Dashboard analytics
 */
export const buildDashboardAnalytics = (input: DashboardAnalyticsInput): DashboardAnalytics => {
  const { responses, utilization, range } = input;
  const { period, points } = responses.revenueTrend.data;
  const endMonth = _toRangeBounds(range).end.getMonth() + 1;

  return {
    kpis: _mapKpis(responses.overview),
    comparisonLabel: _getComparisonLabel(_toRangeBounds(range)),
    revenueSeries: points.map((point) => ({ label: _getRevenueLabel(_parseDate(point.period_start), period), value: point.revenue })),
    totalOrders: responses.rentalStatus.data.total,
    statusSlices: _mapStatusSlices(responses.rentalStatus),
    monthlyOrders: responses.ordersPerMonth.data.months
      .filter((item) => item.month >= 1 && item.month <= endMonth)
      .map((item) => ({ label: DASHBOARD_MONTH_LABELS[item.month - 1], value: item.orders })),
    topEquipment: responses.topEquipment.data.map((item) => ({ name: item.name, qty: item.total_rented })),
    utilization,
    upcomingReturns: responses.upcomingReturns.data.map((item) => ({
      id: item.order_id,
      orderNo: item.order_no,
      customerName: item.customer_name,
      eventName: item.event_name,
      startDate: _formatDisplayDate(_parseDate(item.start_at)),
      returnDate: _formatDisplayDate(_parseDate(item.return_date)),
      status: _getReturnStatus(item.is_returned, item.is_overdue),
    })),
  };
};

/**
 * Round a chart maximum up to a readable scale.
 * @param {number} maxValue - Highest value of the series
 * @param {number} tickCount - Number of y-axis ticks (including 0)
 * @returns {DashboardChartScale} - Rounded maximum and tick step
 */
export const getNiceScale = (maxValue: number, tickCount: number): DashboardChartScale => {
  const intervals = Math.max(tickCount - 1, 1);

  if (maxValue <= 0) {
    return { max: intervals, step: 1 };
  }

  const rawStep = maxValue / intervals;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const residual = rawStep / magnitude;
  const niceResidual = [1, 2, 2.5, 5, 10].find((candidate) => residual <= candidate) ?? 10;
  const step = Math.max(niceResidual * magnitude, 1);

  return { max: step * intervals, step };
};

/**
 * Place series values in a 0-100 plot box.
 * @param {number[]} values - Series values
 * @param {number} max - Scale maximum
 * @param {number} [padding=0] - Horizontal padding in percent
 * @returns {DashboardChartPoint[]} - Points, y measured from the top
 */
export const getChartPoints = (values: number[], max: number, padding: number = 0): DashboardChartPoint[] => values.map((value, index) => ({
  x: values.length > 1 ? padding + (index / (values.length - 1)) * (100 - padding * 2) : 50,
  y: max > 0 ? 100 - (Math.min(value, max) / max) * 100 : 100,
}));

/**
 * Serialize points for an SVG polyline.
 * @param {DashboardChartPoint[]} points - Chart points
 * @returns {string} - `x,y x,y` list
 */
export const toPolylinePoints = (points: DashboardChartPoint[]): string => points.map((point) => `${point.x},${point.y}`).join(" ");

/**
 * Build the closed area path under a line.
 * @param {DashboardChartPoint[]} points - Chart points
 * @returns {string} - SVG path, empty without points
 */
export const toAreaPath = (points: DashboardChartPoint[]): string => {
  if (points.length === 0) {
    return "";
  }

  const line = points.map((point) => `L${point.x},${point.y}`).join(" ");

  return `M${points[0].x},100 ${line} L${points[points.length - 1].x},100 Z`;
};

/**
 * Format a number with Indonesian separators.
 * @param {number} value - Value
 * @returns {string} - Formatted value
 */
export const formatNumber = (value: number): string => value.toLocaleString("id-ID", { maximumFractionDigits: 1 });

/**
 * Format an amount as full Rupiah.
 * @param {number} value - Amount
 * @returns {string} - e.g. "Rp 45.800.000"
 */
export const formatRupiah = (value: number): string => `Rp ${Math.round(value).toLocaleString("id-ID")}`;

/**
 * Format an amount as short Rupiah for chart axes.
 * @param {number} value - Amount
 * @returns {string} - e.g. "Rp 60 jt"
 */
export const formatCompactRupiah = (value: number): string => {
  if (value >= 1_000_000_000) {
    return `Rp ${formatNumber(value / 1_000_000_000)} M`;
  }

  if (value >= 1_000_000) {
    return `Rp ${formatNumber(value / 1_000_000)} jt`;
  }

  if (value >= 1_000) {
    return `Rp ${formatNumber(value / 1_000)} rb`;
  }

  return `Rp ${formatNumber(value)}`;
};

/**
 * Format a signed percentage change.
 * @param {number} value - Change in percent
 * @returns {string} - e.g. "+12,5%"
 */
export const formatChange = (value: number): string => `${value > 0 ? "+" : ""}${formatNumber(value)}%`;

/**
 * Build avatar initials from a user name.
 * @param {string} name - User name
 * @returns {string} - Up to two uppercase letters, "U" when empty
 */
export const getInitials = (name: string): string => {
  const letters = name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");

  return letters || "U";
};

/**
 * Pick a readable role label from token roles.
 * @param {string[]} roles - Role names or ids
 * @returns {string} - First role name, or the default label
 */
export const getRoleLabel = (roles: string[]): string => roles.find((role) => role !== "" && !UUID_PATTERN.test(role)) ?? DASHBOARD_DEFAULT_ROLE;

/**
 * Choose the icon key of an equipment name by keyword.
 * @param {string} name - Equipment name
 * @returns {DashboardEquipmentIconKey} - Matching icon key, "default" when none matches
 */
export const getEquipmentIconKey = (name: string): DashboardEquipmentIconKey => {
  const lowerName = name.toLowerCase();

  return DASHBOARD_EQUIPMENT_KEYWORDS.find(([, keywords]) => keywords.some((keyword) => lowerName.includes(keyword)))?.[0] ?? "default";
};

/**
 * Turn status slices into donut arcs separated by a small gap.
 * @param {DashboardStatusSlice[]} slices - Status slices
 * @param {number} gap - Gap between arcs, in percent of the circle
 * @returns {DashboardDonutSegment[]} - Arcs of non-empty slices
 */
export const getDonutSegments = (slices: DashboardStatusSlice[], gap: number): DashboardDonutSegment[] => {
  const visibleSlices = slices.filter((slice) => slice.count > 0);
  const total = visibleSlices.reduce((sum, slice) => sum + slice.count, 0);
  const arcGap = visibleSlices.length > 1 ? gap : 0;
  let offset = 0;

  return visibleSlices.map((slice) => {
    const length = (slice.count / total) * 100;
    const arc = Math.max(length - arcGap, 0);
    const segment = { status: slice.status, dashArray: `${arc} ${100 - arc}`, dashOffset: -offset };

    offset += length;

    return segment;
  });
};

/**
 * Average a series into fewer points so a sparkline shows the trend, not daily noise.
 * @param {number[]} values - Series values
 * @param {number} bucketCount - Points to keep
 * @returns {number[]} - Averaged series (unchanged when already short enough)
 */
export const compressSeries = (values: number[], bucketCount: number): number[] => {
  if (values.length <= bucketCount) {
    return values;
  }

  return Array.from({ length: bucketCount }, (_, index) => {
    const chunk = values.slice(Math.floor((index * values.length) / bucketCount), Math.floor(((index + 1) * values.length) / bucketCount));

    return chunk.reduce((sum, value) => sum + value, 0) / chunk.length;
  });
};
