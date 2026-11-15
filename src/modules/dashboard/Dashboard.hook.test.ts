import { act, renderHook } from "@/libs/unit-test";
import { useGetAllItemsQuery } from "@/services/master-item.service";
import { useGetAllVouchersQuery } from "@/services/master-voucher.service";
import { useGetRentalOrdersQuery } from "@/services/rental-order.service";
import { useGetRentalReturnsPagedQuery } from "@/services/rental-return.service";

import { DASHBOARD_ORDER_QUERY, DASHBOARD_RETURN_QUERY } from "./Dashboard.config";
import { useDashboardAnalytics, useDashboardAssetLoading, useDashboardFilters, useDashboardMenuItems, useDashboardNavigation, useDashboardOrders, useDashboardProfile, useDashboardVoucherCount } from "./Dashboard.hook";

import { buildDashboardRentalOrder, MOCK_DASHBOARD_ITEM, MOCK_DASHBOARD_RANGE } from "@/fixture/dashboard";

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
jest.mock("@/components/Sidebar/Sidebar.helpers", () => ({
  getUsername: (): string => mockUsername(),
  getAccessTokenRoles: (): string[] => ["Administrator"],
}));

const mockUsername = jest.fn();

const mockOrders = jest.mocked(useGetRentalOrdersQuery);
const mockAllVouchers = jest.mocked(useGetAllVouchersQuery);
const mockReturns = jest.mocked(useGetRentalReturnsPagedQuery);
const mockItems = jest.mocked(useGetAllItemsQuery);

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
    it("should query orders, returns and items and derive analytics", (): void => {
      mockOrders.mockReturnValue({ isLoading: false, isError: false, data: { status: true, data: [buildDashboardRentalOrder("o1", 1)] } } as never);
      mockReturns.mockReturnValue({ isLoading: false, data: { data: [] } } as never);
      mockItems.mockReturnValue({ isLoading: false, data: { data: [MOCK_DASHBOARD_ITEM] } } as never);

      const { result } = renderHook(() => useDashboardAnalytics(MOCK_DASHBOARD_RANGE, "monthly"));

      expect(mockOrders).toHaveBeenCalledWith(DASHBOARD_ORDER_QUERY);
      expect(mockReturns).toHaveBeenCalledWith(DASHBOARD_RETURN_QUERY);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isError).toBe(false);
      expect(result.current.analytics.totalOrders).toBe(1);
      expect(result.current.analytics.topEquipment[0]).toEqual({ name: "Speaker", qty: 4 });
    });

    it("should report loading and API failure", (): void => {
      mockOrders.mockReturnValue({ isLoading: false, isError: false, data: { status: false, data: null } } as never);
      mockReturns.mockReturnValue({ isLoading: true, data: undefined } as never);
      mockItems.mockReturnValue({ isLoading: false, data: undefined } as never);

      const { result } = renderHook(() => useDashboardAnalytics(MOCK_DASHBOARD_RANGE, "daily"));

      expect(result.current.isLoading).toBe(true);
      expect(result.current.isError).toBe(true);
      expect(result.current.analytics.totalOrders).toBe(0);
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
