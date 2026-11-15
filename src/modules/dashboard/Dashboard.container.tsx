import type { ReactElement } from "react";

import DashboardComponent from "./Dashboard.component";
import { useDashboardAnalytics, useDashboardAssetLoading, useDashboardFilters, useDashboardMenuItems, useDashboardNavigation, useDashboardOrders, useDashboardProfile, useDashboardVoucherCount } from "./Dashboard.hook";

/**
 * Render the dashboard container.
 * @returns {ReactElement} - Dashboard page
 */
const DashboardContainer = (): ReactElement => {
  const { navigateTo } = useDashboardNavigation();
  const isAssetLoading = useDashboardAssetLoading();
  const voucherCount = useDashboardVoucherCount();
  const menuItems = useDashboardMenuItems();
  const orderState = useDashboardOrders();
  const filter = useDashboardFilters();
  const analyticsState = useDashboardAnalytics(filter.dateRange, filter.revenuePeriod);
  const profile = useDashboardProfile();

  return (
    <DashboardComponent
      isLoading={isAssetLoading}
      voucherCount={voucherCount}
      menuItems={menuItems}
      orderState={orderState}
      analyticsState={analyticsState}
      filter={filter}
      profile={profile}
      onNavigate={navigateTo}
    />
  );
};

export default DashboardContainer;
