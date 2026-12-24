import type * as React from "react";

import type { ApiPaymentSummary, ApiPaymentSummaryPayment, PaymentData, PaymentRowAction } from "./Payment.type";

/**
 * Create a row action click handler that does not bubble up to the table row click.
 * @param {PaymentData} payment - Payment of the row
 * @param {PaymentRowAction} action - Row action callback
 * @returns {(event: React.MouseEvent) => void} - Action button click handler
 */
export const createPaymentRowActionHandler = (payment: PaymentData, action: PaymentRowAction): ((event: React.MouseEvent) => void) => (event: React.MouseEvent): void => {
  event.stopPropagation();
  action(payment);
};

/**
 * Build payment history entries. The down payment entered on the order is not part of `payments`, so it is listed first.
 * @param {ApiPaymentSummary} summary - Payment summary of the invoice
 * @returns {ApiPaymentSummaryPayment[]} - History entries
 */
export const buildPaymentEntries = (summary: ApiPaymentSummary): ApiPaymentSummaryPayment[] => {
  const payments = summary.payments ?? [];
  const downPayment = summary.down_payment ?? 0;

  if (downPayment <= 0) {
    return payments;
  }

  return [
    { id: "down-payment", payment_method_id: "", payment_method_name: "Down Payment", amount: downPayment, paid_at: "", notes: "Entered when the order was created" },
    ...payments,
  ];
};
