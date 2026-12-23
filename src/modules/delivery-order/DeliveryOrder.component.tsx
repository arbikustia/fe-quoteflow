import type * as React from "react";
import { FiDownload, FiEye } from "react-icons/fi";

import { Pagination } from "@/components/Pagination";
import { SearchFilter } from "@/components/SearchFilter";
import Table, { type TableColumn } from "@/components/Table";

import Layout from "@/app/layout";
import { PageLayout } from "@/app/shared/PageLayout";
import type { InvoiceData } from "@/modules/invoice/Invoice.type";
import { createRowActionHandler, getInvoiceRowKey, getInvoiceRowNumber } from "@/modules/invoice/Invoice.util";
import { formatIndonesianDateTime } from "@/utils/date.helpers";

import { DeliveryOrderMobileCard } from "./DeliveryOrder.helper";
import type { DeliveryOrderProps } from "./DeliveryOrder.type";

const ACTION_BUTTON_CLASS = "cursor-pointer rounded-3xl p-2.5 text-text-secondary hover:bg-action-primary-subtle hover:text-action-primary";

/**
 * Render row actions.
 * @param {InvoiceData} row - Delivery order row
 * @param {DeliveryOrderProps} props - Delivery order props
 * @returns {React.ReactElement} - Actions element
 */
const _renderActions = (row: InvoiceData, props: DeliveryOrderProps): React.ReactElement => (
  <div className="flex items-center justify-center gap-1">
    <button type="button" onClick={createRowActionHandler(row, props.onDownload)} className={ACTION_BUTTON_CLASS} title="Download PDF" aria-label="Download PDF">
      <FiDownload className="h-5 w-5" />
    </button>
    <button type="button" onClick={createRowActionHandler(row, props.onDetail)} className={ACTION_BUTTON_CLASS} title="View delivery order detail" aria-label="View delivery order detail">
      <FiEye className="h-5 w-5" />
    </button>
  </div>
);

/**
 * Render a plain text cell.
 * @param {string} value - Cell text
 * @returns {React.ReactElement} - Text cell
 */
const _renderText = (value: string): React.ReactElement => <span className="text-lg">{value}</span>;

/**
 * Build delivery order table columns, without any price column.
 * @param {DeliveryOrderProps} props - Delivery order props
 * @returns {TableColumn<InvoiceData>[]} - Table columns
 */
const _getColumns = (props: DeliveryOrderProps): TableColumn<InvoiceData>[] => [
  { key: "no", header: "No", align: "center", render: (_row, index) => _renderText(String(getInvoiceRowNumber(props.currentPage, props.pageSize, index))) },
  { key: "invoiceNumber", header: "Invoice No", render: (row) => <span className="text-lg font-medium">{row.invoiceNumber}</span> },
  { key: "customerName", header: "Customer Name", render: (row) => _renderText(row.customerName) },
  { key: "name", header: "Event Name", render: (row) => _renderText(row.name) },
  { key: "invoiceDate", header: "Date", render: (row) => _renderText(formatIndonesianDateTime(row.invoiceDate)) },
  { key: "startDate", header: "Event Start Date", render: (row) => _renderText(formatIndonesianDateTime(row.startDate)) },
  { key: "endDate", header: "Event End Date", render: (row) => _renderText(formatIndonesianDateTime(row.endDate)) },
  { key: "actions", header: "Action", align: "center", render: (row) => _renderActions(row, props) },
];

/**
 * Render loading, empty and error state messages.
 * @param {DeliveryOrderProps} props - Delivery order props
 * @returns {React.ReactElement | null} - State message element
 */
const _renderListState = (props: DeliveryOrderProps): React.ReactElement | null => {
  if (props.isLoading) {
    return <p role="status" className="animate-pulse py-10 text-center text-lg text-text-tertiary">Loading delivery orders…</p>;
  }

  if (props.errorMessage) {
    return <p className="py-10 text-center text-lg text-danger">Unable to load delivery orders.</p>;
  }

  if (props.isEmpty) {
    return <p className="py-10 text-center text-lg text-text-secondary">No delivery orders found.</p>;
  }

  return null;
};

/**
 * Render the desktop table view.
 * @param {DeliveryOrderProps} props - Delivery order props
 * @param {(event: React.ChangeEvent<HTMLInputElement>) => void} handleSearch - Search change handler
 * @returns {React.ReactElement} - Desktop table section
 */
const _renderTable = (props: DeliveryOrderProps, handleSearch: (event: React.ChangeEvent<HTMLInputElement>) => void): React.ReactElement => (
  <div className="hidden rounded-3xl border border-border-default bg-background-surface px-6 pb-6 pt-0 shadow-xs md:mt-6 md:flex md:flex-1 md:flex-col md:overflow-hidden lg:flex">
    <div className="flex items-center justify-between gap-4 border-b border-border-default py-6">
      <SearchFilter placeholder="Search delivery order" onChange={handleSearch} isRoundedFull={true} inputClassName="text-lg placeholder:text-lg" />
    </div>
    <div className="flex-1 overflow-auto">
      {_renderListState(props) ?? <Table data={props.paginatedData} columns={_getColumns(props)} isDetail={false} onRowClick={props.onRowClick} keyExtractor={getInvoiceRowKey} />}
    </div>
    <Pagination currentPage={props.currentPage} totalPages={props.totalPages} pageSize={props.pageSize} onPageChange={props.goToPage} onPageSizeChange={props.changePageSize} totalItems={props.totalCount} className="pt-4" />
  </div>
);

/**
 * Render the mobile card view.
 * @param {DeliveryOrderProps} props - Delivery order props
 * @param {(event: React.ChangeEvent<HTMLInputElement>) => void} handleSearch - Search change handler
 * @returns {React.ReactElement} - Mobile list section
 */
const _renderMobile = (props: DeliveryOrderProps, handleSearch: (event: React.ChangeEvent<HTMLInputElement>) => void): React.ReactElement => (
  <div className="flex min-w-0 flex-col gap-4 pb-16 pt-2 lg:hidden">
    <SearchFilter placeholder="Search delivery order" onChange={handleSearch} isRoundedFull={true} className="w-full sm:w-full" inputClassName="!h-16 text-xl placeholder:text-xl" />
    <div className="flex min-w-0 flex-col gap-4">
      {_renderListState(props) ?? props.paginatedData.map((invoice) => (
        <DeliveryOrderMobileCard key={invoice.id} deliveryOrder={invoice} onClick={props.onRowClick} />
      ))}
    </div>
    <Pagination currentPage={props.currentPage} totalPages={props.totalPages} pageSize={props.pageSize} onPageChange={props.goToPage} onPageSizeChange={props.changePageSize} totalItems={props.totalCount} isCompact={true} className="w-full rounded-3xl border border-border-default bg-background-surface px-5 py-4 shadow-xs" />
  </div>
);

/**
 * Render the delivery order list page.
 * @param {DeliveryOrderProps} props - Delivery order props
 * @returns {React.ReactElement} - Delivery order page
 */
export const DeliveryOrderComponent = (props: DeliveryOrderProps): React.ReactElement => {
  /**
   * Handle search input change.
   * @param {React.ChangeEvent<HTMLInputElement>} event - Search input change event
   * @returns {void} - No return value
   */
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>): void => props.setSearchTerm(event.target.value);

  return (
    <Layout pageTitle="Delivery Order List">
      <PageLayout title="Delivery Order List" subtitle="View delivery orders without prices" breadcrumbs={["Report", "Delivery Order"]} mobileHeaderClassName="px-0" mobileTitleClassName="text-4xl" onBack={props.onBack}>
        <div className="relative flex h-full flex-col bg-background-page px-0 pb-18 lg:-mt-4 lg:bg-transparent lg:px-0 lg:pb-0">
          {_renderMobile(props, handleSearch)}
          {_renderTable(props, handleSearch)}
        </div>
      </PageLayout>
    </Layout>
  );
};
