import type * as React from "react";

import { fireEvent, render, screen } from "@/libs/unit-test";

import DashboardComponent, { _renderDesktop, _renderMenuItem, _renderMobile } from "./Dashboard.component";
import { DASHBOARD_MENU_ITEMS } from "./Dashboard.config";
import type { DashboardProps } from "./Dashboard.type";

import { MOCK_DASHBOARD_ANALYTICS_STATE, MOCK_DASHBOARD_FILTER, MOCK_DASHBOARD_PROFILE } from "@/fixture/dashboard";

jest.mock("@/app/shared/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }): React.ReactElement => <div>{children}</div>,
}));

const props: DashboardProps = {
  isLoading: false,
  voucherCount: 3,
  menuItems: DASHBOARD_MENU_ITEMS,
  orderState: { isLoading: false, isError: false, chartData: [{ label: "12 Nov", count: 1 }, { label: "13 Nov", count: 2 }] },
  analyticsState: MOCK_DASHBOARD_ANALYTICS_STATE,
  filter: MOCK_DASHBOARD_FILTER,
  profile: MOCK_DASHBOARD_PROFILE,
  onNavigate: jest.fn(),
};

describe("DashboardComponent", (): void => {
  beforeEach((): void => {
    jest.clearAllMocks();
  });

  it("should render the skeleton while loading", (): void => {
    render(<DashboardComponent {...props} isLoading />);

    expect(screen.getAllByRole("status", { name: "Loading dashboard" })).toHaveLength(2);
  });

  it("should render every desktop section", (): void => {
    render(_renderDesktop(props));

    ["Total Revenue", "Total Orders", "Active Rentals", "Overdue Returns", "Revenue Overview", "Rental Status", "Rental Orders per Month", "Top Rented Equipment", "Equipment Utilization", "Upcoming Returns"]
      .forEach((title) => expect(screen.getByText(title)).not.toBeNull());
    expect(screen.getByText("Rp 45.800.000")).not.toBeNull();
    expect(screen.getByText("ORD-02641")).not.toBeNull();
  });

  it("should switch the revenue period and navigate from the desktop header and table", (): void => {
    const onRevenuePeriodChange = jest.fn();

    render(_renderDesktop({ ...props, filter: { ...props.filter, onRevenuePeriodChange } }));

    fireEvent.click(screen.getByRole("tab", { name: "Mingguan" }));
    fireEvent.click(screen.getByRole("button", { name: "Lihat Semua" }));
    fireEvent.click(screen.getByRole("button", { name: "Buka profil" }));
    fireEvent.click(screen.getByRole("button", { name: "3 pengembalian terlambat" }));
    fireEvent.click(screen.getByRole("button", { name: "Buka pengembalian ORD-02641" }));

    expect(onRevenuePeriodChange).toHaveBeenCalledWith("weekly");
    expect(props.onNavigate).toHaveBeenCalledWith("/profile");
    expect(props.onNavigate).toHaveBeenCalledWith("/item-return");
    expect(props.onNavigate).toHaveBeenCalledTimes(4);
  });

  it("should call onSelect with the item when a menu tile is pressed", (): void => {
    const onSelect = jest.fn();

    render(_renderMenuItem(DASHBOARD_MENU_ITEMS[0], onSelect));
    fireEvent.click(screen.getByRole("button", { name: "Open Create Order" }));

    expect(onSelect).toHaveBeenCalledWith(DASHBOARD_MENU_ITEMS[0]);
  });

  it("should navigate to the item route from the mobile menu", (): void => {
    render(_renderMobile(props));
    fireEvent.click(screen.getByRole("button", { name: "Open Mail" }));

    expect(props.onNavigate).toHaveBeenCalledWith("/mail");
  });

  it("should render desktop and mobile blocks when loaded", (): void => {
    render(<DashboardComponent {...props} />);

    expect(screen.getByText("Dashboard")).not.toBeNull();
    expect(screen.getByText("Bikin Customer Puas Maksimal dengan 3 Voucher Aktif")).not.toBeNull();
  });
});
