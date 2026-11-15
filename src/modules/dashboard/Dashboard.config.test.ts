import { DASHBOARD_MENU_ITEMS, DASHBOARD_REVENUE_PERIODS, DASHBOARD_STATUS_CONFIG, DASHBOARD_STATUS_ORDER } from "./Dashboard.config";

describe("Dashboard.config", (): void => {
  it("should include Mail navigation in the mobile menu", (): void => {
    expect(DASHBOARD_MENU_ITEMS).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: "Mail", route: "/mail" })]),
    );
  });

  it("should define the four revenue periods in order", (): void => {
    expect(DASHBOARD_REVENUE_PERIODS.map((period) => period.label)).toEqual(["Harian", "Mingguan", "Bulanan", "Tahunan"]);
  });

  it("should configure every rental status", (): void => {
    expect(DASHBOARD_STATUS_ORDER.map((status) => DASHBOARD_STATUS_CONFIG[status].label)).toEqual(["Completed", "Ongoing", "Confirmed", "Cancelled"]);
  });
});
