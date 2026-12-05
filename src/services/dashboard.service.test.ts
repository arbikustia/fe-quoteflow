import ENDPOINT from "@/constants/endpoint.constant";

import { dashboardService } from "./dashboard.service";

describe("dashboardService", (): void => {
  it.each([
    ["getDashboardOverview", "/api/dashboard/overview"],
    ["getDashboardRevenueTrend", "/api/dashboard/revenue-trend"],
    ["getDashboardRentalStatus", "/api/dashboard/rental-status"],
    ["getDashboardOrdersPerMonth", "/api/dashboard/orders-per-month"],
    ["getDashboardTopEquipment", "/api/dashboard/top-equipment"],
    ["getDashboardUpcomingReturns", "/api/dashboard/upcoming-returns"],
  ] as const)("should configure the %s endpoint", (name, url): void => {
    expect(dashboardService.endpoints[name]).toBeDefined();
    expect(Object.values(ENDPOINT.DASHBOARD)).toContain(url);
  });
});
