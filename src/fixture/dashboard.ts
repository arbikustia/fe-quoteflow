import type { DashboardAnalyticsState, DashboardFilterState, DashboardItemStock, DashboardOrderRecord, DashboardProfile, DashboardRentalOrder, DashboardReturn } from "../modules/dashboard/Dashboard.type";

/** Reference time used by dashboard tests: Sunday 15 Nov 2026, 10:00. */
export const MOCK_DASHBOARD_NOW = new Date(2026, 10, 15, 10, 0);

export const MOCK_DASHBOARD_RANGE = { startDate: "2026-11-01", endDate: "2026-11-30" };

/**
 * Build a dashboard order record.
 * @param {Partial<DashboardOrderRecord>} [overrides] - Fields to override
 * @returns {DashboardOrderRecord} - Order record
 */
export const buildDashboardRecord = (overrides: Partial<DashboardOrderRecord> = {}): DashboardOrderRecord => ({
  id: "o1",
  orderNo: "ORD-1",
  customerName: "Koreng Band",
  orderDate: new Date(2026, 10, 10, 9),
  startDate: new Date(2026, 10, 12, 9),
  endDate: new Date(2026, 10, 18, 9),
  returnDate: null,
  status: 1,
  revenue: 1_000_000,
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
  order_no: `ORD-${id}`,
  order_date: "2026-11-10T09:00:00",
  created_at: "2026-11-10T09:00:00",
  status,
  invoice: {
    grand_total: 500_000,
    quotation: {
      transaction: {
        customer_name: "Blue Note",
        customer: { name: "Blue Note Band" },
        start_at: "2026-11-12T09:00:00",
        end_at: "2026-11-18T09:00:00",
        grand_total: 400_000,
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
  isError: false,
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
      { status: "ongoing", count: 45, percent: 35.2 },
      { status: "confirmed", count: 25, percent: 19.5 },
      { status: "cancelled", count: 13, percent: 10.1 },
    ],
    monthlyOrders: [{ label: "Okt", value: 120 }, { label: "Nov", value: 128 }],
    topEquipment: [{ name: "Drum Set", qty: 42 }, { name: "Microphone Wireless", qty: 20 }],
    utilization: [{ name: "Drum Set", percent: 85 }, { name: "Bass", percent: 50 }],
    upcomingReturns: [{ id: "o1", orderNo: "ORD-02641", customerName: "Koreng Band", equipment: "Drum Set, Speaker", startDate: "10 Nov 2026", endDate: "13 Nov 2026", status: "ongoing" }],
  },
};
