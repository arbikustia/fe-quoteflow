import { DASHBOARD_ACTIVE_VOUCHER_STATUS, DASHBOARD_CHART_DAYS, DASHBOARD_DAILY_MAX_BUCKETS, DASHBOARD_DAY_MS, DASHBOARD_DEFAULT_ROLE, DASHBOARD_EQUIPMENT_KEYWORDS, DASHBOARD_MONTH_LABELS, DASHBOARD_ORDER_STATUS, DASHBOARD_RANK_LIMIT, DASHBOARD_STATUS_ORDER, DASHBOARD_UPCOMING_RETURN_DAYS, DASHBOARD_UPCOMING_RETURN_LIMIT, DASHBOARD_WEEKLY_BUCKETS, DASHBOARD_YEARLY_BUCKETS } from "./Dashboard.config";
import type { DashboardAccess, DashboardAnalytics, DashboardAnalyticsInput, DashboardBucket, DashboardChartDatum, DashboardChartPoint, DashboardChartScale, DashboardChartSummary, DashboardDateRange, DashboardDonutSegment, DashboardEquipmentIconKey, DashboardEquipmentRank, DashboardEquipmentUsage, DashboardItemStock, DashboardItemStockListInput, DashboardKpis, DashboardMenuItem, DashboardOrderItem, DashboardOrderRecord, DashboardRangeBounds, DashboardRentalOrder, DashboardRentalOrderList, DashboardRentalOrderListInput, DashboardRentalStatus, DashboardReturn, DashboardReturnListInput, DashboardRevenuePeriod, DashboardSeriesPoint, DashboardStatusSlice, DashboardUpcomingReturn } from "./Dashboard.type";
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

  const date = new Date(value);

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
 * Build the range of equal length right before the given one.
 * @param {DashboardRangeBounds} bounds - Current range
 * @returns {DashboardRangeBounds} - Previous range
 */
export const _getPreviousBounds = (bounds: DashboardRangeBounds): DashboardRangeBounds => {
  const lastDay = _addDays(bounds.start, -1);

  return { start: _addDays(lastDay, -(_getDayCount(bounds) - 1)), end: _endOfDay(lastDay) };
};

/**
 * Check whether a date falls inside a range.
 * @param {Date | null} date - Date
 * @param {DashboardRangeBounds} bounds - Range bounds
 * @returns {boolean} - True when inside
 */
export const _isWithin = (date: Date | null, bounds: DashboardRangeBounds): boolean => date !== null && date >= bounds.start && date <= bounds.end;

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
      id: order.id,
      orderNo: order.order_no,
      customerName: transaction.customer_name || transaction.customer.name,
      orderDate: _parseDate(order.order_date) ?? _parseDate(order.created_at),
      startDate: _parseDate(transaction.start_at),
      endDate: _parseDate(transaction.end_at),
      returnDate: returnByOrder.get(order.id) ?? null,
      status: order.status,
      revenue: order.invoice.grand_total ?? transaction.grand_total,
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
 * Derive the rental lifecycle status of an order.
 * @param {DashboardOrderRecord} record - Order record
 * @param {Date} now - Reference time
 * @returns {DashboardRentalStatus} - Lifecycle status
 */
export const _getRentalStatus = (record: DashboardOrderRecord, now: Date): DashboardRentalStatus => {
  if (_isCancelled(record)) {
    return "cancelled";
  }

  if (record.status === DASHBOARD_ORDER_STATUS.DONE || (record.returnDate !== null && record.returnDate <= now)) {
    return "completed";
  }

  if (record.startDate && record.startDate > now) {
    return "confirmed";
  }

  return "ongoing";
};

/**
 * Check whether an order is being rented on a day.
 * @param {DashboardOrderRecord} record - Order record
 * @param {Date} day - Day
 * @returns {boolean} - True when the rental covers the day and was not returned before it
 */
export const _isActiveOn = (record: DashboardOrderRecord, day: Date): boolean => {
  if (_isCancelled(record) || !record.startDate || !record.endDate) {
    return false;
  }

  const dayStart = _startOfDay(day);
  const returnedBefore = record.returnDate !== null && record.returnDate < dayStart;

  return record.startDate <= _endOfDay(day) && record.endDate >= dayStart && !returnedBefore;
};

/**
 * Check whether an order is past its return date and still not returned on a day.
 * @param {DashboardOrderRecord} record - Order record
 * @param {Date} day - Reference time
 * @returns {boolean} - True when overdue
 */
export const _isOverdueOn = (record: DashboardOrderRecord, day: Date): boolean => {
  if (_isCancelled(record) || record.status === DASHBOARD_ORDER_STATUS.DONE || !record.endDate) {
    return false;
  }

  const isReturned = record.returnDate !== null && record.returnDate <= day;

  return record.endDate < day && !isReturned;
};

/**
 * List the days of a range, keeping at most the last `maxDays`.
 * @param {DashboardRangeBounds} bounds - Range bounds
 * @param {number} maxDays - Maximum days to keep
 * @returns {Date[]} - Day starts, oldest first
 */
export const _getRangeDays = (bounds: DashboardRangeBounds, maxDays: number): Date[] => {
  const count = Math.min(_getDayCount(bounds), maxDays);
  const lastDay = _startOfDay(bounds.end);

  return Array.from({ length: count }, (_, index) => _addDays(lastDay, index - (count - 1)));
};

/**
 * Compute the percentage change between two values.
 * @param {number} current - Current value
 * @param {number} previous - Previous value
 * @returns {number | null} - Change in percent, null when there is nothing to compare to
 */
export const _getChangePercent = (current: number, previous: number): number | null => {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Math.round(((current - previous) / previous) * 1000) / 10;
};

/**
 * Sum order revenue (cancelled excluded).
 * @param {DashboardOrderRecord[]} records - Order records
 * @returns {number} - Revenue
 */
export const _sumRevenue = (records: DashboardOrderRecord[]): number => records.filter((record) => !_isCancelled(record)).reduce((sum, record) => sum + record.revenue, 0);

/**
 * Build the four headline KPIs.
 * @param {DashboardOrderRecord[]} records - Order records
 * @param {DashboardRangeBounds} bounds - Selected range
 * @param {Date} now - Reference time
 * @returns {DashboardKpis} - KPI values, changes and sparklines
 */
export const _buildKpis = (records: DashboardOrderRecord[], bounds: DashboardRangeBounds, now: Date): DashboardKpis => {
  const previousBounds = _getPreviousBounds(bounds);
  const current = records.filter((record) => _isWithin(record.orderDate, bounds));
  const previous = records.filter((record) => _isWithin(record.orderDate, previousBounds));
  const elapsedEnd = now < bounds.end && now >= bounds.start ? _endOfDay(now) : bounds.end;
  const days = _getRangeDays({ start: bounds.start, end: elapsedEnd }, DASHBOARD_DAILY_MAX_BUCKETS);
  /**
   *
   * @param day
   */
  /**
   * Keep the in-range orders placed on a day.
   * @param {Date} day - Day
   * @returns {DashboardOrderRecord[]} - Orders of that day
   */
  const ordersOn = (day: Date): DashboardOrderRecord[] => current.filter((record) => record.orderDate !== null && isSameDay(record.orderDate, day));

  return {
    revenue: {
      value: _sumRevenue(current),
      changePercent: _getChangePercent(_sumRevenue(current), _sumRevenue(previous)),
      sparkline: days.map((day) => _sumRevenue(ordersOn(day))),
    },
    orders: {
      value: current.length,
      changePercent: _getChangePercent(current.length, previous.length),
      sparkline: days.map((day) => ordersOn(day).length),
    },
    activeRentals: {
      value: records.filter((record) => _getRentalStatus(record, now) === "ongoing").length,
      changePercent: null,
      sparkline: days.map((day) => records.filter((record) => _isActiveOn(record, day)).length),
    },
    overdueReturns: {
      value: records.filter((record) => _isOverdueOn(record, now)).length,
      changePercent: null,
      sparkline: days.map((day) => records.filter((record) => _isOverdueOn(record, _endOfDay(day))).length),
    },
  };
};

/**
 * Build one bucket per month from January to the anchor month.
 * @param {Date} anchor - Last day of the chart
 * @returns {DashboardBucket[]} - Monthly buckets
 */
export const _getMonthBuckets = (anchor: Date): DashboardBucket[] => Array.from({ length: anchor.getMonth() + 1 }, (_, month) => ({
  label: DASHBOARD_MONTH_LABELS[month],
  start: new Date(anchor.getFullYear(), month, 1),
  end: _endOfDay(new Date(anchor.getFullYear(), month + 1, 0)),
}));

/**
 * Build the time buckets of the revenue chart.
 * @param {DashboardRevenuePeriod} period - Chart granularity
 * @param {DashboardRangeBounds} bounds - Selected range (its end anchors the chart)
 * @returns {DashboardBucket[]} - Buckets, oldest first
 */
export const _getRevenueBuckets = (period: DashboardRevenuePeriod, bounds: DashboardRangeBounds): DashboardBucket[] => {
  const anchor = _startOfDay(bounds.end);

  switch (period) {
    case "daily":
      return _getRangeDays(bounds, DASHBOARD_DAILY_MAX_BUCKETS).map((day) => ({
        label: `${day.getDate()} ${DASHBOARD_MONTH_LABELS[day.getMonth()]}`,
        start: day,
        end: _endOfDay(day),
      }));
    case "weekly":
      return Array.from({ length: DASHBOARD_WEEKLY_BUCKETS }, (_, index) => {
        const weekEnd = _addDays(anchor, -7 * (DASHBOARD_WEEKLY_BUCKETS - 1 - index));
        const weekStart = _addDays(weekEnd, -6);

        return { label: `${weekStart.getDate()} ${DASHBOARD_MONTH_LABELS[weekStart.getMonth()]}`, start: weekStart, end: _endOfDay(weekEnd) };
      });
    case "monthly":
      return _getMonthBuckets(anchor);
    case "yearly":
      return Array.from({ length: DASHBOARD_YEARLY_BUCKETS }, (_, index) => {
        const year = anchor.getFullYear() - (DASHBOARD_YEARLY_BUCKETS - 1 - index);

        return { label: String(year), start: new Date(year, 0, 1), end: _endOfDay(new Date(year, 11, 31)) };
      });
    default: {
      const exhaustive: never = period;

      return exhaustive;
    }
  }
};

/**
 * Build the revenue series for the selected granularity.
 * @param {DashboardOrderRecord[]} records - Order records
 * @param {DashboardRevenuePeriod} period - Chart granularity
 * @param {DashboardRangeBounds} bounds - Selected range
 * @returns {DashboardSeriesPoint[]} - Revenue per bucket
 */
export const _buildRevenueSeries = (records: DashboardOrderRecord[], period: DashboardRevenuePeriod, bounds: DashboardRangeBounds): DashboardSeriesPoint[] => _getRevenueBuckets(period, bounds).map((bucket) => ({
  label: bucket.label,
  value: _sumRevenue(records.filter((record) => _isWithin(record.orderDate, bucket))),
}));

/**
 * Count orders per month from January to the range end month.
 * @param {DashboardOrderRecord[]} records - Order records
 * @param {DashboardRangeBounds} bounds - Selected range
 * @returns {DashboardSeriesPoint[]} - Orders per month
 */
export const _buildMonthlyOrders = (records: DashboardOrderRecord[], bounds: DashboardRangeBounds): DashboardSeriesPoint[] => _getMonthBuckets(_startOfDay(bounds.end)).map((bucket) => ({
  label: bucket.label,
  value: records.filter((record) => _isWithin(record.orderDate, bucket)).length,
}));

/**
 * Distribute orders over the rental lifecycle statuses.
 * @param {DashboardOrderRecord[]} records - Orders in the selected range
 * @param {Date} now - Reference time
 * @returns {DashboardStatusSlice[]} - One slice per status
 */
export const _buildStatusSlices = (records: DashboardOrderRecord[], now: Date): DashboardStatusSlice[] => DASHBOARD_STATUS_ORDER.map((status) => {
  const count = records.filter((record) => _getRentalStatus(record, now) === status).length;

  return { status, count, percent: records.length > 0 ? Math.round((count / records.length) * 1000) / 10 : 0 };
});

/**
 * Rank equipment by rented quantity.
 * @param {DashboardOrderRecord[]} records - Orders in the selected range
 * @returns {DashboardEquipmentRank[]} - Most rented equipment
 */
export const _buildTopEquipment = (records: DashboardOrderRecord[]): DashboardEquipmentRank[] => {
  const totals = new Map<string, number>();

  records.filter((record) => !_isCancelled(record)).forEach((record) => {
    record.items.forEach((item) => totals.set(item.name, (totals.get(item.name) ?? 0) + item.qty));
  });

  return [...totals.entries()]
    .map(([name, qty]) => ({ name, qty }))
    .sort((first, second) => second.qty - first.qty)
    .slice(0, DASHBOARD_RANK_LIMIT);
};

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
 * Compute how much of each item's stock was rented during the range.
 * @param {DashboardOrderRecord[]} records - Order records
 * @param {DashboardItemStock[]} items - Item stocks
 * @param {DashboardRangeBounds} bounds - Selected range
 * @returns {DashboardEquipmentUsage[]} - Most utilized equipment
 */
export const _buildUtilization = (records: DashboardOrderRecord[], items: DashboardItemStock[], bounds: DashboardRangeBounds): DashboardEquipmentUsage[] => {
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
 * List rentals due back within the next days.
 * @param {DashboardOrderRecord[]} records - Order records
 * @param {Date} now - Reference time
 * @returns {DashboardUpcomingReturn[]} - Upcoming returns, soonest first
 */
export const _buildUpcomingReturns = (records: DashboardOrderRecord[], now: Date): DashboardUpcomingReturn[] => {
  const limit = _endOfDay(_addDays(now, DASHBOARD_UPCOMING_RETURN_DAYS));

  return records
    .filter((record) => record.endDate !== null && record.endDate >= now && record.endDate <= limit)
    .map((record) => ({ record, status: _getRentalStatus(record, now) }))
    .filter(({ status }) => status === "ongoing" || status === "confirmed")
    .sort((first, second) => (first.record.endDate?.getTime() ?? 0) - (second.record.endDate?.getTime() ?? 0))
    .slice(0, DASHBOARD_UPCOMING_RETURN_LIMIT)
    .map(({ record, status }) => ({
      id: record.id,
      orderNo: record.orderNo,
      customerName: record.customerName,
      equipment: [...new Set(record.items.map((item) => item.name))].join(", ") || "-",
      startDate: _formatDisplayDate(record.startDate),
      endDate: _formatDisplayDate(record.endDate),
      status,
    }));
};

/**
 * Build every desktop dashboard figure from normalized data.
 * @param {DashboardAnalyticsInput} input - Orders, item stocks, range, revenue granularity and reference time
 * @returns {DashboardAnalytics} - Dashboard analytics
 */
export const buildDashboardAnalytics = (input: DashboardAnalyticsInput): DashboardAnalytics => {
  const { records, items, range, period, now } = input;
  const bounds = _toRangeBounds(range);
  const inRange = records.filter((record) => _isWithin(record.orderDate, bounds));

  return {
    kpis: _buildKpis(records, bounds, now),
    comparisonLabel: _getComparisonLabel(bounds),
    revenueSeries: _buildRevenueSeries(records, period, bounds),
    totalOrders: inRange.length,
    statusSlices: _buildStatusSlices(inRange, now),
    monthlyOrders: _buildMonthlyOrders(records, bounds),
    topEquipment: _buildTopEquipment(inRange),
    utilization: _buildUtilization(records, items, bounds),
    upcomingReturns: _buildUpcomingReturns(records, now),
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
