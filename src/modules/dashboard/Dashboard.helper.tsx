import type { MouseEvent, ReactElement, ReactNode } from "react";
import { GiDrumKit, GiGuitar, GiGuitarBassHead, GiMicrophone, GiPianoKeys, GiSpeaker } from "react-icons/gi";
import { LuArrowDown, LuArrowRight, LuArrowUp, LuBell, LuBoxes, LuCalendar, LuCalendarDays, LuChartColumn, LuChartPie, LuChevronDown, LuEllipsis, LuHandCoins, LuLayers, LuPackage, LuShoppingCart, LuTriangleAlert, LuTrophy } from "react-icons/lu";
import { DatePicker } from "antd";
import dayjs from "dayjs";

import { DASHBOARD_CARD_LABELS, DASHBOARD_CHART_TICKS, DASHBOARD_DATE_FORMAT, DASHBOARD_RANGE_FORMAT, DASHBOARD_RETURN_STATUS_CONFIG, DASHBOARD_REVENUE_PERIODS, DASHBOARD_STATUS_CONFIG, DASHBOARD_TONE_CONFIG } from "./Dashboard.config";
import type { DashboardAnalyticsState, DashboardCardSource, DashboardChartDatum, DashboardChartPoint, DashboardDateRange, DashboardEquipmentIconKey, DashboardEquipmentRank, DashboardEquipmentUsage, DashboardFilterState, DashboardKpiCardConfig, DashboardMenuItem, DashboardOrderState, DashboardPickerValue, DashboardProfile, DashboardRoute, DashboardSeriesPoint, DashboardStatusSlice, DashboardTone, DashboardUpcomingReturn } from "./Dashboard.type";
import { compressSeries, formatChange, formatCompactRupiah, formatNumber, formatRupiah, getChartPoints, getDonutSegments, getEquipmentIconKey, getNiceScale, summarizeChart, toAreaPath, toPolylinePoints } from "./Dashboard.util";

/**
 * Render the icon of a mobile menu item.
 * @param {DashboardMenuItem} item - Menu item
 * @returns {ReactElement} - Menu icon
 */
export const renderMenuIcon = (item: DashboardMenuItem): ReactElement => (
  <img src={item.icon} alt="" className="absolute -top-3 h-28 w-28 object-contain" aria-hidden="true" />
);

/**
 * Format a count with the Indonesian locale.
 * @param {number} count - Count
 * @returns {string} - Formatted count
 */
export const formatCount = (count: number): string => count.toLocaleString("id-ID");

/**
 * Render the mobile rental-order chart or its loading / error state.
 * @param {DashboardOrderState} orderState - Rental-order chart state
 * @returns {ReactElement} - Chart or explicit data state
 */
export const renderMobileOrderChart = (orderState: DashboardOrderState): ReactElement => {
  if (orderState.isLoading) {
    return <div className="h-48 animate-pulse rounded-xl bg-background-subtle" role="status" aria-label="Loading rental order chart" />;
  }

  if (orderState.isError) {
    return <p className="rounded-xl border border-danger bg-danger-subtle px-4 py-3 text-sm text-danger-strong">Rental order performance unavailable.</p>;
  }

  const { maxCount, totalOrders } = summarizeChart(orderState.chartData);

  return (
    <div className="rounded-xl border border-border-default bg-background-surface p-4">
      <p className="text-sm text-text-secondary">Rental orders created in the last 7 days</p>
      <p className="mt-1 tabular-nums text-xl font-semibold text-text-primary">{formatCount(totalOrders)} orders</p>
      <div className="mt-5 grid h-40 grid-cols-7 items-end gap-2 border-b border-border-strong" role="img" aria-label={`${formatCount(totalOrders)} rental orders created in the last 7 days`}>
        {orderState.chartData.map((datum: DashboardChartDatum) => (
          <div key={datum.label} className="flex h-full min-w-0 flex-col items-center justify-end">
            <span className="mb-1 text-xs font-semibold tabular-nums text-text-primary">{datum.count}</span>
            <div className="w-full rounded-t-md bg-action-primary" style={{ height: datum.count > 0 ? `${Math.max((datum.count / maxCount) * 100, 8)}%` : "4px" }} />
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-2">
        {orderState.chartData.map((datum: DashboardChartDatum) => <span key={datum.label} className="text-center text-[10px] text-text-tertiary">{datum.label}</span>)}
      </div>
    </div>
  );
};

/**
 * Render the decorative coupon ticket on the left of the voucher banner.
 * @returns {ReactElement} - Ticket illustration
 */
const _renderLeftTicket = (): ReactElement => (
  <div className="pointer-events-none relative z-10 shrink-0 -rotate-12 transition-transform duration-300 group-hover:-rotate-6" aria-hidden="true">
    <svg width="68" height="52" viewBox="0 0 68 52" fill="none" className="h-10 w-12 drop-shadow-md sm:h-12 sm:w-16">
      <rect x="2" y="2" width="64" height="48" rx="8" fill="#133E1A" />
      <circle cx="2" cy="26" r="6" fill="#8BE328" className="dark:fill-[#173814]" />
      <circle cx="66" cy="26" r="6" fill="#DCF87D" className="dark:fill-[#265320]" />
      <line x1="22" y1="6" x2="22" y2="46" stroke="#A3E635" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="44" cy="20" r="3.5" fill="#FFFFFF" />
      <circle cx="44" cy="32" r="3.5" fill="#FFFFFF" />
      <line x1="36" y1="34" x2="52" y2="18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  </div>
);

/**
 * Render the decorative coupon ticket on the right of the voucher banner.
 * @returns {ReactElement} - Ticket illustration
 */
const _renderRightTicket = (): ReactElement => (
  <div className="pointer-events-none relative z-10 shrink-0 rotate-12 transition-transform duration-300 group-hover:rotate-6" aria-hidden="true">
    <svg width="68" height="52" viewBox="0 0 68 52" fill="none" className="h-10 w-12 drop-shadow-md sm:h-12 sm:w-16">
      <rect x="2" y="2" width="64" height="48" rx="8" fill="#133E1A" />
      <circle cx="2" cy="26" r="6" fill="#DCF87D" className="dark:fill-[#265320]" />
      <circle cx="66" cy="26" r="6" fill="#8BE328" className="dark:fill-[#173814]" />
      <line x1="46" y1="6" x2="46" y2="46" stroke="#A3E635" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="24" cy="20" r="3.5" fill="#FFFFFF" />
      <circle cx="24" cy="32" r="3.5" fill="#FFFFFF" />
      <line x1="16" y1="34" x2="32" y2="18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  </div>
);

/**
 * Render the promotional voucher banner.
 * @param {number | null} voucherCount - Active voucher count, null when unavailable
 * @param {(route: DashboardRoute) => void} onNavigate - Navigation handler
 * @returns {ReactElement} - Promotional banner
 */
export const renderVoucherBanner = (voucherCount: number | null, onNavigate: (route: DashboardRoute) => void): ReactElement => {
  /**
   * Open the voucher page.
   * @returns {void}
   */
  const handleClick = (): void => {
    onNavigate("/master-voucher");
  };
  const headline = voucherCount === null
    ? "Bikin Customer Puas Maksimal dengan Voucher Pilihan"
    : `Bikin Customer Puas Maksimal dengan ${voucherCount} Voucher Aktif`;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Lihat voucher promo"
      className="group relative flex min-h-28 w-full cursor-pointer items-center justify-between overflow-hidden rounded-3xl border border-[#74C919]/40 bg-gradient-to-r from-[#8BE328] via-[#DCF87D] to-[#8BE328] px-4 py-4 text-center shadow-sm transition-all duration-300 hover:shadow-md hover:brightness-105 active:scale-[0.99] sm:min-h-32 sm:px-8 sm:py-5 dark:border-lime-500/30 dark:from-[#173814] dark:via-[#265320] dark:to-[#173814]"
    >
      <div className="pointer-events-none absolute -left-6 -top-6 h-28 w-28 rounded-full bg-[#B8F042]/50 blur-md dark:bg-lime-500/20" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-6 -right-6 h-28 w-28 rounded-full bg-[#B8F042]/50 blur-md dark:bg-lime-500/20" aria-hidden="true" />

      {_renderLeftTicket()}

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 sm:px-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#123816] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#D9F99D] shadow-xs sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635] animate-pulse" />
          Promo Voucher
        </div>
        <h3 className="mt-1.5 text-base font-extrabold tracking-tight text-[#0A260F] sm:text-xl md:text-2xl dark:text-lime-100">
          {headline}
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-[#1B4320] sm:text-sm dark:text-lime-200/90">
          Berikan ekstra kepuasan lewat penawaran sewa yang lebih berkesan.
        </p>
      </div>

      {_renderRightTicket()}
    </button>
  );
};

/**
 * Render one desktop skeleton card.
 * @param {string} className - Size classes
 * @returns {ReactElement} - Placeholder card
 */
const _renderSkeletonCard = (className: string): ReactElement => (
  <div className={`animate-pulse rounded-2xl border border-border-default bg-background-surface p-5 ${className}`}>
    <div className="h-4 w-32 rounded bg-background-subtle" />
    <div className="mt-2 h-3 w-48 rounded bg-background-subtle" />
  </div>
);

/**
 * Render the desktop loading skeleton.
 * @param {DashboardMenuItem[]} menuItems - Menu items, first four become KPI placeholders
 * @returns {ReactElement} - Desktop skeleton
 */
const _renderDesktopSkeleton = (menuItems: DashboardMenuItem[]): ReactElement => (
  <section className="hidden min-h-full bg-background-page lg:block" role="status" aria-label="Loading dashboard">
    <header className="mb-6 flex items-start justify-between gap-6">
      <div className="space-y-2">
        <div className="h-9 w-48 animate-pulse rounded bg-background-subtle" />
        <div className="h-4 w-64 animate-pulse rounded bg-background-subtle" />
      </div>
      <div className="h-11 w-96 animate-pulse rounded-xl bg-background-subtle" />
    </header>
    <div className="grid grid-cols-4 gap-4">
      {menuItems.slice(0, 4).map((item) => <div key={item.label}>{_renderSkeletonCard("h-28")}</div>)}
    </div>
    <div className="mt-4 grid grid-cols-[minmax(0,1.73fr)_minmax(0,1fr)] gap-4">
      {_renderSkeletonCard("h-80")}
      {_renderSkeletonCard("h-80")}
    </div>
    <div className="mt-4 grid grid-cols-3 gap-4">
      {_renderSkeletonCard("h-72")}
      {_renderSkeletonCard("h-72")}
      {_renderSkeletonCard("h-72")}
    </div>
    <div className="mt-4">{_renderSkeletonCard("h-56")}</div>
  </section>
);

/**
 * Render the mobile loading skeleton.
 * @param {DashboardMenuItem[]} menuItems - Menu items, one placeholder tile each
 * @returns {ReactElement} - Mobile skeleton
 */
const _renderMobileSkeleton = (menuItems: DashboardMenuItem[]): ReactElement => (
  <div className="-m-4 pb-10 lg:hidden" role="status" aria-label="Loading dashboard">
    <div className="h-64 w-full animate-pulse bg-background-subtle" />
    <div className="relative -mt-10 px-4 sm:px-6">
      <div className="rounded-2xl border border-border-default bg-background-surface p-4 shadow-medium">
        <div className="grid grid-cols-4 gap-x-2 gap-y-6">
          {menuItems.map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1.5">
              <div className="h-24 w-24 animate-pulse rounded-3xl bg-background-subtle" />
              <div className="h-5 w-16 animate-pulse rounded-md bg-background-subtle" />
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="mt-10 px-4 sm:px-6"><div className="h-28 w-full animate-pulse rounded-2xl bg-background-subtle" /></div>
    <div className="mt-10 px-4 sm:px-6">
      <div className="mb-3 flex items-center justify-between"><div className="h-6 w-40 animate-pulse rounded-md bg-background-subtle" /><div className="h-5 w-20 animate-pulse rounded-md bg-background-subtle" /></div>
      <div className="no-scrollbar flex gap-4 overflow-hidden pb-2">
        <div className="h-48 w-[85%] shrink-0 animate-pulse rounded-2xl bg-background-subtle" />
        <div className="h-48 w-[85%] shrink-0 animate-pulse rounded-2xl bg-background-subtle" />
        <div className="h-48 w-[85%] shrink-0 animate-pulse rounded-2xl bg-background-subtle" />
      </div>
    </div>
  </div>
);

/**
 * Render the full-page loading skeleton for desktop and mobile.
 * @param {DashboardMenuItem[]} menuItems - Menu items, one placeholder tile each
 * @returns {ReactElement} - Skeleton
 */
export const renderDashboardSkeleton = (menuItems: DashboardMenuItem[]): ReactElement => (
  <>
    {_renderDesktopSkeleton(menuItems)}
    {_renderMobileSkeleton(menuItems)}
  </>
);

const { RangePicker } = DatePicker;

const CARD_CLASS = "min-w-0 rounded-2xl border border-border-default bg-background-surface p-4 shadow-sm xl:p-5";

const LINE_PADDING = 3;

const DONUT_RADIUS = 15.9155;

const DONUT_GAP = 0.8;

const MAX_X_LABELS = 12;

const SPARKLINE_POINTS = 8;

const EQUIPMENT_ICONS: Record<DashboardEquipmentIconKey, ReactElement> = {
  drum: <GiDrumKit aria-hidden="true" />,
  bass: <GiGuitarBassHead aria-hidden="true" />,
  guitar: <GiGuitar aria-hidden="true" />,
  keyboard: <GiPianoKeys aria-hidden="true" />,
  speaker: <GiSpeaker aria-hidden="true" />,
  microphone: <GiMicrophone aria-hidden="true" />,
  default: <LuPackage aria-hidden="true" />,
};

/**
 * Convert a RangePicker value into a date range.
 * @param {DashboardPickerValue} values - Picked dates
 * @param {DashboardDateRange} current - Range kept when a date is missing
 * @returns {DashboardDateRange} - Selected range
 */
export const _toDateRange = (values: DashboardPickerValue, current: DashboardDateRange): DashboardDateRange => {
  const [start, end] = values ?? [null, null];

  if (!start || !end) {
    return current;
  }

  return { startDate: start.format(DASHBOARD_DATE_FORMAT), endDate: end.format(DASHBOARD_DATE_FORMAT) };
};

/**
 * Render the date range picker.
 * @param {DashboardFilterState} filter - Filter state
 * @returns {ReactElement} - Range picker
 */
export const _renderRangePicker = (filter: DashboardFilterState): ReactElement => {
  /**
   * Apply the picked date range.
   * @param {DashboardPickerValue} values - Picked dates
   * @returns {void}
   */
  const handleRangeChange = (values: DashboardPickerValue): void => {
    filter.onDateRangeChange(_toDateRange(values, filter.dateRange));
  };

  return (
    <RangePicker
      aria-label="Rentang tanggal dashboard"
      value={[dayjs(filter.dateRange.startDate), dayjs(filter.dateRange.endDate)]}
      format={DASHBOARD_RANGE_FORMAT}
      allowClear={false}
      separator={<span className="text-text-tertiary">–</span>}
      prefix={<LuCalendar className="text-text-secondary" aria-hidden="true" />}
      suffixIcon={<LuChevronDown className="text-text-secondary" aria-hidden="true" />}
      onChange={handleRangeChange}
      className="h-11 w-80 rounded-xl"
    />
  );
};

/**
 * Render the notification bell; a dot marks overdue returns.
 * @param {number} overdueCount - Overdue returns
 * @param {(route: DashboardRoute) => void} onNavigate - Navigation handler
 * @returns {ReactElement} - Bell button
 */
export const _renderNotificationButton = (overdueCount: number, onNavigate: (route: DashboardRoute) => void): ReactElement => {
  /**
   * Open the item return page.
   * @returns {void}
   */
  const handleOpenNotifications = (): void => {
    onNavigate("/item-return");
  };

  return (
    <button
      type="button"
      onClick={handleOpenNotifications}
      aria-label={overdueCount > 0 ? `${overdueCount} pengembalian terlambat` : "Notifikasi"}
      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border-default bg-background-surface text-lg text-text-secondary transition-colors hover:bg-background-subtle hover:text-text-primary"
    >
      <LuBell aria-hidden="true" />
      {overdueCount > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-danger ring-2 ring-background-surface" aria-hidden="true" />}
    </button>
  );
};

/**
 * Render the signed-in user button.
 * @param {DashboardProfile} profile - Signed-in user
 * @param {(route: DashboardRoute) => void} onNavigate - Navigation handler
 * @returns {ReactElement} - Profile button
 */
export const _renderProfileButton = (profile: DashboardProfile, onNavigate: (route: DashboardRoute) => void): ReactElement => {
  /**
   * Open the profile page.
   * @returns {void}
   */
  const handleOpenProfile = (): void => {
    onNavigate("/profile");
  };

  return (
    <button type="button" onClick={handleOpenProfile} className="flex items-center gap-3 rounded-xl px-1 py-1 text-left transition-colors hover:bg-background-subtle" aria-label="Buka profil">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-action-primary text-sm font-semibold text-text-inverse">{profile.initials}</span>
      <span className="min-w-0">
        <span className="block max-w-40 truncate text-sm font-semibold text-text-primary">{profile.name}</span>
        <span className="block max-w-40 truncate text-xs text-text-secondary">{profile.role}</span>
      </span>
      <LuChevronDown className="text-text-secondary" aria-hidden="true" />
    </button>
  );
};

/**
 * Render the page header: title, date range, notifications and profile.
 * @param {DashboardFilterState} filter - Filter state
 * @param {DashboardProfile} profile - Signed-in user
 * @param {number} overdueCount - Overdue returns, shown as a notification dot
 * @param {(route: DashboardRoute) => void} onNavigate - Navigation handler
 * @returns {ReactElement} - Header
 */
export const renderDesktopHeader = (filter: DashboardFilterState, profile: DashboardProfile, overdueCount: number, onNavigate: (route: DashboardRoute) => void): ReactElement => (
  <header className="mb-5 flex items-start justify-between gap-4">
    <div className="min-w-0">
      <h1 className="text-3xl font-bold tracking-tight text-text-primary">Dashboard</h1>
      <p className="mt-1 truncate text-sm text-text-secondary">Ringkasan aktivitas rental alat musik</p>
    </div>
    <div className="flex shrink-0 items-center gap-3 xl:gap-4">
      {_renderRangePicker(filter)}
      <span className="h-8 w-px bg-border-default" aria-hidden="true" />
      {_renderNotificationButton(overdueCount, onNavigate)}
      <span className="h-8 w-px bg-border-default" aria-hidden="true" />
      {_renderProfileButton(profile, onNavigate)}
    </div>
  </header>
);

/**
 * Render a small trend line.
 * @param {number[]} values - Series values
 * @param {DashboardTone} tone - Line color
 * @returns {ReactElement} - Sparkline
 */
export const _renderSparkline = (values: number[], tone: DashboardTone): ReactElement => {
  const compressed = compressSeries(values, SPARKLINE_POINTS);
  const series = compressed.length > 1 ? compressed : [0, ...compressed, 0].slice(0, 2);
  const points = getChartPoints(series, Math.max(...series, 1));

  return (
    <svg viewBox="0 -8 100 116" preserveAspectRatio="none" className="h-7 w-14 xl:h-8 xl:w-20" aria-hidden="true">
      <polyline points={toPolylinePoints(points)} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className={DASHBOARD_TONE_CONFIG[tone].strokeClassName} />
    </svg>
  );
};

/**
 * Render the change line under a KPI value.
 * @param {number | null} changePercent - Change in percent, null when not comparable
 * @param {string} comparisonLabel - Comparison period text
 * @returns {ReactElement} - Change line
 */
export const _renderKpiChange = (changePercent: number | null, comparisonLabel: string): ReactElement => {
  if (changePercent === null) {
    return <p className="mt-1 text-xs text-text-secondary">Belum ada pembanding</p>;
  }

  const isDown = changePercent < 0;

  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
      <span className={`flex items-center gap-0.5 font-semibold ${isDown ? "text-danger" : "text-success"}`}>
        {isDown ? <LuArrowDown aria-hidden="true" /> : <LuArrowUp aria-hidden="true" />}
        {formatChange(changePercent)}
      </span>
      {comparisonLabel}
    </p>
  );
};

/**
 * Render one KPI card.
 * @param {DashboardKpiCardConfig} card - Title, icon, tone, value, footer and KPI data
 * @returns {ReactElement} - KPI card
 */
export const _renderKpiCard = (card: DashboardKpiCardConfig): ReactElement => (
  <div className={`${CARD_CLASS} relative flex items-start gap-3 xl:gap-4`}>
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl xl:h-12 xl:w-12 xl:text-2xl ${DASHBOARD_TONE_CONFIG[card.tone].surfaceClassName} ${DASHBOARD_TONE_CONFIG[card.tone].iconClassName}`}>{card.icon}</span>
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium text-text-primary">{card.title}</p>
      <p className={`mt-1 truncate text-xl font-bold tabular-nums tracking-tight xl:text-2xl ${card.valueClassName}`}>{card.value}</p>
      {card.footer}
    </div>
    <div className="absolute bottom-3 right-3 xl:bottom-4 xl:right-4">{_renderSparkline(card.kpi.sparkline, card.tone)}</div>
  </div>
);

/**
 * Render the four KPI cards.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @returns {ReactElement} - KPI grid
 */
export const renderKpiCards = (state: DashboardAnalyticsState): ReactElement => {
  const { kpis, comparisonLabel } = state.analytics;
  const isUnavailable = state.isLoading || state.errors.overview;

  return (
    <div className="grid grid-cols-4 gap-4">
      {_renderKpiCard({ title: "Total Revenue", icon: <LuHandCoins aria-hidden="true" />, tone: "success", value: isUnavailable ? "-" : formatRupiah(kpis.revenue.value), footer: _renderKpiChange(kpis.revenue.changePercent, comparisonLabel), kpi: kpis.revenue, valueClassName: "text-text-primary" })}
      {_renderKpiCard({ title: "Total Orders", icon: <LuShoppingCart aria-hidden="true" />, tone: "primary", value: isUnavailable ? "-" : formatNumber(kpis.orders.value), footer: _renderKpiChange(kpis.orders.changePercent, comparisonLabel), kpi: kpis.orders, valueClassName: "text-text-primary" })}
      {_renderKpiCard({ title: "Active Rentals", icon: <LuBoxes aria-hidden="true" />, tone: "accent", value: isUnavailable ? "-" : formatNumber(kpis.activeRentals.value), footer: <p className="mt-1 text-xs text-text-secondary">Sedang disewa</p>, kpi: kpis.activeRentals, valueClassName: "text-text-primary" })}
      {_renderKpiCard({ title: "Overdue Returns", icon: <LuTriangleAlert aria-hidden="true" />, tone: "danger", value: isUnavailable ? "-" : formatNumber(kpis.overdueReturns.value), footer: <p className="mt-1 text-xs text-danger">Perlu tindak lanjut</p>, kpi: kpis.overdueReturns, valueClassName: "text-danger" })}
    </div>
  );
};

/**
 * Render a card title block.
 * @param {ReactElement} icon - Title icon
 * @param {string} title - Title
 * @param {string} subtitle - Subtitle
 * @param {ReactNode} [action] - Right-side control
 * @returns {ReactElement} - Card header
 */
export const _renderCardHeader = (icon: ReactElement, title: string, subtitle: string, action?: ReactNode): ReactElement => (
  <div className="flex items-start justify-between gap-4">
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-xl text-action-primary">{icon}</span>
      <div>
        <h2 className="text-base font-semibold text-text-primary">{title}</h2>
        <p className="text-xs text-text-secondary">{subtitle}</p>
      </div>
    </div>
    {action}
  </div>
);

/**
 * Render a card body, or its loading / error / empty state.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @param {DashboardCardSource} source - Data source of the card
 * @param {boolean} isEmpty - True when there is nothing to show
 * @param {() => ReactElement} renderContent - Content renderer
 * @returns {ReactElement} - Body
 */
export const _renderCardBody = (state: DashboardAnalyticsState, source: DashboardCardSource, isEmpty: boolean, renderContent: () => ReactElement): ReactElement => {
  const label = DASHBOARD_CARD_LABELS[source];

  if (state.isLoading) {
    return <div className="mt-5 h-48 animate-pulse rounded-xl bg-background-subtle" role="status" aria-label={`Loading ${label}`} />;
  }

  if (state.errors[source]) {
    return <p className="mt-5 rounded-xl border border-danger bg-danger-subtle px-4 py-3 text-sm text-danger-strong">Data {label} tidak tersedia.</p>;
  }

  if (isEmpty) {
    return <p className="mt-5 flex h-40 items-center justify-center rounded-xl bg-background-subtle text-sm text-text-secondary">Belum ada data pada periode ini.</p>;
  }

  return renderContent();
};

/**
 * Render y-axis labels from the top tick down to 0.
 * @param {number} max - Scale maximum
 * @param {number} step - Tick step
 * @param {(value: number) => string} format - Label formatter
 * @returns {ReactElement} - Axis labels
 */
export const _renderYAxis = (max: number, step: number, format: (value: number) => string): ReactElement => (
  <div className="flex h-full flex-col justify-between pr-3 text-right text-xs tabular-nums text-text-secondary">
    {Array.from({ length: Math.round(max / step) + 1 }, (_, index) => max - index * step).map((tick) => <span key={tick} className="-my-2 leading-4">{format(tick)}</span>)}
  </div>
);

/**
 * Render horizontal grid lines matching the y-axis ticks.
 * @param {number} lineCount - Number of lines
 * @returns {ReactElement} - Grid
 */
export const _renderGridLines = (lineCount: number): ReactElement => (
  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
    {Array.from({ length: lineCount }, (_, index) => <span key={index} className="h-px w-full bg-border-default" />)}
  </div>
);

/**
 * Render x-axis labels under chart points, thinning them when crowded.
 * @param {DashboardSeriesPoint[]} series - Series
 * @param {DashboardChartPoint[]} points - Point positions
 * @returns {ReactElement} - Axis labels
 */
export const _renderXAxisLabels = (series: DashboardSeriesPoint[], points: DashboardChartPoint[]): ReactElement => {
  const labelStep = Math.ceil(series.length / MAX_X_LABELS);

  return (
    <div className="relative mt-2 h-5 text-xs text-text-secondary">
      {points.map((point, index) => ((index % labelStep === 0 || index === points.length - 1) ? (
        <span key={series[index].label} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${point.x}%` }}>{series[index].label}</span>
      ) : null))}
    </div>
  );
};

/**
 * Render the revenue line/area chart.
 * @param {DashboardSeriesPoint[]} series - Revenue per bucket
 * @returns {ReactElement} - Line chart
 */
export const _renderRevenueChart = (series: DashboardSeriesPoint[]): ReactElement => {
  const { max, step } = getNiceScale(Math.max(...series.map((point) => point.value), 0), DASHBOARD_CHART_TICKS);
  const points = getChartPoints(series.map((point) => point.value), max, LINE_PADDING);
  const total = series.reduce((sum, point) => sum + point.value, 0);

  return (
    <div className="mt-5 grid grid-cols-[auto_1fr] grid-rows-[13rem_auto]">
      {_renderYAxis(max, step, formatCompactRupiah)}
      <div className="relative border-l border-border-default" role="img" aria-label={`Total pendapatan ${formatRupiah(total)}`}>
        {_renderGridLines(DASHBOARD_CHART_TICKS)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="dashboard-revenue-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--action-primary)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--action-primary)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <path d={toAreaPath(points)} fill="url(#dashboard-revenue-fill)" />
          <polyline points={toPolylinePoints(points)} fill="none" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-action-primary" />
        </svg>
        {points.map((point, index) => (
          <span
            key={series[index].label}
            title={`${series[index].label}: ${formatRupiah(series[index].value)}`}
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-action-primary ring-2 ring-background-surface"
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          />
        ))}
      </div>
      <span />
      {_renderXAxisLabels(series, points)}
    </div>
  );
};

/**
 * Render the revenue granularity tabs.
 * @param {DashboardFilterState} filter - Filter state
 * @returns {ReactElement} - Tab list
 */
export const _renderRevenueTabs = (filter: DashboardFilterState): ReactElement => {
  /**
   * Select the clicked granularity.
   * @param {MouseEvent<HTMLButtonElement>} event - Click event carrying the period as value
   * @returns {void}
   */
  const handleTabClick = (event: MouseEvent<HTMLButtonElement>): void => {
    const option = DASHBOARD_REVENUE_PERIODS.find((period) => period.value === event.currentTarget.value);

    if (option) {
      filter.onRevenuePeriodChange(option.value);
    }
  };

  return (
    <div className="flex shrink-0 rounded-lg border border-border-default p-0.5" role="tablist" aria-label="Periode pendapatan">
      {DASHBOARD_REVENUE_PERIODS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          value={option.value}
          aria-selected={option.value === filter.revenuePeriod}
          onClick={handleTabClick}
          className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors xl:px-3.5 ${option.value === filter.revenuePeriod ? "bg-action-primary text-text-inverse" : "text-text-secondary hover:bg-background-subtle hover:text-text-primary"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

/**
 * Render the Revenue Overview card.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @param {DashboardFilterState} filter - Filter state
 * @returns {ReactElement} - Revenue card
 */
export const renderRevenueCard = (state: DashboardAnalyticsState, filter: DashboardFilterState): ReactElement => (
  <section className={CARD_CLASS}>
    {_renderCardHeader(<LuChartColumn aria-hidden="true" />, "Revenue Overview", "Tren pendapatan rental", _renderRevenueTabs(filter))}
    {_renderCardBody(state, "revenueTrend", false, (): ReactElement => _renderRevenueChart(state.analytics.revenueSeries))}
  </section>
);

/**
 * Render the rental status legend.
 * @param {DashboardStatusSlice[]} slices - Status slices
 * @returns {ReactElement} - Legend
 */
export const _renderStatusLegend = (slices: DashboardStatusSlice[]): ReactElement => (
  <ul className="min-w-0 flex-1 space-y-3">
    {slices.map((slice) => (
      <li key={slice.status} className="flex items-center justify-between gap-3 text-xs xl:text-sm">
        <span className="flex items-center gap-2.5 text-text-primary">
          <span className={`h-3 w-3 rounded-full ${DASHBOARD_STATUS_CONFIG[slice.status].dotClassName}`} aria-hidden="true" />
          {DASHBOARD_STATUS_CONFIG[slice.status].label}
        </span>
        <span className="whitespace-nowrap tabular-nums text-text-primary">{formatNumber(slice.count)} ({formatNumber(slice.percent)}%)</span>
      </li>
    ))}
  </ul>
);

/**
 * Render the rental status donut and legend.
 * @param {DashboardStatusSlice[]} slices - Status slices
 * @param {number} total - Total orders
 * @returns {ReactElement} - Donut chart
 */
export const _renderStatusDonut = (slices: DashboardStatusSlice[], total: number): ReactElement => {
  return (
    <div className="mt-4 flex w-full items-center gap-5 xl:gap-8">
      <div className="relative h-28 w-28 shrink-0 xl:h-36 xl:w-36 2xl:h-44 2xl:w-44">
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90" role="img" aria-label={`Distribusi ${total} order berdasarkan status`}>
          <circle cx="21" cy="21" r={DONUT_RADIUS} fill="none" strokeWidth={7} className="stroke-background-subtle" />
          {getDonutSegments(slices, DONUT_GAP).map((segment) => (
            <circle
              key={segment.status}
              cx="21"
              cy="21"
              r={DONUT_RADIUS}
              fill="none"
              strokeWidth={7}
              strokeDasharray={segment.dashArray}
              strokeDashoffset={segment.dashOffset}
              className={DASHBOARD_STATUS_CONFIG[segment.status].strokeClassName}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold tabular-nums text-text-primary xl:text-3xl">{formatNumber(total)}</span>
          <span className="text-xs text-text-secondary xl:text-sm">Orders</span>
        </div>
      </div>
      {_renderStatusLegend(slices)}
    </div>
  );
};

/**
 * Render the Rental Status card.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @returns {ReactElement} - Status card
 */
export const renderStatusCard = (state: DashboardAnalyticsState): ReactElement => (
  <section className={`${CARD_CLASS} flex flex-col`}>
    {_renderCardHeader(<LuChartPie aria-hidden="true" />, "Rental Status", "Distribusi order berdasarkan status")}
    <div className="flex flex-1 flex-col justify-center">
      {_renderCardBody(state, "rentalStatus", state.analytics.totalOrders === 0, (): ReactElement => _renderStatusDonut(state.analytics.statusSlices, state.analytics.totalOrders))}
    </div>
  </section>
);

/**
 * Render the monthly order bar chart; the last month is highlighted.
 * @param {DashboardSeriesPoint[]} series - Orders per month
 * @returns {ReactElement} - Bar chart
 */
export const _renderMonthlyOrdersChart = (series: DashboardSeriesPoint[]): ReactElement => {
  const { max, step } = getNiceScale(Math.max(...series.map((point) => point.value), 0), DASHBOARD_CHART_TICKS);
  const lastIndex = series.length - 1;

  return (
    <div className="mt-5 grid grid-cols-[auto_1fr] grid-rows-[11rem_auto]">
      {_renderYAxis(max, step, formatNumber)}
      <div className="relative border-l border-border-default" role="img" aria-label={`Order per bulan, bulan terakhir ${formatNumber(series[lastIndex].value)} order`}>
        {_renderGridLines(DASHBOARD_CHART_TICKS)}
        <div className="absolute inset-0 flex items-end gap-1.5 px-1.5">
          {series.map((point, index) => (
            <div key={point.label} className="relative flex h-full flex-1 items-end justify-center" title={`${point.label}: ${formatNumber(point.value)} order`}>
              <div className={`relative w-full max-w-7 rounded-t-md ${index === lastIndex ? "bg-action-primary" : "bg-action-primary/25"}`} style={{ height: `${(point.value / max) * 100}%` }}>
                {index === lastIndex && (
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-md bg-action-primary px-1.5 py-0.5 text-xs font-semibold tabular-nums text-text-inverse">{formatNumber(point.value)}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <span />
      <div className="mt-2 flex gap-1.5 px-1.5 text-xs text-text-secondary">
        {series.map((point) => <span key={point.label} className="flex-1 text-center">{point.label}</span>)}
      </div>
    </div>
  );
};

/**
 * Render the Rental Orders per Month card.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @returns {ReactElement} - Monthly orders card
 */
export const renderMonthlyOrdersCard = (state: DashboardAnalyticsState): ReactElement => (
  <section className={CARD_CLASS}>
    {_renderCardHeader(<LuChartColumn aria-hidden="true" />, "Rental Orders per Month", "Jumlah transaksi rental")}
    {_renderCardBody(state, "ordersPerMonth", false, (): ReactElement => _renderMonthlyOrdersChart(state.analytics.monthlyOrders))}
  </section>
);

/**
 * Render one ranked equipment row.
 * @param {DashboardEquipmentRank} rank - Equipment and quantity
 * @param {number} maxQty - Highest quantity, for the bar width
 * @returns {ReactElement} - Row
 */
export const _renderEquipmentRow = (rank: DashboardEquipmentRank, maxQty: number): ReactElement => (
  <li key={rank.name} className="flex items-center gap-3 text-sm">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center text-2xl text-text-primary">{EQUIPMENT_ICONS[getEquipmentIconKey(rank.name)]}</span>
    <span className="w-[34%] shrink-0 truncate text-text-primary" title={rank.name}>{rank.name}</span>
    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-background-subtle">
      <span className="block h-full rounded-full bg-action-primary" style={{ width: `${(rank.qty / maxQty) * 100}%` }} />
    </span>
    <span className="w-8 shrink-0 text-right tabular-nums text-text-primary">{formatNumber(rank.qty)}</span>
  </li>
);

/**
 * Render the Top Rented Equipment card.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @returns {ReactElement} - Ranking card
 */
export const renderTopEquipmentCard = (state: DashboardAnalyticsState): ReactElement => {
  const { topEquipment } = state.analytics;
  const maxQty = Math.max(...topEquipment.map((rank) => rank.qty), 1);

  return (
    <section className={CARD_CLASS}>
      {_renderCardHeader(<LuTrophy aria-hidden="true" />, "Top Rented Equipment", "Alat musik yang paling sering disewa")}
      {_renderCardBody(state, "topEquipment", topEquipment.length === 0, (): ReactElement => (
        <ul className="mt-5 space-y-3.5">{topEquipment.map((rank) => _renderEquipmentRow(rank, maxQty))}</ul>
      ))}
    </section>
  );
};

/**
 * Render one utilization row.
 * @param {DashboardEquipmentUsage} usage - Equipment utilization
 * @returns {ReactElement} - Row
 */
export const _renderUtilizationRow = (usage: DashboardEquipmentUsage): ReactElement => (
  <li key={usage.name} className="flex items-center gap-4 text-sm">
    <span className="w-[32%] shrink-0 truncate text-text-primary" title={usage.name}>{usage.name}</span>
    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-background-subtle">
      <span className={`block h-full rounded-full ${usage.percent >= 70 ? "bg-success" : "bg-success/60"}`} style={{ width: `${usage.percent}%` }} />
    </span>
    <span className="w-10 shrink-0 text-right tabular-nums text-text-primary">{usage.percent}%</span>
  </li>
);

/**
 * Render the Equipment Utilization card.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @returns {ReactElement} - Utilization card
 */
export const renderUtilizationCard = (state: DashboardAnalyticsState): ReactElement => (
  <section className={`${CARD_CLASS} h-full`}>
    {_renderCardHeader(<LuLayers aria-hidden="true" />, "Equipment Utilization", "Tingkat penggunaan alat")}
    {_renderCardBody(state, "utilization", state.analytics.utilization.length === 0, (): ReactElement => (
      <ul className="mt-5 space-y-4">{state.analytics.utilization.map(_renderUtilizationRow)}</ul>
    ))}
  </section>
);

/**
 * Render one upcoming return row.
 * @param {DashboardUpcomingReturn} row - Upcoming return
 * @param {() => void} onOpen - Opens the item return page
 * @returns {ReactElement} - Table row
 */
export const _renderUpcomingReturnRow = (row: DashboardUpcomingReturn, onOpen: () => void): ReactElement => (
  <tr key={row.id} className="border-b border-border-default last:border-b-0">
    <td className="truncate py-2.5 pr-4 text-text-primary">{row.orderNo}</td>
    <td className="truncate py-2.5 pr-4 text-text-primary" title={row.customerName}>{row.customerName}</td>
    <td className="truncate py-2.5 pr-4 text-text-primary" title={row.eventName}>{row.eventName}</td>
    <td className="py-2.5 pr-4 text-text-primary">{row.startDate}</td>
    <td className="py-2.5 pr-4 text-text-primary">{row.returnDate}</td>
    <td className="py-2.5 pr-4">
      <span className={`inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium ${DASHBOARD_RETURN_STATUS_CONFIG[row.status].badgeClassName}`}>{DASHBOARD_RETURN_STATUS_CONFIG[row.status].label}</span>
    </td>
    <td className="py-2.5 text-right">
      <button type="button" onClick={onOpen} aria-label={`Buka pengembalian ${row.orderNo}`} className="rounded-md p-1 text-lg text-text-secondary hover:bg-background-subtle hover:text-text-primary">
        <LuEllipsis aria-hidden="true" />
      </button>
    </td>
  </tr>
);

/**
 * Render the upcoming returns table.
 * @param {DashboardUpcomingReturn[]} rows - Upcoming returns
 * @param {() => void} onOpen - Opens the item return page
 * @returns {ReactElement} - Table
 */
export const _renderUpcomingReturnsTable = (rows: DashboardUpcomingReturn[], onOpen: () => void): ReactElement => (
  <div className="mt-4 overflow-x-auto">
    <table className="w-full min-w-[44rem] table-fixed text-left text-sm">
      <colgroup>
        <col className="w-[13%]" />
        <col className="w-[17%]" />
        <col className="w-[24%]" />
        <col className="w-[14%]" />
        <col className="w-[15%]" />
        <col className="w-[13%]" />
        <col className="w-[4%]" />
      </colgroup>
      <thead>
        <tr className="border-b border-border-strong text-text-primary">
          <th scope="col" className="py-2 pr-4 font-semibold">Order No.</th>
          <th scope="col" className="py-2 pr-4 font-semibold">Customer</th>
          <th scope="col" className="py-2 pr-4 font-semibold">Event</th>
          <th scope="col" className="py-2 pr-4 font-semibold">Tanggal Sewa</th>
          <th scope="col" className="py-2 pr-4 font-semibold">Tanggal Kembali</th>
          <th scope="col" className="py-2 pr-4 font-semibold">Status</th>
          <th scope="col" className="py-2"><span className="sr-only">Aksi</span></th>
        </tr>
      </thead>
      <tbody>{rows.map((row) => _renderUpcomingReturnRow(row, onOpen))}</tbody>
    </table>
  </div>
);

/**
 * Render the Upcoming Returns card.
 * @param {DashboardAnalyticsState} state - Analytics state
 * @param {(route: DashboardRoute) => void} onNavigate - Navigation handler
 * @returns {ReactElement} - Returns table card
 */
export const renderUpcomingReturnsCard = (state: DashboardAnalyticsState, onNavigate: (route: DashboardRoute) => void): ReactElement => {
  /**
   * Open the item return page.
   * @returns {void}
   */
  const handleOpenReturns = (): void => {
    onNavigate("/item-return");
  };
  const viewAll = (
    <button type="button" onClick={handleOpenReturns} className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-action-primary hover:text-action-primary-hover">
      Lihat Semua
      <LuArrowRight aria-hidden="true" />
    </button>
  );

  return (
    <section className={CARD_CLASS}>
      {_renderCardHeader(<LuCalendarDays aria-hidden="true" />, "Upcoming Returns", "Jadwal pengembalian pada periode terpilih", viewAll)}
      {_renderCardBody(state, "upcomingReturns", state.analytics.upcomingReturns.length === 0, (): ReactElement => _renderUpcomingReturnsTable(state.analytics.upcomingReturns, handleOpenReturns))}
    </section>
  );
};
