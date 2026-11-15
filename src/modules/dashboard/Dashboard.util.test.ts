import type { ApiVoucher } from "@/modules/master-data/master-voucher/MasterVoucher.type";
import type { ApiRentalOrder } from "@/modules/report/Report.type";

import { DASHBOARD_MENU_ITEMS } from "./Dashboard.config";
import type { DashboardAccess } from "./Dashboard.type";
import * as util from "./Dashboard.util";
import { buildOrderChartData, countActiveVouchers, filterMenuItems, isSameDay, summarizeChart } from "./Dashboard.util";

import { buildDashboardRecord, buildDashboardRentalOrder, MOCK_DASHBOARD_NOW, MOCK_DASHBOARD_RANGE, MOCK_DASHBOARD_RETURN } from "@/fixture/dashboard";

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
      expect(util._toDateKey(util._getPreviousBounds(bounds).start)).toBe("2026-10-02");
      expect(util._isWithin(new Date(2026, 10, 30, 23), bounds)).toBe(true);
      expect(util._isWithin(null, bounds)).toBe(false);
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
      expect(list.data[0]).toEqual(expect.objectContaining({ order_no: "", status: 0 }));
      expect(list.data[0].invoice.quotation.transaction).toEqual(expect.objectContaining({ customer_name: "", customer: { name: "-" }, grand_total: 0, rental_transaction_items: [] }));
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
    it("should flatten items, read revenue and join the earliest return", (): void => {
      const laterReturn = { ...MOCK_DASHBOARD_RETURN, return_date: "2026-11-16T09:00:00" };
      const [first, second] = util.normalizeOrders([buildDashboardRentalOrder("o1", 1), buildDashboardRentalOrder("o2", 1)], [laterReturn, MOCK_DASHBOARD_RETURN, { ...MOCK_DASHBOARD_RETURN, return_date: "" }]);

      expect(first.items).toEqual([{ itemId: "i1", name: "Drum Set", qty: 1 }, { itemId: "i2", name: "Speaker", qty: 4 }]);
      expect(first.revenue).toBe(500_000);
      expect(first.customerName).toBe("Blue Note");
      expect(first.returnDate).toBeNull();
      expect(second.returnDate?.getDate()).toBe(14);
    });

    it("should use schema defaults for an order without a transaction", (): void => {
      const [record] = util.normalizeOrders(util.parseOrderList({ status: true, data: [{ id: "o3" }] }).data, []);

      expect(record).toEqual(expect.objectContaining({ customerName: "-", revenue: 0, items: [], startDate: null, orderDate: null }));
    });
  });

  describe("rental status", (): void => {
    it.each([
      [buildDashboardRecord({ status: 0 }), "cancelled"],
      [buildDashboardRecord({ status: 2 }), "completed"],
      [buildDashboardRecord({ returnDate: new Date(2026, 10, 14) }), "completed"],
      [buildDashboardRecord({ startDate: new Date(2026, 10, 20) }), "confirmed"],
      [buildDashboardRecord(), "ongoing"],
    ])("should classify %# as %s", (record, expected): void => {
      expect(util._getRentalStatus(record, MOCK_DASHBOARD_NOW)).toBe(expected);
    });

    it("should detect active and overdue rentals", (): void => {
      const day = new Date(2026, 10, 15);
      const overdue = buildDashboardRecord({ endDate: new Date(2026, 10, 14) });

      expect(util._isActiveOn(buildDashboardRecord(), day)).toBe(true);
      expect(util._isActiveOn(buildDashboardRecord({ returnDate: new Date(2026, 10, 13) }), day)).toBe(false);
      expect(util._isActiveOn(buildDashboardRecord({ startDate: null }), day)).toBe(false);
      expect(util._isOverdueOn(overdue, MOCK_DASHBOARD_NOW)).toBe(true);
      expect(util._isOverdueOn({ ...overdue, returnDate: new Date(2026, 10, 14, 12) }, MOCK_DASHBOARD_NOW)).toBe(false);
      expect(util._isOverdueOn({ ...overdue, status: 2 }, MOCK_DASHBOARD_NOW)).toBe(false);
    });
  });

  describe("buildDashboardAnalytics", (): void => {
    const records = [
      buildDashboardRecord(),
      buildDashboardRecord({ id: "o2", orderNo: "ORD-2", orderDate: new Date(2026, 10, 3), endDate: new Date(2026, 10, 14), revenue: 500_000 }),
      buildDashboardRecord({ id: "o3", orderDate: new Date(2026, 10, 4), status: 0, revenue: 9_000_000 }),
      buildDashboardRecord({ id: "o4", orderDate: new Date(2026, 9, 10), startDate: new Date(2026, 9, 10), endDate: new Date(2026, 9, 12), returnDate: new Date(2026, 9, 12), revenue: 750_000 }),
      buildDashboardRecord({ id: "o5", orderNo: "ORD-5", orderDate: new Date(2026, 10, 12), startDate: new Date(2026, 10, 17), endDate: new Date(2026, 10, 19), items: [{ itemId: "", name: "Bass", qty: 1 }] }),
    ];
    const analytics = util.buildDashboardAnalytics({ records, items: [{ id: "i1", name: "Drum Set", stock: 4 }, { id: "i9", name: "Bass", stock: 1 }, { id: "i0", name: "Empty", stock: 0 }], range: MOCK_DASHBOARD_RANGE, period: "monthly", now: MOCK_DASHBOARD_NOW });

    it("should compute KPIs against the previous month", (): void => {
      expect(analytics.kpis.revenue.value).toBe(2_500_000);
      expect(analytics.kpis.revenue.changePercent).toBe(233.3);
      expect(analytics.kpis.orders.value).toBe(4);
      expect(analytics.kpis.activeRentals.value).toBe(2);
      expect(analytics.kpis.overdueReturns.value).toBe(1);
      expect(analytics.kpis.orders.sparkline).toHaveLength(15);
      expect(analytics.comparisonLabel).toBe("dari bulan lalu");
    });

    it("should build monthly series and status slices", (): void => {
      expect(analytics.revenueSeries).toHaveLength(11);
      expect(analytics.revenueSeries[10]).toEqual({ label: "Nov", value: 2_500_000 });
      expect(analytics.monthlyOrders[9]).toEqual({ label: "Okt", value: 1 });
      expect(analytics.totalOrders).toBe(4);
      expect(analytics.statusSlices.map((slice) => slice.count)).toEqual([0, 2, 1, 1]);
      expect(analytics.statusSlices[1].percent).toBe(50);
    });

    it("should rank equipment, compute utilization and list upcoming returns", (): void => {
      expect(analytics.topEquipment).toEqual([{ name: "Drum Set", qty: 4 }, { name: "Bass", qty: 1 }]);
      expect(analytics.utilization).toEqual([{ name: "Drum Set", percent: 17 }, { name: "Bass", percent: 10 }]);
      expect(analytics.upcomingReturns.map((row) => [row.orderNo, row.status])).toEqual([["ORD-1", "ongoing"], ["ORD-5", "confirmed"]]);
      expect(analytics.upcomingReturns[1].equipment).toBe("Bass");
    });

    it("should return empty analytics without data", (): void => {
      const empty = util.buildDashboardAnalytics({ records: [], items: [], range: MOCK_DASHBOARD_RANGE, period: "yearly", now: MOCK_DASHBOARD_NOW });

      expect(empty.kpis.revenue.changePercent).toBe(0);
      expect(empty.revenueSeries.map((point) => point.label)).toEqual(["2022", "2023", "2024", "2025", "2026"]);
      expect(empty.statusSlices.every((slice) => slice.percent === 0)).toBe(true);
    });
  });

  describe("revenue buckets", (): void => {
    const bounds = util._toRangeBounds(MOCK_DASHBOARD_RANGE);

    it.each([
      ["daily", 30, "1 Nov"],
      ["weekly", 12, "8 Sep"],
      ["monthly", 11, "Jan"],
      ["yearly", 5, "2022"],
    ] as const)("should build %s buckets", (period, length, firstLabel): void => {
      const buckets = util._getRevenueBuckets(period, bounds);

      expect(buckets).toHaveLength(length);
      expect(buckets[0].label).toBe(firstLabel);
    });

    it("should count overlapping rental days", (): void => {
      expect(util._getOverlapDays(buildDashboardRecord({ startDate: new Date(2026, 9, 30) }), bounds)).toBe(18);
      expect(util._getOverlapDays(buildDashboardRecord({ endDate: null }), bounds)).toBe(0);
      expect(util._getOverlapDays(buildDashboardRecord({ startDate: new Date(2026, 9, 1), endDate: new Date(2026, 9, 2) }), bounds)).toBe(0);
    });

    it("should report no change, growth and missing comparisons", (): void => {
      expect(util._getChangePercent(0, 0)).toBe(0);
      expect(util._getChangePercent(5, 0)).toBeNull();
      expect(util._getChangePercent(90, 100)).toBe(-10);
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
      const segments = util.getDonutSegments([{ status: "completed", count: 1, percent: 50 }, { status: "ongoing", count: 1, percent: 50 }, { status: "confirmed", count: 0, percent: 0 }], 1);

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
