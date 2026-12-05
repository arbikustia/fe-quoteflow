import type * as React from "react";

import test from "@/libs/unit-test";

import DashboardComponent from "./Dashboard.component";
import { DASHBOARD_MENU_ITEMS } from "./Dashboard.config";
import type { DashboardProps } from "./Dashboard.type";

import { MOCK_DASHBOARD_ANALYTICS_STATE, MOCK_DASHBOARD_FILTER, MOCK_DASHBOARD_PROFILE } from "@/fixture/dashboard";

jest.mock("@/app/shared/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }): React.ReactElement => <div>{children}</div>,
}));

const baseProps: DashboardProps = {
  isLoading: false,
  voucherCount: 3,
  menuItems: DASHBOARD_MENU_ITEMS,
  orderState: { isLoading: false, isError: false, chartData: [{ label: "12 Nov", count: 1 }, { label: "13 Nov", count: 2 }] },
  analyticsState: MOCK_DASHBOARD_ANALYTICS_STATE,
  filter: MOCK_DASHBOARD_FILTER,
  profile: MOCK_DASHBOARD_PROFILE,
  onNavigate: jest.fn(),
};

describe("DashboardComponent snapshot", (): void => {
  test.assertSnapshots(DashboardComponent, [
    { props: baseProps, desc: "should render the loaded dashboard" },
    { props: { ...baseProps, isLoading: true }, desc: "should render the loading skeleton" },
    { props: { ...baseProps, analyticsState: { ...MOCK_DASHBOARD_ANALYTICS_STATE, isLoading: true } }, desc: "should render the desktop analytics loading state" },
    { props: { ...baseProps, analyticsState: { ...MOCK_DASHBOARD_ANALYTICS_STATE, errors: { overview: true, revenueTrend: true, rentalStatus: true, ordersPerMonth: true, topEquipment: true, upcomingReturns: true, utilization: true } } }, desc: "should render the desktop analytics error state" },
    { props: { ...baseProps, voucherCount: null, orderState: { isLoading: false, isError: true, chartData: [] } }, desc: "should render the chart error state" },
  ]);
});
