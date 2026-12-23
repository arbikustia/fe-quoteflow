import type { ReactElement } from "react";
import { DatePicker } from "antd";
import dayjs from "dayjs";

import { formatIndonesianDateTime } from "@/utils/date.helpers";

import { DateRangePicker } from "@/components/DateRangePicker";

import { REPORT_CONFIG } from "./Report.config";
import type { OrderMobileCardProps, ReportOrderData, ReportOrderDateFilterProps, ReportOrderPickerValue } from "./Report.type";
import { changeReportStartDate, getOrderCustomerLabel, getOrderEventTitle, getOrderStatusClass, getOrderStatusLabel, toReportDateRange } from "./Report.util";

import { formatCurrency } from "@/modules/quotation/detail/QuotationDetail.util";

/**
 * Render mobile order identity details.
 * @param {ReportOrderData} order - Report order row
 * @returns {ReactElement} - Identity details
 */
const _renderMobileIdentity = (order: ReportOrderData): ReactElement => (
  <span className="mt-4 grid min-w-0 grid-cols-3 gap-x-3 gap-y-2">
    <span className="text-lg text-text-tertiary">Event</span>
    <span className="col-span-2 break-words text-lg font-semibold text-text-primary">{getOrderEventTitle(order)}</span>
    <span className="text-lg text-text-tertiary">Customer</span>
    <span className="col-span-2 break-words text-lg text-text-secondary">{getOrderCustomerLabel(order)}</span>
  </span>
);

/**
 * Render mobile order period and total.
 * @param {ReportOrderData} order - Report order row
 * @returns {ReactElement} - Period and total details
 */
const _renderMobileSummary = (order: ReportOrderData): ReactElement => (
  <span className="mt-4 block border-t border-border-default pt-4">
    <span className="block text-lg text-text-tertiary">Event period</span>
    <span className="mt-1 block break-words text-lg font-medium leading-relaxed text-text-primary">
      {`${formatIndonesianDateTime(order.startDate)} – ${formatIndonesianDateTime(order.endDate)}`}
    </span>
    <span className="mt-4 flex items-end justify-between gap-4 border-t border-border-default pt-4">
      <span className="text-lg text-text-tertiary">Total</span>
      <span className="text-right text-xl font-semibold tabular-nums text-text-primary">{formatCurrency(order.grandTotal)}</span>
    </span>
  </span>
);

/**
 * Render single order card on mobile following quotation list card pattern.
 * @param {OrderMobileCardProps} props - Order card props
 * @returns {ReactElement} - Order card
 */
export const OrderMobileCard = (props: OrderMobileCardProps): ReactElement => {
  const { order, onEditStatus } = props;

  /**
   * Handle order card click.
   * @returns {void} - Nothing
   */
  const handleClick = (): void => onEditStatus(order);

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group block w-full min-w-0 rounded-3xl border border-border-strong bg-background-surface p-5 text-left shadow-small transition-colors hover:border-border-strong hover:bg-background-subtle/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-primary"
    >
      <span className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <span className="min-w-0 break-all text-lg font-medium text-text-secondary">{order.orderNo}</span>
        <span className={`rounded-full px-3.5 py-1 text-lg font-semibold uppercase ${getOrderStatusClass(order)}`}>{getOrderStatusLabel(order)}</span>
      </span>
      {_renderMobileIdentity(order)}
      {_renderMobileSummary(order)}
    </button>
  );
};

/**
 * Render the desktop event date range picker.
 * @param {ReportOrderDateFilterProps} props - Date filter props
 * @returns {ReactElement} - Range picker
 */
export const ReportDateRangePicker = (props: ReportOrderDateFilterProps): ReactElement => {
  const { dateRange, onDateRangeChange } = props;

  /**
   * Apply the picked or cleared range.
   * @param {ReportOrderPickerValue} values - Picked dates
   * @returns {void} - Nothing
   */
  const handleRangeChange = (values: ReportOrderPickerValue): void => onDateRangeChange(toReportDateRange(values));

  return (
    <DatePicker.RangePicker
      aria-label="Event date range"
      value={[dateRange.startDate ? dayjs(dateRange.startDate) : null, dateRange.endDate ? dayjs(dateRange.endDate) : null]}
      format={REPORT_CONFIG.DATE_DISPLAY_FORMAT}
      placeholder={["Event from", "Event to"]}
      onChange={handleRangeChange}
      className="h-14 w-96 !rounded-full !px-5 [&_input]:!text-lg"
    />
  );
};

/**
 * Render the mobile event date range fields.
 * @param {ReportOrderDateFilterProps} props - Date filter props
 * @returns {ReactElement} - Start and end date fields
 */
export const ReportDateRangeFields = (props: ReportOrderDateFilterProps): ReactElement => {
  const { dateRange, onDateRangeChange } = props;

  /**
   * Apply a new start date.
   * @param {string} startDate - Selected start date
   * @returns {void} - Nothing
   */
  const handleStartDateChange = (startDate: string): void => onDateRangeChange(changeReportStartDate(dateRange, startDate));

  /**
   * Apply a new end date.
   * @param {string} endDate - Selected end date
   * @returns {void} - Nothing
   */
  const handleEndDateChange = (endDate: string): void => onDateRangeChange({ ...dateRange, endDate });

  return (
    <DateRangePicker
      startLabel="Event from"
      endLabel="Event to"
      startDate={dateRange.startDate}
      endDate={dateRange.endDate}
      onStartDateChange={handleStartDateChange}
      onEndDateChange={handleEndDateChange}
      className="w-full [&>div]:!flex-row [&_.ant-picker]:!rounded-full [&_.ant-picker]:!px-5 [&_input]:!text-lg"
    />
  );
};
