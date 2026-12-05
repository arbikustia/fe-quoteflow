import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useMasterActivityLog } from "@/hooks/useMasterActivityLog";
import { usePagePermission } from "@/hooks/usePagePermission";

import { getAccessTokenRoles, getUsername } from "@/components/Sidebar/Sidebar.helpers";

import { DASHBOARD_BANNER, DASHBOARD_DEFAULT_USER_NAME, DASHBOARD_MENU_ITEMS, DASHBOARD_ORDER_QUERY, DASHBOARD_RANK_LIMIT, DASHBOARD_RETURN_QUERY, DASHBOARD_UPCOMING_RETURN_LIMIT } from "./Dashboard.config";
import type { DashboardAnalyticsState, DashboardDateRange, DashboardEndpointErrors, DashboardEndpointState,DashboardFilterState, DashboardMenuItem, DashboardNavigation, DashboardOrderState, DashboardProfile, DashboardResponses, DashboardRevenuePeriod, DashboardRoute, DashboardUtilizationState } from "./Dashboard.type";
import { DashboardOrdersPerMonthResponseSchema, DashboardOverviewResponseSchema, DashboardRentalStatusResponseSchema, DashboardRevenueTrendResponseSchema, DashboardTopEquipmentResponseSchema, DashboardUpcomingReturnsResponseSchema } from "./Dashboard.type";
import { buildDashboardAnalytics, buildOrderChartData, buildUtilization, countActiveVouchers, filterMenuItems, getInitials, getMonthRange, getRevenueParams, getRoleLabel, normalizeOrders, parseItemStocks, parseOrderList, parseResponse, parseReturnList, toRangeParams } from "./Dashboard.util";

import { useGetDashboardOrdersPerMonthQuery, useGetDashboardOverviewQuery, useGetDashboardRentalStatusQuery, useGetDashboardRevenueTrendQuery, useGetDashboardTopEquipmentQuery, useGetDashboardUpcomingReturnsQuery } from "@/services/dashboard.service";
import { useGetAllItemsQuery } from "@/services/master-item.service";
import { useGetAllVouchersQuery } from "@/services/master-voucher.service";
import { useGetRentalOrdersQuery } from "@/services/rental-order.service";
import { useGetRentalReturnsPagedQuery } from "@/services/rental-return.service";

/**
 * Manage dashboard navigation and log the page view once.
 * @returns {DashboardNavigation} - Navigation handler
 */
export const useDashboardNavigation = (): DashboardNavigation => {
  const navigate = useNavigate();
  const { logView } = useMasterActivityLog("Home");

  useEffect(() => {
    void logView();
  }, [logView]);

  /**
   * Navigate to a dashboard route.
   * @param {DashboardRoute} route - Target route
   * @returns {void}
   */
  const navigateTo = useCallback((route: DashboardRoute): void => {
    navigate(route);
  }, [navigate]);

  return { navigateTo };
};

/**
 * Resolve the menu items the current user may open.
 * @returns {DashboardMenuItem[]} - Permitted menu items
 */
export const useDashboardMenuItems = (): DashboardMenuItem[] => {
  const { canView: canViewOrder } = usePagePermission("/order/create");
  const { canView: canViewDocument } = usePagePermission("/document");
  const { canView: canViewChecklist } = usePagePermission("/item-checklist");
  const { canView: canViewReturn } = usePagePermission("/item-return");
  const { canView: canViewMaster } = usePagePermission("/master-main");
  const { canView: canViewCustomer } = usePagePermission("/master-customer");
  const { canView: canViewCategory } = usePagePermission("/master-category");
  const { canView: canViewItem } = usePagePermission("/master-item");
  const { canView: canViewProject } = usePagePermission("/master-project");
  const { canView: canViewPaymentMethod } = usePagePermission("/master-payment-method");
  const { canView: canViewVoucher } = usePagePermission("/master-voucher");
  const { canView: canViewRole } = usePagePermission("/master-role");
  const { canView: canViewUser } = usePagePermission("/master-user");
  const { canView: canViewPic } = usePagePermission("/master-pic");
  const { canView: canViewOrderType } = usePagePermission("/master-order-type");
  const { canView: canViewEmailSender } = usePagePermission("/master-email-sender");
  const { canView: canViewMail } = usePagePermission("/mail");
  const { canView: canViewReport } = usePagePermission("/report");
  const { canView: canViewLog } = usePagePermission("/activity-log");
  const hasMasterAccess = [
    canViewMaster, canViewCustomer, canViewCategory, canViewItem, canViewProject, canViewPaymentMethod,
    canViewVoucher, canViewRole, canViewUser, canViewPic, canViewOrderType, canViewEmailSender,
  ].some(Boolean);

  return useMemo(() => filterMenuItems(DASHBOARD_MENU_ITEMS, {
    "/order/create": canViewOrder,
    "/document": canViewDocument,
    "/item-checklist": canViewChecklist,
    "/item-return": canViewReturn,
    "/master-main": hasMasterAccess,
    "/mail": canViewMail,
    "/report": canViewReport,
    "/activity-log": canViewLog,
  }), [canViewOrder, canViewDocument, canViewChecklist, canViewReturn, hasMasterAccess, canViewMail, canViewReport, canViewLog]);
};

/**
 * Load the active voucher count for the promotion banner.
 * @returns {number | null} - Active voucher count, null while loading or on error
 */
export const useDashboardVoucherCount = (): number | null => {
  const { data, isError } = useGetAllVouchersQuery();

  if (isError || !data?.status || !Array.isArray(data.data)) {
    return null;
  }

  return countActiveVouchers(data.data);
};

/**
 * Preload banner and menu icons.
 * @returns {boolean} - True while images are loading
 */
export const useDashboardAssetLoading = (): boolean => {
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const sources = [DASHBOARD_BANNER, ...DASHBOARD_MENU_ITEMS.map((item) => item.icon)];
    let loadedCount = 0;

    /**
     * Mark one image as settled and finish when all are.
     * @returns {void}
     */
    const handleSettled = (): void => {
      loadedCount += 1;

      if (loadedCount >= sources.length && isMounted) {
        setIsLoading(false);
      }
    };

    sources.forEach((source) => {
      const image = new Image();

      image.src = source;

      if (image.complete) {
        handleSettled();

        return;
      }

      image.onload = handleSettled;
      image.onerror = handleSettled;
    });

    return (): void => {
      isMounted = false;
    };
  }, []);

  return isLoading;
};

/**
 * Load rental orders and derive the seven-day chart.
 * @returns {DashboardOrderState} - Loading flag, error flag and chart data
 */
export const useDashboardOrders = (): DashboardOrderState => {
  const { data, isLoading, isFetching, isError } = useGetRentalOrdersQuery(DASHBOARD_ORDER_QUERY);

  if (isLoading || isFetching) {
    return { isLoading: true, isError: false, chartData: [] };
  }

  if (isError || !data?.status || !Array.isArray(data.data)) {
    return { isLoading: false, isError: true, chartData: [] };
  }

  return { isLoading: false, isError: false, chartData: buildOrderChartData(data.data, new Date()) };
};

/**
 * Hold the selected date range and revenue granularity.
 * @returns {DashboardFilterState} - Filter values and setters
 */
export const useDashboardFilters = (): DashboardFilterState => {
  const [dateRange, setDateRange] = useState<DashboardDateRange>(() => getMonthRange(new Date()));
  const [revenuePeriod, setRevenuePeriod] = useState<DashboardRevenuePeriod>("monthly");

  /**
   * Apply a new date range.
   * @param {DashboardDateRange} range - Selected range
   * @returns {void}
   */
  const handleDateRangeChange = useCallback((range: DashboardDateRange): void => {
    setDateRange(range);
  }, []);

  /**
   * Apply a new revenue granularity.
   * @param {DashboardRevenuePeriod} period - Selected granularity
   * @returns {void}
   */
  const handleRevenuePeriodChange = useCallback((period: DashboardRevenuePeriod): void => {
    setRevenuePeriod(period);
  }, []);

  return { dateRange, revenuePeriod, onDateRangeChange: handleDateRangeChange, onRevenuePeriodChange: handleRevenuePeriodChange };
};

/**
 * Compute equipment utilization from rental orders, returns and item stocks (no dashboard endpoint covers it).
 * @param {DashboardDateRange} dateRange - Selected date range
 * @returns {DashboardUtilizationState} - Loading flag, error flag and utilization rows
 */
export const useDashboardUtilization = (dateRange: DashboardDateRange): DashboardUtilizationState => {
  const orderQuery = useGetRentalOrdersQuery(DASHBOARD_ORDER_QUERY);
  const returnQuery = useGetRentalReturnsPagedQuery(DASHBOARD_RETURN_QUERY);
  const itemQuery = useGetAllItemsQuery();
  const orderList = useMemo(() => parseOrderList(orderQuery.data), [orderQuery.data]);
  const utilization = useMemo(
    () => buildUtilization(normalizeOrders(orderList.data, parseReturnList(returnQuery.data)), parseItemStocks(itemQuery.data), dateRange),
    [orderList, returnQuery.data, itemQuery.data, dateRange],
  );

  return {
    isLoading: orderQuery.isLoading || returnQuery.isLoading || itemQuery.isLoading,
    isError: orderQuery.isError || returnQuery.isError || itemQuery.isError,
    utilization,
  };
};

/**
 * Load every dashboard endpoint and parse the responses; a failed or unreadable one is flagged.
 * @param {DashboardDateRange} dateRange - Selected date range
 * @param {DashboardRevenuePeriod} revenuePeriod - Revenue chart granularity
 * @returns {DashboardEndpointState} - Loading flag, error flag per endpoint and parsed responses
 */
export const useDashboardEndpoints = (dateRange: DashboardDateRange, revenuePeriod: DashboardRevenuePeriod): DashboardEndpointState => {
  const rangeParams = useMemo(() => toRangeParams(dateRange), [dateRange]);
  const revenueParams = useMemo(() => getRevenueParams(dateRange, revenuePeriod), [dateRange, revenuePeriod]);
  const overviewQuery = useGetDashboardOverviewQuery(rangeParams);
  const revenueQuery = useGetDashboardRevenueTrendQuery(revenueParams);
  const statusQuery = useGetDashboardRentalStatusQuery(rangeParams);
  const monthlyQuery = useGetDashboardOrdersPerMonthQuery({ year: Number(dateRange.endDate.slice(0, 4)) });
  const equipmentQuery = useGetDashboardTopEquipmentQuery({ ...rangeParams, limit: DASHBOARD_RANK_LIMIT });
  const returnsQuery = useGetDashboardUpcomingReturnsQuery({ ...rangeParams, limit: DASHBOARD_UPCOMING_RETURN_LIMIT });
  const queries = [overviewQuery, revenueQuery, statusQuery, monthlyQuery, equipmentQuery, returnsQuery];
  const responses = useMemo((): DashboardResponses => ({
    overview: parseResponse(DashboardOverviewResponseSchema, overviewQuery.data),
    revenueTrend: parseResponse(DashboardRevenueTrendResponseSchema, revenueQuery.data),
    rentalStatus: parseResponse(DashboardRentalStatusResponseSchema, statusQuery.data),
    ordersPerMonth: parseResponse(DashboardOrdersPerMonthResponseSchema, monthlyQuery.data),
    topEquipment: parseResponse(DashboardTopEquipmentResponseSchema, equipmentQuery.data),
    upcomingReturns: parseResponse(DashboardUpcomingReturnsResponseSchema, returnsQuery.data),
  }), [overviewQuery.data, revenueQuery.data, statusQuery.data, monthlyQuery.data, equipmentQuery.data, returnsQuery.data]);
  const errors: DashboardEndpointErrors = {
    overview: overviewQuery.isError || !responses.overview.status,
    revenueTrend: revenueQuery.isError || !responses.revenueTrend.status,
    rentalStatus: statusQuery.isError || !responses.rentalStatus.status,
    ordersPerMonth: monthlyQuery.isError || !responses.ordersPerMonth.status,
    topEquipment: equipmentQuery.isError || !responses.topEquipment.status,
    upcomingReturns: returnsQuery.isError || !responses.upcomingReturns.status,
  };

  return { isLoading: queries.some((query) => query.isLoading), errors, responses };
};

/**
 * Load the dashboard endpoints and map them to the desktop analytics.
 * @param {DashboardDateRange} dateRange - Selected date range
 * @param {DashboardRevenuePeriod} revenuePeriod - Revenue chart granularity
 * @returns {DashboardAnalyticsState} - Loading flag, error flag and analytics
 */
export const useDashboardAnalytics = (dateRange: DashboardDateRange, revenuePeriod: DashboardRevenuePeriod): DashboardAnalyticsState => {
  const endpoints = useDashboardEndpoints(dateRange, revenuePeriod);
  const { isLoading: isUtilizationLoading, isError: isUtilizationError, utilization } = useDashboardUtilization(dateRange);
  const analytics = useMemo(
    () => buildDashboardAnalytics({ responses: endpoints.responses, utilization, range: dateRange }),
    [endpoints.responses, utilization, dateRange],
  );

  return { isLoading: endpoints.isLoading || isUtilizationLoading, errors: { ...endpoints.errors, utilization: isUtilizationError }, analytics };
};

/**
 * Read the signed-in user for the dashboard header.
 * @returns {DashboardProfile} - Name, role and initials
 */
export const useDashboardProfile = (): DashboardProfile => useMemo(() => {
  const name = getUsername() || DASHBOARD_DEFAULT_USER_NAME;

  return { name, role: getRoleLabel(getAccessTokenRoles()), initials: getInitials(name) };
}, []);
