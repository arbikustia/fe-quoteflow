import type * as React from "react";

import { render, screen } from "@/libs/unit-test";

import DashboardContainer from "./Dashboard.container";
import type { DashboardAnalyticsState, DashboardFilterState, DashboardProfile } from "./Dashboard.type";

import type * as DashboardFixture from "@/fixture/dashboard";

jest.mock("./Dashboard.hook", () => ({
  useDashboardNavigation: (): { navigateTo: jest.Mock } => ({ navigateTo: jest.fn() }),
  useDashboardAssetLoading: (): boolean => false,
  useDashboardVoucherCount: (): number => 2,
  useDashboardMenuItems: (): never[] => [],
  useDashboardFilters: (): DashboardFilterState => jest.requireActual<typeof DashboardFixture>("@/fixture/dashboard").MOCK_DASHBOARD_FILTER,
  useDashboardAnalytics: (): DashboardAnalyticsState => jest.requireActual<typeof DashboardFixture>("@/fixture/dashboard").MOCK_DASHBOARD_ANALYTICS_STATE,
  useDashboardProfile: (): DashboardProfile => jest.requireActual<typeof DashboardFixture>("@/fixture/dashboard").MOCK_DASHBOARD_PROFILE,
  useDashboardOrders: (): { isLoading: boolean; isError: boolean; chartData: never[] } => ({ isLoading: false, isError: false, chartData: [] }),
}));
jest.mock("./Dashboard.component", () => ({
  __esModule: true,
  default: (props: { voucherCount: number }): React.ReactElement => <div>vouchers {props.voucherCount}</div>,
}));

describe("DashboardContainer", (): void => {
  it("should map hook state to the component props", (): void => {
    render(<DashboardContainer />);

    expect(screen.getByText("vouchers 2")).not.toBeNull();
  });
});
