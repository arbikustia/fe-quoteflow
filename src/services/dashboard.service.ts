import { apiRtkClient } from "@/libs/ApiRtkServices/apiRtkClient";

import ENDPOINT from "@/constants/endpoint.constant";

import type { DashboardLimitParams, DashboardOrdersPerMonthResponseInput, DashboardOverviewResponseInput, DashboardRangeParams, DashboardRentalStatusResponseInput, DashboardRevenueParams, DashboardRevenueTrendResponseInput, DashboardTopEquipmentResponseInput, DashboardUpcomingReturnsResponseInput, DashboardYearParams } from "@/modules/dashboard/Dashboard.type";

const DASHBOARD_TAG = "Dashboard";

/** Figures change with orders, payments and returns, so never reuse them on the next visit. */
const DASHBOARD_CACHE_SECONDS = 0;

export const dashboardService = apiRtkClient.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query<DashboardOverviewResponseInput, DashboardRangeParams>({
      query: (params) => ({ url: ENDPOINT.DASHBOARD.OVERVIEW, method: "GET", params }),
      providesTags: [DASHBOARD_TAG],
      keepUnusedDataFor: DASHBOARD_CACHE_SECONDS,
    }),
    getDashboardRevenueTrend: builder.query<DashboardRevenueTrendResponseInput, DashboardRevenueParams>({
      query: (params) => ({ url: ENDPOINT.DASHBOARD.REVENUE_TREND, method: "GET", params }),
      providesTags: [DASHBOARD_TAG],
      keepUnusedDataFor: DASHBOARD_CACHE_SECONDS,
    }),
    getDashboardRentalStatus: builder.query<DashboardRentalStatusResponseInput, DashboardRangeParams>({
      query: (params) => ({ url: ENDPOINT.DASHBOARD.RENTAL_STATUS, method: "GET", params }),
      providesTags: [DASHBOARD_TAG],
      keepUnusedDataFor: DASHBOARD_CACHE_SECONDS,
    }),
    getDashboardOrdersPerMonth: builder.query<DashboardOrdersPerMonthResponseInput, DashboardYearParams>({
      query: (params) => ({ url: ENDPOINT.DASHBOARD.ORDERS_PER_MONTH, method: "GET", params }),
      providesTags: [DASHBOARD_TAG],
      keepUnusedDataFor: DASHBOARD_CACHE_SECONDS,
    }),
    getDashboardTopEquipment: builder.query<DashboardTopEquipmentResponseInput, DashboardLimitParams>({
      query: (params) => ({ url: ENDPOINT.DASHBOARD.TOP_EQUIPMENT, method: "GET", params }),
      providesTags: [DASHBOARD_TAG],
      keepUnusedDataFor: DASHBOARD_CACHE_SECONDS,
    }),
    getDashboardUpcomingReturns: builder.query<DashboardUpcomingReturnsResponseInput, DashboardLimitParams>({
      query: (params) => ({ url: ENDPOINT.DASHBOARD.UPCOMING_RETURNS, method: "GET", params }),
      providesTags: [DASHBOARD_TAG],
      keepUnusedDataFor: DASHBOARD_CACHE_SECONDS,
    }),
  }),
  overrideExisting: false,
});

export const { useGetDashboardOverviewQuery, useGetDashboardRevenueTrendQuery, useGetDashboardRentalStatusQuery, useGetDashboardOrdersPerMonthQuery, useGetDashboardTopEquipmentQuery, useGetDashboardUpcomingReturnsQuery } = dashboardService;
