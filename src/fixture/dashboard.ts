import type { DashboardAnalyticsState, DashboardFilterState, DashboardItemStock, DashboardOrderRecord, DashboardProfile, DashboardRentalOrder, DashboardResponses, DashboardReturn } from "../modules/dashboard/Dashboard.type";

/** Reference time used by dashboard tests: Sunday 15 Nov 2026, 10:00. */
export const MOCK_DASHBOARD_NOW = new Date(2026, 10, 15, 10, 0);

export const MOCK_DASHBOARD_RANGE = { startDate: "2026-11-01", endDate: "2026-11-30" };

/**
 * Build a dashboard order record.
 * @param {Partial<DashboardOrderRecord>} [overrides] - Fields to override
 * @returns {DashboardOrderRecord} - Order record
 */
export const buildDashboardRecord = (overrides: Partial<DashboardOrderRecord> = {}): DashboardOrderRecord => ({
  startDate: new Date(2026, 10, 12, 9),
  endDate: new Date(2026, 10, 18, 9),
  returnDate: null,
  status: 1,
  items: [{ itemId: "i1", name: "Drum Set", qty: 2 }],
  ...overrides,
});

/**
 * Build a parsed rental order.
 * @param {string} id - Order id
 * @param {number} status - Order status
 * @returns {DashboardRentalOrder} - Rental order
 */
export const buildDashboardRentalOrder = (id: string, status: number): DashboardRentalOrder => ({
  id,
  status,
  invoice: {
    quotation: {
      transaction: {
        start_at: "2026-11-12T09:00:00",
        end_at: "2026-11-18T09:00:00",
        rental_transaction_items: [{ item_id: "i1", item_name: "Drum Set", qty: 1 }],
        rental_transaction_project: [{ qty: 2, items: [{ item_id: "i2", item_name: "Speaker", qty: 2 }] }],
      },
    },
  },
});

export const MOCK_DASHBOARD_RETURN: DashboardReturn = { order_id: "o2", return_date: "2026-11-14T09:00:00" };

export const MOCK_DASHBOARD_ITEM: DashboardItemStock = { id: "i1", name: "Drum Set", stock: 4 };

export const MOCK_DASHBOARD_PROFILE: DashboardProfile = { name: "Ade Putri", role: "Administrator", initials: "AP" };

export const MOCK_DASHBOARD_FILTER: DashboardFilterState = {
  dateRange: MOCK_DASHBOARD_RANGE,
  revenuePeriod: "monthly",
  onDateRangeChange: (): void => undefined,
  onRevenuePeriodChange: (): void => undefined,
};

export const MOCK_DASHBOARD_ANALYTICS_STATE: DashboardAnalyticsState = {
  isLoading: false,
  errors: { overview: false, revenueTrend: false, rentalStatus: false, ordersPerMonth: false, topEquipment: false, upcomingReturns: false, utilization: false },
  analytics: {
    kpis: {
      revenue: { value: 45_800_000, changePercent: 12.5, sparkline: [1, 3, 2, 4] },
      orders: { value: 128, changePercent: -8.2, sparkline: [2, 2, 3] },
      activeRentals: { value: 24, changePercent: null, sparkline: [5] },
      overdueReturns: { value: 3, changePercent: null, sparkline: [] },
    },
    comparisonLabel: "dari bulan lalu",
    revenueSeries: [{ label: "Okt", value: 42_000_000 }, { label: "Nov", value: 47_000_000 }],
    totalOrders: 128,
    statusSlices: [
      { status: "completed", count: 45, percent: 35.2 },
      { status: "ongoing", count: 70, percent: 54.7 },
      { status: "cancelled", count: 13, percent: 10.1 },
    ],
    monthlyOrders: [{ label: "Okt", value: 120 }, { label: "Nov", value: 128 }],
    topEquipment: [{ name: "Drum Set", qty: 42 }, { name: "Microphone Wireless", qty: 20 }],
    utilization: [{ name: "Drum Set", percent: 85 }, { name: "Bass", percent: 50 }],
    upcomingReturns: [{ id: "o1", orderNo: "ORD-02641", customerName: "Koreng Band", eventName: "Resepsi", startDate: "10 Nov 2026", returnDate: "13 Nov 2026", status: "overdue" }],
  },
};

export const MOCK_DASHBOARD_RESPONSES: DashboardResponses = {
  overview: {
    status: true,
    data: {
      total_revenue: { value: 4_038_400, change_percent: null, trend: [0, 4_038_400, 0] },
      total_orders: { value: 2, change_percent: 50, trend: [0, 2, 0] },
      active_rentals: 1,
      overdue_returns: 1,
    },
  },
  revenueTrend: { status: true, data: { period: "monthly", points: [{ period_start: "2026-10-01 00:00:00", revenue: 0 }, { period_start: "2026-11-01 00:00:00", revenue: 4_038_400 }] } },
  rentalStatus: { status: true, data: { total: 2, slices: [{ key: "completed", count: 1, percentage: 50 }, { key: "ongoing", count: 1, percentage: 50 }] } },
  ordersPerMonth: { status: true, data: { months: [{ month: 10, orders: 0 }, { month: 11, orders: 2 }, { month: 12, orders: 0 }] } },
  topEquipment: { status: true, data: [{ name: "Monitor Speaker 15", total_rented: 2 }] },
  upcomingReturns: {
    status: true,
    data: [
      { order_id: "o1", order_no: "ORDER1", customer_name: "ADE PUTRI", event_name: "Resepsi", start_at: "2026-11-13 06:00:00", return_date: "2026-11-14 06:00:00", is_returned: false, is_overdue: true },
      { order_id: "o2", order_no: "ORDER2", customer_name: "Benedeta", event_name: "Gathering", start_at: "2026-11-13 06:00:00", return_date: "2026-11-20 06:00:00", is_returned: false, is_overdue: false },
      { order_id: "o3", order_no: "ORDER3", customer_name: "Koreng", event_name: "Konser", start_at: "2026-11-10 06:00:00", return_date: "2026-11-12 06:00:00", is_returned: true, is_overdue: false },
    ],
  },
};
