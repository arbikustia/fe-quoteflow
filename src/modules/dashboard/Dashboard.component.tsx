import type { ReactElement } from "react";

import { DASHBOARD_BANNER } from "./Dashboard.config";
import { renderDashboardSkeleton, renderDesktopHeader, renderKpiCards, renderMenuIcon, renderMobileOrderChart, renderMonthlyOrdersCard, renderRevenueCard, renderStatusCard, renderTopEquipmentCard, renderUpcomingReturnsCard, renderUtilizationCard, renderVoucherBanner } from "./Dashboard.helper";
import type { DashboardMenuItem, DashboardProps } from "./Dashboard.type";

import ResponsiveLayout from "@/app/shared/ResponsiveLayout";

/**
 * Render the desktop dashboard: KPIs, revenue, status, orders, equipment and upcoming returns.
 * @param {DashboardProps} props - Dashboard props
 * @returns {ReactElement} - Desktop section
 */
export const _renderDesktop = (props: DashboardProps): ReactElement => {
  const { analyticsState, filter, profile, onNavigate } = props;

  return (
    <section className="hidden min-h-full bg-background-page lg:block">
      {renderDesktopHeader(filter, profile, analyticsState.analytics.kpis.overdueReturns.value, onNavigate)}
      {renderKpiCards(analyticsState)}
      <div className="mt-4 grid grid-cols-[minmax(0,1.73fr)_minmax(0,1fr)] gap-4">
        {renderRevenueCard(analyticsState, filter)}
        {renderStatusCard(analyticsState)}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4">
        {renderMonthlyOrdersCard(analyticsState)}
        {renderTopEquipmentCard(analyticsState)}
        {renderUtilizationCard(analyticsState)}
      </div>
      <div className="mt-4">{renderUpcomingReturnsCard(analyticsState, onNavigate)}</div>
    </section>
  );
};

/**
 * Render one mobile menu tile.
 * @param {DashboardMenuItem} item - Menu item
 * @param {(item: DashboardMenuItem) => void} onSelect - Called with the item when pressed
 * @returns {ReactElement} - Menu button
 */
export const _renderMenuItem = (item: DashboardMenuItem, onSelect: (item: DashboardMenuItem) => void): ReactElement => (
  <button
    key={item.label}
    type="button"
    onClick={(): void => onSelect(item)}
    className="flex flex-col items-center gap-1.5 focus:outline-none"
    aria-label={`Open ${item.label}`}
  >
    <div className={`relative flex h-24 w-24 items-center justify-center rounded-3xl border border-border-default ${item.backgroundClassName} transition-transform active:scale-95`}>
      {renderMenuIcon(item)}
    </div>
    <span className="text-base font-medium text-text-primary text-center leading-tight">{item.label}</span>
  </button>
);

/**
 * Render the mobile dashboard (banner, menu, voucher, chart).
 * @param {DashboardProps} props - Dashboard props
 * @returns {ReactElement} - Mobile block
 */
export const _renderMobile = (props: DashboardProps): ReactElement => {
  const { menuItems, voucherCount, orderState, onNavigate } = props;

  return (
    <div className="-m-4 pb-28 lg:hidden">
      <div className="relative h-64 w-full overflow-hidden">
        <img src={DASHBOARD_BANNER} alt="" className="h-full w-full object-cover" aria-hidden="true" />
      </div>

      <div className="relative -mt-10 px-4 sm:px-6">
        <div className="rounded-2xl border border-border-default bg-background-surface p-4 shadow-medium">
          <div className="grid grid-cols-4 gap-x-2 gap-y-6">
            {menuItems.map((item) => _renderMenuItem(item, (selected): void => onNavigate(selected.route)))}
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-10">
        <div className="px-4 sm:px-6">{renderVoucherBanner(voucherCount, onNavigate)}</div>
        <div className="space-y-8 px-4 sm:px-6">
          <section>
            <h2 className="mb-4 text-xl font-bold text-text-primary">Rental order performance</h2>
            {renderMobileOrderChart(orderState)}
          </section>
        </div>
      </div>
    </div>
  );
};

/**
 * Render the dashboard page.
 * @param {DashboardProps} props - Dashboard props
 * @returns {ReactElement} - Dashboard page
 */
const DashboardComponent = (props: DashboardProps): ReactElement => {
  if (props.isLoading) {
    return <ResponsiveLayout showMobileHeader={false}>{renderDashboardSkeleton(props.menuItems)}</ResponsiveLayout>;
  }

  return (
    <ResponsiveLayout showMobileHeader={false}>
      {_renderDesktop(props)}
      {_renderMobile(props)}
    </ResponsiveLayout>
  );
};

export default DashboardComponent;
