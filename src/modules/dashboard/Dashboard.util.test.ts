import type { ApiVoucher } from "@/modules/master-data/master-voucher/MasterVoucher.type";
import type { ApiRentalOrder } from "@/modules/report/Report.type";

import { DASHBOARD_MENU_ITEMS } from "./Dashboard.config";
import type { DashboardAccess } from "./Dashboard.type";
import { DashboardOrdersPerMonthResponseSchema, DashboardOverviewResponseSchema, DashboardRentalStatusResponseSchema, DashboardRevenueTrendResponseSchema, DashboardTopEquipmentResponseSchema, DashboardUpcomingReturnsResponseSchema } from "./Dashboard.type";
import * as util from "./Dashboard.util";
import { buildOrderChartData, countActiveVouchers, filterMenuItems, isSameDay, summarizeChart } from "./Dashboard.util";

import { buildDashboardRecord, buildDashboardRentalOrder, MOCK_DASHBOARD_NOW, MOCK_DASHBOARD_RANGE, MOCK_DASHBOARD_RESPONSES, MOCK_DASHBOARD_RETURN } from "@/fixture/dashboard";

const TODAY = new Date(2026, 10, 13, 15, 30);

/**
 * Build a rental order created at the given date.
 * @param {Date} createdAt - Creation date
 * @returns {ApiRentalOrder} - Partial order cast for chart tests
 */
const buildOrder = (createdAt: Date): ApiRentalOrder => ({ created_at: createdAt.toISOString() }) as ApiRentalOrder;

describe("Dashboard.util", (): void => {
  it("should match dates on the same calendar day only", (): void => {
    expect(isSameDay(new Date(2026, 10, 13, 1), new Date(2026, 10, 13, 23))).toBe(true);
    expect(isSameDay(new Date(2026, 10, 13), new Date(2026, 10, 14))).toBe(false);
  });

  it("should build seven buckets, oldest first, counting orders per day", (): void => {
    const orders = [buildOrder(new Date(2026, 10, 13, 9)), buildOrder(new Date(2026, 10, 13, 18)), buildOrder(new Date(2026, 10, 7, 9)), buildOrder(new Date(2026, 9, 1))];
    const result = buildOrderChartData(orders, TODAY);

    expect(result).toHaveLength(7);
    expect(result[6].count).toBe(2);
    expect(result[0].count).toBe(1);
    expect(result.reduce((sum, datum) => sum + datum.count, 0)).toBe(3);
  });

  it("should ignore orders with an invalid created_at", (): void => {
    const result = buildOrderChartData([{ created_at: "nope" } as ApiRentalOrder], TODAY);

    expect(result.every((datum) => datum.count === 0)).toBe(true);
  });

  it("should summarize chart with a minimum max of 1", (): void => {
    expect(summarizeChart([{ label: "a", count: 0 }])).toEqual({ maxCount: 1, totalOrders: 0 });
    expect(summarizeChart([{ label: "a", count: 3 }, { label: "b", count: 5 }])).toEqual({ maxCount: 5, totalOrders: 8 });
  });

  it("should count only active vouchers", (): void => {
    const vouchers = [{ status: 1 }, { status: 0 }, { status: 1 }] as ApiVoucher[];

    expect(countActiveVouchers(vouchers)).toBe(2);
  });

  it("should keep only menu items the user can open", (): void => {
    const access: DashboardAccess = {
      "/order/create": true,
      "/document": false,
      "/item-checklist": true,
      "/item-return": true,
      "/master-main": true,
      "/mail": true,
      "/report": true,
      "/activity-log": true,
    };
    const labels = filterMenuItems(DASHBOARD_MENU_ITEMS, access).map((item) => item.label);

    expect(labels).not.toContain("Document");
    expect(labels).toContain("Create Order");
  });

  describe("dates", (): void => {
    it("should parse valid dates and reject missing or invalid ones", (): void => {
      expect(util._parseDate("2026-11-10T09:00:00")?.getDate()).toBe(10);
      expect(util._parseDate("")).toBeNull();
      expect(util._parseDate("nope")).toBeNull();
    });

    it("should build month ranges and bounds", (): void => {
      expect(util.getMonthRange(MOCK_DASHBOARD_NOW)).toEqual(MOCK_DASHBOARD_RANGE);

      const bounds = util._toRangeBounds(MOCK_DASHBOARD_RANGE);

      expect(util._getDayCount(bounds)).toBe(30);
    });

    it("should describe a full month and any other period", (): void => {
      expect(util._getComparisonLabel(util._toRangeBounds(MOCK_DASHBOARD_RANGE))).toBe("dari bulan lalu");
      expect(util._getComparisonLabel(util._toRangeBounds({ startDate: "2026-11-02", endDate: "2026-11-30" }))).toBe("dari periode sebelumnya");
    });

    it("should format display dates", (): void => {
      expect(util._formatDisplayDate(new Date(2026, 7, 5))).toBe("5 Agt 2026");
      expect(util._formatDisplayDate(null)).toBe("-");
    });
  });

  describe("parsing external data", (): void => {
    it("should apply schema defaults to a sparse rental order", (): void => {
      const list = util.parseOrderList({ status: true, data: [{ id: "o9", invoice: null }, { id: "o8", invoice: { quotation: { transaction: { customer: null, rental_transaction_project: [{ items: null }] } } } }] });

      expect(list.status).toBe(true);
      expect(list.data[0]).toEqual(expect.objectContaining({ id: "o9", status: 0 }));
      expect(list.data[0].invoice.quotation.transaction).toEqual({ start_at: "", end_at: "", rental_transaction_items: [], rental_transaction_project: [] });
      expect(list.data[1].invoice.quotation.transaction.rental_transaction_project).toEqual([{ qty: 1, items: [] }]);
    });

    it("should return a failed empty list while loading or for an unreadable response", (): void => {
      expect(util.parseOrderList(undefined)).toEqual({ status: false, data: [] });
      expect(util.parseOrderList({ status: true, data: "nope" })).toEqual({ status: false, data: [] });
    });

    it("should parse returns and item stocks with defaults", (): void => {
      expect(util.parseReturnList({ data: [{ order_id: "o1", return_date: null }] })).toEqual([{ order_id: "o1", return_date: "" }]);
      expect(util.parseReturnList(undefined)).toEqual([]);
      expect(util.parseReturnList({ data: 1 })).toEqual([]);
      expect(util.parseItemStocks({ data: [{ id: "i1", name: "Drum Set", stock: null }] })).toEqual([{ id: "i1", name: "Drum Set", stock: 0 }]);
      expect(util.parseItemStocks({ data: {} })).toEqual([]);
    });
  });

  describe("normalizeOrders", (): void => {
    it("should flatten items and join the earliest return", (): void => {
      const laterReturn = { ...MOCK_DASHBOARD_RETURN, return_date: "2026-11-16T09:00:00" };
      const [first, second] = util.normalizeOrders([buildDashboardRentalOrder("o1", 1), buildDashboardRentalOrder("o2", 1)], [laterReturn, MOCK_DASHBOARD_RETURN, { ...MOCK_DASHBOARD_RETURN, return_date: "" }]);

      expect(first.items).toEqual([{ itemId: "i1", name: "Drum Set", qty: 1 }, { itemId: "i2", name: "Speaker", qty: 4 }]);
      expect(first.returnDate).toBeNull();
      expect(second.returnDate?.getDate()).toBe(14);
    });

    it("should use schema defaults for an order without a transaction", (): void => {
      const [record] = util.normalizeOrders(util.parseOrderList({ status: true, data: [{ id: "o3" }] }).data, []);

      expect(record).toEqual(expect.objectContaining({ items: [], startDate: null, endDate: null }));
    });
  });

  describe("buildUtilization", (): void => {
    const records = [
      buildDashboardRecord(),
      buildDashboardRecord({ status: 0 }),
      buildDashboardRecord({ startDate: new Date(2026, 10, 17), endDate: new Date(2026, 10, 19), items: [{ itemId: "", name: "Bass", qty: 1 }] }),
    ];

    it("should compute utilization per item and skip cancelled rentals, empty stock and idle items", (): void => {
      const items = [{ id: "i1", name: "Drum Set", stock: 4 }, { id: "i9", name: "Bass", stock: 1 }, { id: "i0", name: "Empty", stock: 0 }, { id: "i5", name: "Idle", stock: 2 }];

      expect(util.buildUtilization(records, items, MOCK_DASHBOARD_RANGE)).toEqual([{ name: "Drum Set", percent: 12 }, { name: "Bass", percent: 10 }]);
    });

    it("should return nothing without data", (): void => {
      expect(util.buildUtilization([], [], MOCK_DASHBOARD_RANGE)).toEqual([]);
    });

    it("should count overlapping rental days", (): void => {
      const bounds = util._toRangeBounds(MOCK_DASHBOARD_RANGE);

      expect(util._getOverlapDays(buildDashboardRecord({ startDate: new Date(2026, 9, 30) }), bounds)).toBe(18);
      expect(util._getOverlapDays(buildDashboardRecord({ endDate: null }), bounds)).toBe(0);
      expect(util._getOverlapDays(buildDashboardRecord({ startDate: new Date(2026, 9, 1), endDate: new Date(2026, 9, 2) }), bounds)).toBe(0);
    });
  });

  describe("dashboard endpoints", (): void => {
    it("should parse responses and fall back to failed defaults when unreadable", (): void => {
      expect(util.parseResponse(DashboardOverviewResponseSchema, undefined).status).toBe(false);
      expect(util.parseResponse(DashboardOverviewResponseSchema, undefined).data.total_revenue).toEqual({ value: 0, change_percent: null, trend: [] });
      expect(util.parseResponse(DashboardTopEquipmentResponseSchema, { status: true, data: "nope" })).toEqual({ status: false, data: [] });
      expect(util.parseResponse(DashboardUpcomingReturnsResponseSchema, { status: true, data: [{ customer_name: null, event_name: "" }] }).data[0]).toEqual(expect.objectContaining({ customer_name: "-", event_name: "-", is_overdue: false }));
    });

    it("should convert the range to query params", (): void => {
      expect(util.toRangeParams(MOCK_DASHBOARD_RANGE)).toEqual({ dateFrom: "2026-11-01", dateTo: "2026-11-30" });
    });

    it.each([
      ["daily", "2026-11-01"],
      ["weekly", "2026-09-14"],
      ["monthly", "2026-01-01"],
      ["yearly", "2022-01-01"],
    ] as const)("should widen the %s revenue range to start at %s", (period, dateFrom): void => {
      expect(util.getRevenueParams(MOCK_DASHBOARD_RANGE, period)).toEqual({ period, dateFrom, dateTo: "2026-11-30" });
    });

    it("should cap the daily revenue range at 31 days", (): void => {
      expect(util.getRevenueParams({ startDate: "2026-01-01", endDate: "2026-11-30" }, "daily").dateFrom).toBe("2026-10-31");
    });

    it("should label revenue points by the period of the response", (): void => {
      const revenueTrend = util.parseResponse(DashboardRevenueTrendResponseSchema, { status: true, data: { period: "yearly", points: [{ period_start: "2026-01-01 00:00:00", revenue: 5 }] } });
      const analytics = util.buildDashboardAnalytics({ responses: { ...MOCK_DASHBOARD_RESPONSES, revenueTrend }, utilization: [], range: MOCK_DASHBOARD_RANGE });

      expect(analytics.revenueSeries).toEqual([{ label: "2026", value: 5 }]);
    });

    it.each([
      ["daily", "2026-11-05 00:00:00", "5 Nov"],
      ["weekly", "2026-11-02 00:00:00", "2 Nov"],
      ["monthly", "2026-11-01 00:00:00", "Nov"],
      ["yearly", "2026-01-01 00:00:00", "2026"],
    ] as const)("should label a %s revenue point", (period, start, label): void => {
      expect(util._getRevenueLabel(util._parseDate(start), period)).toBe(label);
    });

    it("should label a missing revenue point with a dash", (): void => {
      expect(util._getRevenueLabel(null, "daily")).toBe("-");
    });

    it("should derive the return status", (): void => {
      expect(util._getReturnStatus(true, true)).toBe("returned");
      expect(util._getReturnStatus(false, true)).toBe("overdue");
      expect(util._getReturnStatus(false, false)).toBe("ongoing");
    });

    it("should map every response to analytics", (): void => {
      const analytics = util.buildDashboardAnalytics({ responses: MOCK_DASHBOARD_RESPONSES, utilization: [{ name: "Drum Set", percent: 17 }], range: MOCK_DASHBOARD_RANGE });

      expect(analytics.kpis.revenue).toEqual({ value: 4_038_400, changePercent: null, sparkline: [0, 4_038_400, 0] });
      expect(analytics.kpis.orders.changePercent).toBe(50);
      expect(analytics.kpis.activeRentals.value).toBe(1);
      expect(analytics.kpis.overdueReturns.value).toBe(1);
      expect(analytics.comparisonLabel).toBe("dari bulan lalu");
      expect(analytics.revenueSeries).toEqual([{ label: "Okt", value: 0 }, { label: "Nov", value: 4_038_400 }]);
      expect(analytics.totalOrders).toBe(2);
      expect(analytics.statusSlices).toEqual([{ status: "completed", count: 1, percent: 50 }, { status: "ongoing", count: 1, percent: 50 }, { status: "cancelled", count: 0, percent: 0 }]);
      expect(analytics.monthlyOrders).toEqual([{ label: "Okt", value: 0 }, { label: "Nov", value: 2 }]);
      expect(analytics.topEquipment).toEqual([{ name: "Monitor Speaker 15", qty: 2 }]);
      expect(analytics.utilization).toEqual([{ name: "Drum Set", percent: 17 }]);
      expect(analytics.upcomingReturns.map((row) => [row.orderNo, row.status, row.returnDate])).toEqual([["ORDER1", "overdue", "14 Nov 2026"], ["ORDER2", "ongoing", "20 Nov 2026"], ["ORDER3", "returned", "12 Nov 2026"]]);
    });

    it("should map empty responses to empty analytics", (): void => {
      const empty = util.buildDashboardAnalytics({
        responses: {
          overview: util.parseResponse(DashboardOverviewResponseSchema),
          revenueTrend: util.parseResponse(DashboardRevenueTrendResponseSchema),
          rentalStatus: util.parseResponse(DashboardRentalStatusResponseSchema),
          ordersPerMonth: util.parseResponse(DashboardOrdersPerMonthResponseSchema),
          topEquipment: util.parseResponse(DashboardTopEquipmentResponseSchema),
          upcomingReturns: util.parseResponse(DashboardUpcomingReturnsResponseSchema),
        },
        utilization: [],
        range: { startDate: "2026-11-02", endDate: "2026-11-30" },
      });

      expect(empty.comparisonLabel).toBe("dari periode sebelumnya");
      expect(empty.totalOrders).toBe(0);
      expect(empty.revenueSeries).toEqual([]);
      expect(empty.statusSlices.every((slice) => slice.count === 0)).toBe(true);
    });
  });

  describe("chart geometry and formatting", (): void => {
    it("should round scales up to readable steps", (): void => {
      expect(util.getNiceScale(47_000_000, 7)).toEqual({ max: 60_000_000, step: 10_000_000 });
      expect(util.getNiceScale(128, 7)).toEqual({ max: 150, step: 25 });
      expect(util.getNiceScale(0, 7)).toEqual({ max: 6, step: 1 });
      expect(util.getNiceScale(3, 7)).toEqual({ max: 6, step: 1 });
    });

    it("should place points and build paths", (): void => {
      const points = util.getChartPoints([0, 5, 10], 10, 5);

      expect(points).toEqual([{ x: 5, y: 100 }, { x: 50, y: 50 }, { x: 95, y: 0 }]);
      expect(util.getChartPoints([3], 0)).toEqual([{ x: 50, y: 100 }]);
      expect(util.toPolylinePoints(points)).toBe("5,100 50,50 95,0");
      expect(util.toAreaPath(points)).toBe("M5,100 L5,100 L50,50 L95,0 L95,100 Z");
      expect(util.toAreaPath([])).toBe("");
    });

    it("should split the donut into gapped arcs", (): void => {
      const segments = util.getDonutSegments([{ status: "completed", count: 1, percent: 50 }, { status: "ongoing", count: 1, percent: 50 }, { status: "cancelled", count: 0, percent: 0 }], 1);

      expect(segments).toEqual([
        { status: "completed", dashArray: "49 51", dashOffset: -0 },
        { status: "ongoing", dashArray: "49 51", dashOffset: -50 },
      ]);
      expect(util.getDonutSegments([{ status: "completed", count: 2, percent: 100 }], 1)[0].dashArray).toBe("100 0");
    });

    it("should compress long series by averaging", (): void => {
      expect(util.compressSeries([1, 2], 8)).toEqual([1, 2]);
      expect(util.compressSeries([1, 3, 5, 7], 2)).toEqual([2, 6]);
    });

    it("should format currency, numbers and changes", (): void => {
      expect(util.formatRupiah(45_800_000)).toBe("Rp 45.800.000");
      expect(util.formatCompactRupiah(60_000_000)).toBe("Rp 60 jt");
      expect(util.formatCompactRupiah(1_500_000_000)).toBe("Rp 1,5 M");
      expect(util.formatCompactRupiah(500_000)).toBe("Rp 500 rb");
      expect(util.formatCompactRupiah(0)).toBe("Rp 0");
      expect(util.formatChange(12.5)).toBe("+12,5%");
      expect(util.formatChange(-3)).toBe("-3%");
    });

    it("should build initials, role labels and equipment icon keys", (): void => {
      expect(util.getInitials("ade putri")).toBe("AP");
      expect(util.getInitials("")).toBe("U");
      expect(util.getRoleLabel(["3fa85f64-5717-4562-b3fc-2c963f66afa6", "Administrator"])).toBe("Administrator");
      expect(util.getRoleLabel([])).toBe("User");
      expect(util.getEquipmentIconKey("Bass Guitar")).toBe("bass");
      expect(util.getEquipmentIconKey("Mic Wireless")).toBe("microphone");
      expect(util.getEquipmentIconKey("Lighting")).toBe("default");
    });
  });
});
