import dayjs from "dayjs";

import { fireEvent, render, screen } from "@/libs/unit-test";

import { DASHBOARD_MENU_ITEMS } from "./Dashboard.config";
import { _renderCardBody, _renderKpiChange, _renderRevenueChart, _renderRevenueTabs, _renderSparkline, _renderXAxisLabels, _toDateRange, formatCount, renderDashboardSkeleton, renderMenuIcon, renderKpiCards, renderMobileOrderChart, renderStatusCard, renderTopEquipmentCard, renderUpcomingReturnsCard, renderUtilizationCard, renderVoucherBanner } from "./Dashboard.helper";
import type { DashboardAnalyticsState, DashboardOrderState } from "./Dashboard.type";

import { MOCK_DASHBOARD_ANALYTICS_STATE, MOCK_DASHBOARD_FILTER, MOCK_DASHBOARD_RANGE } from "@/fixture/dashboard";

const chartState: DashboardOrderState = { isLoading: false, isError: false, chartData: [{ label: "12 Nov", count: 2 }, { label: "13 Nov", count: 0 }] };

const EMPTY_STATE: DashboardAnalyticsState = {
  ...MOCK_DASHBOARD_ANALYTICS_STATE,
  analytics: { ...MOCK_DASHBOARD_ANALYTICS_STATE.analytics, totalOrders: 0, topEquipment: [], utilization: [], upcomingReturns: [] },
};

describe("Dashboard.helper", (): void => {
  it("should format counts with id-ID separators", (): void => {
    expect(formatCount(1500)).toBe("1.500");
  });

  it("should render the menu icon", (): void => {
    const { container } = render(renderMenuIcon(DASHBOARD_MENU_ITEMS[0]));

    expect(container.querySelector("img")).not.toBeNull();
  });

  it("should render mobile chart loading, error and data states", (): void => {
    const renderChart = renderMobileOrderChart;

    const loading = render(renderChart({ ...chartState, isLoading: true }));

    expect(screen.getByRole("status")).not.toBeNull();
    loading.unmount();

    const failed = render(renderChart({ ...chartState, isError: true }));

    expect(screen.getByText("Rental order performance unavailable.")).not.toBeNull();
    failed.unmount();

    render(renderChart(chartState));

    expect(screen.getByText("2 orders")).not.toBeNull();
    expect(screen.getByText("12 Nov")).not.toBeNull();
  });

  it("should render voucher banner headline for known and unknown counts", (): void => {
    const onNavigate = jest.fn();
    const known = render(renderVoucherBanner(5, onNavigate));

    expect(screen.getByText("Bikin Customer Puas Maksimal dengan 5 Voucher Aktif")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Lihat voucher promo" }));
    expect(onNavigate).toHaveBeenCalledWith("/master-voucher");
    known.unmount();

    render(renderVoucherBanner(null, onNavigate));

    expect(screen.getByText("Bikin Customer Puas Maksimal dengan Voucher Pilihan")).not.toBeNull();
  });

  it("should render skeleton with one mobile tile per menu item", (): void => {
    render(renderDashboardSkeleton(DASHBOARD_MENU_ITEMS));

    expect(screen.getAllByRole("status")).toHaveLength(2);
  });

  it("should convert picked dates and keep the range when one is missing", (): void => {
    expect(_toDateRange([dayjs("2026-10-01"), dayjs("2026-10-31")], MOCK_DASHBOARD_RANGE)).toEqual({ startDate: "2026-10-01", endDate: "2026-10-31" });
    expect(_toDateRange([dayjs("2026-10-01"), null], MOCK_DASHBOARD_RANGE)).toBe(MOCK_DASHBOARD_RANGE);
    expect(_toDateRange(null, MOCK_DASHBOARD_RANGE)).toBe(MOCK_DASHBOARD_RANGE);
  });

  it("should render the KPI change direction or a missing comparison", (): void => {
    const up = render(_renderKpiChange(12.5, "dari bulan lalu"));

    expect(screen.getByText("+12,5%")).not.toBeNull();
    up.unmount();

    const down = render(_renderKpiChange(-2, "dari bulan lalu"));

    expect(screen.getByText("-2%").className).toContain("text-danger");
    down.unmount();

    render(_renderKpiChange(null, "dari bulan lalu"));

    expect(screen.getByText("Belum ada pembanding")).not.toBeNull();
  });

  it("should draw a sparkline even for a single value", (): void => {
    const { container } = render(_renderSparkline([4], "primary"));

    expect(container.querySelector("polyline")?.getAttribute("points")).toBe("0,100 100,0");
  });

  it("should render loading, error and empty bodies", (): void => {
    const content = (): React.ReactElement => <p>content</p>;
    const failedState = { ...MOCK_DASHBOARD_ANALYTICS_STATE, errors: { ...MOCK_DASHBOARD_ANALYTICS_STATE.errors, rentalStatus: true } };
    const loading = render(_renderCardBody({ ...MOCK_DASHBOARD_ANALYTICS_STATE, isLoading: true }, "rentalStatus", false, content));

    expect(screen.getByRole("status", { name: "Loading status rental" })).not.toBeNull();
    loading.unmount();

    const failed = render(_renderCardBody(failedState, "rentalStatus", false, content));

    expect(screen.getByText("Data status rental tidak tersedia.")).not.toBeNull();
    failed.unmount();

    const other = render(_renderCardBody(failedState, "topEquipment", false, content));

    expect(screen.getByText("content")).not.toBeNull();
    other.unmount();

    render(_renderCardBody(MOCK_DASHBOARD_ANALYTICS_STATE, "rentalStatus", true, content));

    expect(screen.getByText("Belum ada data pada periode ini.")).not.toBeNull();
  });

  it("should not show KPI values when the data failed to load", (): void => {
    render(renderKpiCards({ ...MOCK_DASHBOARD_ANALYTICS_STATE, errors: { ...MOCK_DASHBOARD_ANALYTICS_STATE.errors, overview: true } }));

    expect(screen.getAllByText("-")).toHaveLength(4);
  });

  it("should show empty states for status, equipment, utilization and returns", (): void => {
    render(
      <>
        {renderStatusCard(EMPTY_STATE)}
        {renderTopEquipmentCard(EMPTY_STATE)}
        {renderUtilizationCard(EMPTY_STATE)}
        {renderUpcomingReturnsCard(EMPTY_STATE, jest.fn())}
      </>,
    );

    expect(screen.getAllByText("Belum ada data pada periode ini.")).toHaveLength(4);
  });

  it("should thin crowded x-axis labels but keep the last one", (): void => {
    const series = Array.from({ length: 30 }, (_, index) => ({ label: `${index + 1} Nov`, value: index }));
    const points = series.map((_, index) => ({ x: index, y: 0 }));

    render(_renderXAxisLabels(series, points));

    expect(screen.getByText("1 Nov")).not.toBeNull();
    expect(screen.queryByText("2 Nov")).toBeNull();
    expect(screen.getByText("30 Nov")).not.toBeNull();
  });

  it("should label the revenue chart with its total", (): void => {
    render(_renderRevenueChart([{ label: "Okt", value: 1_000_000 }, { label: "Nov", value: 2_000_000 }]));

    expect(screen.getByRole("img", { name: "Total pendapatan Rp 3.000.000" })).not.toBeNull();
  });

  it("should ignore clicks on tabs with an unknown value", (): void => {
    const onRevenuePeriodChange = jest.fn();

    render(_renderRevenueTabs({ ...MOCK_DASHBOARD_FILTER, onRevenuePeriodChange }));

    const tab = screen.getByRole("tab", { name: "Harian" });

    tab.setAttribute("value", "unknown");
    fireEvent.click(tab);

    expect(onRevenuePeriodChange).not.toHaveBeenCalled();
  });
});
