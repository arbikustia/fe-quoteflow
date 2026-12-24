import type { ReactElement } from "react";
import { FiDownload } from "react-icons/fi";

import Layout from "@/app/layout";
import { PageLayout } from "@/app/shared/PageLayout";
import type { ApiInvoice } from "@/modules/invoice/Invoice.type";
import {
  renderDetailField,
  renderGlobalRemarkSection,
  renderItemsSection,
  renderProjectsSection,
  renderTransactionSummarySection,
} from "@/modules/quotation/detail/QuotationDetail.helper";
import { formatDate } from "@/modules/quotation/detail/QuotationDetail.util";

import type { DeliveryOrderDetailState } from "../DeliveryOrder.type";

/**
 * Render the delivery order overview.
 * @param {ApiInvoice} invoice - Invoice response
 * @returns {ReactElement} - Overview section
 */
const _renderOverview = (invoice: ApiInvoice): ReactElement => (
  <section className="min-w-0 rounded-3xl border border-border-strong bg-accent-50 p-5 shadow-small sm:p-6 dark:bg-accent-950/40 dark:[&_dt]:text-text-secondary">
    <p className="text-lg font-semibold uppercase tracking-widest text-text-tertiary dark:text-text-secondary">Delivery Order</p>
    <div className="mt-1 flex flex-wrap items-center gap-3">
      <h2 className="break-all text-2xl font-bold tracking-tight text-text-primary sm:break-words lg:text-3xl">{invoice.invoice_no}</h2>
      <span className="inline-flex w-fit rounded-full bg-action-primary-subtle px-3.5 py-1 text-lg font-bold uppercase tracking-wide text-action-primary">
        {invoice.quotation.transaction.service_type_name}
      </span>
    </div>
    <dl className="mt-4 grid grid-cols-1 gap-x-8 border-t border-border-default sm:mt-5 sm:grid-cols-3">
      {renderDetailField("Date", formatDate(invoice.invoice_date))}
      {renderDetailField("Quotation No", invoice.quotation.quotation_no)}
      {renderDetailField("Created At", formatDate(invoice.created_at))}
    </dl>
  </section>
);

/**
 * Render delivery order content without any price, pricing summary or voucher.
 * @param {ApiInvoice} invoice - Invoice response
 * @returns {ReactElement} - Detail sections
 */
const _renderDetails = (invoice: ApiInvoice): ReactElement => {
  const transaction = invoice.quotation.transaction;
  const isProject = transaction.service_type_name.toUpperCase() === "PROJECT";

  return (
    <div className="w-full space-y-4 pb-32 lg:pb-8">
      {_renderOverview(invoice)}
      <div className="min-w-0 lg:[&_dl]:grid-cols-3 xl:[&_dl]:grid-cols-4">
        {renderTransactionSummarySection(transaction)}
      </div>
      {renderGlobalRemarkSection(transaction.remarks ?? "")}
      {isProject
        ? renderProjectsSection(transaction.rental_transaction_project, true, false)
        : renderItemsSection(transaction.rental_transaction_items, false)}
    </div>
  );
};

/**
 * Render the download action for desktop and mobile.
 * @param {DeliveryOrderDetailState} props - Detail state
 * @returns {ReactElement | null} - Header action
 */
const _renderHeaderActions = (props: DeliveryOrderDetailState): ReactElement | null => {
  if (!props.invoice) {
    return null;
  }

  return (
    <button type="button" onClick={props.handleDownload} className="inline-flex h-11 items-center gap-2 rounded-3xl bg-action-primary px-4 text-lg font-semibold text-white transition-opacity hover:opacity-90">
      <FiDownload className="h-5 w-5" aria-hidden="true" />
      Download PDF
    </button>
  );
};

/**
 * Render the delivery order detail page.
 * @param {DeliveryOrderDetailState} props - Detail state
 * @returns {ReactElement} - Delivery order detail page
 */
export const DeliveryOrderDetailComponent = (props: DeliveryOrderDetailState): ReactElement => (
  <Layout pageTitle="Delivery Order Detail">
    <PageLayout title="Delivery Order Detail" subtitle="View delivery order items without prices" breadcrumbs={["Report", "Delivery Order", "Detail"]} headerRight={_renderHeaderActions(props)} mobileHeaderClassName="px-0" mobileTitleClassName="text-4xl" onBack={props.goBack}>
      <div className="relative flex h-full flex-col bg-background-page px-0 pb-18 lg:-mt-4 lg:bg-transparent lg:px-0 lg:pb-0">
        {props.isLoading && <p role="status" className="animate-pulse py-10 text-center text-lg text-text-tertiary">Loading delivery order…</p>}
        {!props.isLoading && props.errorMessage && <div role="alert" className="mb-4 rounded-3xl border border-danger bg-danger-subtle p-5 text-lg font-medium text-danger-strong">{props.errorMessage}</div>}
        {!props.isLoading && !props.errorMessage && !props.invoice && <div className="rounded-3xl border border-border-default bg-background-surface p-8 text-center text-lg text-text-secondary">Delivery order detail is unavailable.</div>}
        {!props.isLoading && props.invoice && _renderDetails(props.invoice)}
      </div>
    </PageLayout>
  </Layout>
);
