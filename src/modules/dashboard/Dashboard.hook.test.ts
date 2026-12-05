import { act, renderHook } from "@/libs/unit-test";
import { useGetDashboardOrdersPerMonthQuery, useGetDashboardOverviewQuery, useGetDashboardRentalStatusQuery, useGetDashboardRevenueTrendQuery, useGetDashboardTopEquipmentQuery, useGetDashboardUpcomingReturnsQuery } from "@/services/dashboard.service";
import { useGetAllItemsQuery } from "@/services/master-item.service";
import { useGetAllVouchersQuery } from "@/services/master-voucher.service";
import { useGetRentalOrdersQuery } from "@/services/rental-order.service";
import { useGetRentalReturnsPagedQuery } from "@/services/rental-return.service";

import { DASHBOARD_ORDER_QUERY, DASHBOARD_RETURN_QUERY } from "./Dashboard.config";
import { useDashboardAnalytics, useDashboardAssetLoading, useDashboardFilters, useDashboardMenuItems, useDashboardNavigation, useDashboardOrders, useDashboardProfile, useDashboardVoucherCount } from "./Dashboard.hook";

import { buildDashboardRentalOrder, MOCK_DASHBOARD_ITEM, MOCK_DASHBOARD_RANGE, MOCK_DASHBOARD_RESPONSES } from "@/fixture/dashboard";

const mockNavigate = jest.fn();
const mockLogView = jest.fn();
const mockPermission = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: (): jest.Mock => mockNavigate,
}));
jest.mock("@/hooks/useMasterActivityLog", () => ({ useMasterActivityLog: (): { logView: jest.Mock } => ({ logView: mockLogView }) }));
jest.mock("@/hooks/usePagePermission", () => ({ usePagePermission: (url: string): { canView: boolean } => mockPermission(url) as { canView: boolean } }));
jest.mock("@/services/master-voucher.service", () => ({ useGetAllVouchersQuery: jest.fn() }));
jest.mock("@/services/rental-order.service", () => ({ useGetRentalOrdersQuery: jest.fn() }));
jest.mock("@/services/rental-return.service", () => ({ useGetRentalReturnsPagedQuery: jest.fn() }));
jest.mock("@/services/master-item.service", () => ({ useGetAllItemsQuery: jest.fn() }));
jest.mock("@/services/dashboard.service", () => ({
  useGetDashboardOverviewQuery: jest.fn(),
  useGetDashboardRevenueTrendQuery: jest.fn(),
  useGetDashboardRentalStatusQuery: jest.fn(),
  useGetDashboardOrdersPerMonthQuery: jest.fn(),
  useGetDashboardTopEquipmentQuery: jest.fn(),
  useGetDashboardUpcomingReturnsQuery: jest.fn(),
}));
jest.mock("@/components/Sidebar/Sidebar.helpers", () => ({
  getUsername: (): string => mockUsername(),
  getAccessTokenRoles: (): string[] => ["Administrator"],
}));

const mockUsername = jest.fn();

const mockOrders = jest.mocked(useGetRentalOrdersQuery);
const mockAllVouchers = jest.mocked(useGetAllVouchersQuery);
const mockReturns = jest.mocked(useGetRentalReturnsPagedQuery);
const mockItems = jest.mocked(useGetAllItemsQuery);
const mockOverview = jest.mocked(useGetDashboardOverviewQuery);
const mockRevenue = jest.mocked(useGetDashboardRevenueTrendQuery);
const mockStatus = jest.mocked(useGetDashboardRentalStatusQuery);
const mockMonthly = jest.mocked(useGetDashboardOrdersPerMonthQuery);
const mockEquipment = jest.mocked(useGetDashboardTopEquipmentQuery);
const mockUpcoming = jest.mocked(useGetDashboardUpcomingReturnsQuery);

describe("Dashboard.hook", (): void => {
  beforeEach((): void => {
    jest.clearAllMocks();
    mockLogView.mockResolvedValue(undefined);
  });

  describe("useDashboardNavigation", (): void => {
    it("should log the view once and navigate to a route", (): void => {
      const { result } = renderHook(() => useDashboardNavigation());

      act((): void => result.current.navigateTo("/profile"));

      expect(mockLogView).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith("/profile");
    });
  });

  describe("useDashboardMenuItems", (): void => {
    it("should hide denied pages and show Master Data when one child page is allowed", (): void => {
      mockPermission.mockImplementation((url: string) => ({ canView: url === "/master-customer" }));

      const { result } = renderHook(() => useDashboardMenuItems());

      expect(result.current.map((item) => item.label)).toEqual(["Master Data"]);
    });

    it("should return every item when all pages are allowed", (): void => {
      mockPermission.mockReturnValue({ canView: true });

      const { result } = renderHook(() => useDashboardMenuItems());

      expect(result.current).toHaveLength(8);
    });
  });

  describe("useDashboardVoucherCount", (): void => {
    it("should count active vouchers", (): void => {
      mockAllVouchers.mockReturnValue({ isError: false, data: { status: true, data: [{ status: 1 }, { status: 0 }] } } as never);

      const { result } = renderHook(() => useDashboardVoucherCount());

      expect(result.current).toBe(1);
    });

    it("should return null on error or while loading", (): void => {
      mockAllVouchers.mockReturnValue({ isError: true } as never);

      const { result } = renderHook(() => useDashboardVoucherCount());

      expect(result.current).toBeNull();
    });
  });

  describe("useDashboardFilters", (): void => {
    it("should default to the current month and monthly revenue, then update both", (): void => {
      const { result } = renderHook(() => useDashboardFilters());

      expect(result.current.revenuePeriod).toBe("monthly");
      expect(result.current.dateRange.startDate.endsWith("-01")).toBe(true);

      act((): void => result.current.onDateRangeChange(MOCK_DASHBOARD_RANGE));
      act((): void => result.current.onRevenuePeriodChange("weekly"));

      expect(result.current.dateRange).toEqual(MOCK_DASHBOARD_RANGE);
      expect(result.current.revenuePeriod).toBe("weekly");
    });
  });

  describe("useDashboardAnalytics", (): void => {
    /**
     * Mock every dashboard endpoint with the given state.
     * @param {object} state - Query state returned by each endpoint hook
     * @returns {void}
     */
    const mockEndpoints = (state: object): void => {
      [mockOverview, mockRevenue, mockStatus, mockMonthly, mockEquipment, mockUpcoming].forEach((mock) => mock.mockReturnValue(state as never));
    };

    it("should query every endpoint with the selected range and map the responses", (): void => {
      mockOverview.mockReturnValue({ isLoading: false, isError: false, data: MOCK_DASHBOARD_RESPONSES.overview } as never);
      mockRevenue.mockReturnValue({ isLoading: false, isError: false, data: MOCK_DASHBOARD_RESPONSES.revenueTrend } as never);
      mockStatus.mockReturnValue({ isLoading: false, isError: false, data: MOCK_DASHBOARD_RESPONSES.rentalStatus } as never);
      mockMonthly.mockReturnValue({ isLoading: false, isError: false, data: MOCK_DASHBOARD_RESPONSES.ordersPerMonth } as never);
      mockEquipment.mockReturnValue({ isLoading: false, isError: false, data: MOCK_DASHBOARD_RESPONSES.topEquipment } as never);
      mockUpcoming.mockReturnValue({ isLoading: false, isError: false, data: MOCK_DASHBOARD_RESPONSES.upcomingReturns } as never);
      mockOrders.mockReturnValue({ isLoading: false, data: { status: true, data: [buildDashboardRentalOrder("o1", 1)] } } as never);
      mockReturns.mockReturnValue({ isLoading: false, data: { data: [] } } as never);
      mockItems.mockReturnValue({ isLoading: false, data: { data: [MOCK_DASHBOARD_ITEM] } } as never);

      const { result } = renderHook(() => useDashboardAnalytics(MOCK_DASHBOARD_RANGE, "monthly"));
      const range = { dateFrom: "2026-11-01", dateTo: "2026-11-30" };

      expect(mockOverview).toHaveBeenCalledWith(range);
      expect(mockRevenue).toHaveBeenCalledWith({ period: "monthly", dateFrom: "2026-01-01", dateTo: "2026-11-30" });
      expect(mockMonthly).toHaveBeenCalledWith({ year: 2026 });
      expect(mockEquipment).toHaveBeenCalledWith({ ...range, limit: 5 });
      expect(mockUpcoming).toHaveBeenCalledWith({ ...range, limit: 5 });
      expect(mockOrders).toHaveBeenCalledWith(DASHBOARD_ORDER_QUERY);
      expect(mockReturns).toHaveBeenCalledWith(DASHBOARD_RETURN_QUERY);
      expect(result.current.isLoading).toBe(false);
      expect(Object.values(result.current.errors)).not.toContain(true);
      expect(result.current.analytics.totalOrders).toBe(2);
      expect(result.current.analytics.utilization[0].name).toBe("Drum Set");
    });

    it("should report loading while any query loads", (): void => {
      mockEndpoints({ isLoading: true, isError: false, data: undefined });
      mockOrders.mockReturnValue({ isLoading: false, data: undefined } as never);
      mockReturns.mockReturnValue({ isLoading: false, data: undefined } as never);
      mockItems.mockReturnValue({ isLoading: false, data: undefined } as never);

      const { result } = renderHook(() => useDashboardAnalytics(MOCK_DASHBOARD_RANGE, "daily"));

      expect(result.current.isLoading).toBe(true);
      expect(result.current.analytics.totalOrders).toBe(0);
    });

    it("should report an error when an endpoint fails or returns status false", (): void => {
      mockEndpoints({ isLoading: false, isError: false, data: { status: false, data: null } });
      mockOrders.mockReturnValue({ isLoading: false, data: undefined } as never);
      mockReturns.mockReturnValue({ isLoading: false, data: undefined } as never);
      mockItems.mockReturnValue({ isLoading: false, data: undefined } as never);

      const failed = renderHook(() => useDashboardAnalytics(MOCK_DASHBOARD_RANGE, "weekly"));

      expect(failed.result.current.errors.overview).toBe(true);

      mockEndpoints({ isLoading: false, isError: true, data: undefined });

      const { result } = renderHook(() => useDashboardAnalytics(MOCK_DASHBOARD_RANGE, "yearly"));

      expect(result.current.errors.overview).toBe(true);
    });
  });

  describe("useDashboardProfile", (): void => {
    it("should read the user name, role and initials", (): void => {
      mockUsername.mockReturnValue("Ade Putri");

      const { result } = renderHook(() => useDashboardProfile());

      expect(result.current).toEqual({ name: "Ade Putri", role: "Administrator", initials: "AP" });
    });

    it("should fall back to a generic user name", (): void => {
      mockUsername.mockReturnValue("");

      const { result } = renderHook(() => useDashboardProfile());

      expect(result.current.name).toBe("User");
    });
  });

  describe("useDashboardOrders", (): void => {
    it("should build the seven-day chart", (): void => {
      mockOrders.mockReturnValue({ isLoading: false, isFetching: false, isError: false, data: { status: true, data: [{ created_at: new Date().toISOString() }] } } as never);

      const { result } = renderHook(() => useDashboardOrders());

      expect(mockOrders).toHaveBeenCalledWith(DASHBOARD_ORDER_QUERY);
      expect(result.current.isError).toBe(false);
      expect(result.current.chartData).toHaveLength(7);
      expect(result.current.chartData[6].count).toBe(1);
    });

    it("should report loading while fetching", (): void => {
      mockOrders.mockReturnValue({ isLoading: false, isFetching: true } as never);

      const { result } = renderHook(() => useDashboardOrders());

      expect(result.current).toEqual({ isLoading: true, isError: false, chartData: [] });
    });

    it("should report API error instead of empty data", (): void => {
      mockOrders.mockReturnValue({ isLoading: false, isFetching: false, isError: true } as never);

      const { result } = renderHook(() => useDashboardOrders());

      expect(result.current).toEqual({ isLoading: false, isError: true, chartData: [] });
    });
  });

  describe("useDashboardAssetLoading", (): void => {
    const OriginalImage = global.Image;

    afterEach((): void => {
      global.Image = OriginalImage;
    });

    it("should stop loading once every image settles", (): void => {
      const instances: { onload: () => void }[] = [];

      global.Image = class {
        complete = false;
        onload: () => void = (): void => {};
        onerror: () => void = (): void => {};
        src = "";

        constructor() {
          instances.push(this);
        }
      } as never;

      const { result } = renderHook(() => useDashboardAssetLoading());

      expect(result.current).toBe(true);

      act((): void => instances.forEach((image) => image.onload()));

      expect(result.current).toBe(false);
    });

    it("should stop loading immediately when images are already cached", (): void => {
      global.Image = class {
        complete = true;
        src = "";
      } as never;

      const { result } = renderHook(() => useDashboardAssetLoading());

      expect(result.current).toBe(false);
    });
  });
});
