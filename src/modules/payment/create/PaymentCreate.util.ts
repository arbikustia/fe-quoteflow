import { NON_DIGIT_PATTERN } from "@/constants/regex.constant";

import type { ApiPaymentSummary, PaymentAmountLimit, PaymentInvoiceOption, PaymentRequiredFields } from "../Payment.type";

/**
 * Convert formatted Rupiah input into digit-only value.
 * @param {string} value - Formatted input value
 * @returns {string} Digit-only value
 */
export const parseRupiahInput = (value: string): string => value.replace(NON_DIGIT_PATTERN, "");

/**
 * Format digit-only value as Indonesian Rupiah.
 * @param {string} value - Digit-only value
 * @returns {string} Formatted Rupiah value
 */
export const formatRupiahInput = (value: string): string => {
  if (!value) {
    return "";
  }

  return `Rp ${Number(value).toLocaleString("id-ID")}`;
};

/**
 * Get the stored grand total of the transaction linked to an invoice. The down payment is already deducted from it.
 * @param {PaymentInvoiceOption | null | undefined} invoice - Selected invoice
 * @returns {number | null} Grand total, or null when unavailable
 */
export const getInvoiceGrandTotal = (invoice?: PaymentInvoiceOption | null): number | null => {
  const grandTotal = invoice?.quotation?.transaction?.grand_total;

  return typeof grandTotal === "number" ? grandTotal : null;
};

/**
 * Get the remaining amount of an invoice from its payment summaries.
 * @param {ApiPaymentSummary[]} summaries - Payment summaries returned for the invoice search
 * @param {string} invoiceId - Selected invoice ID
 * @returns {number | null} Remaining amount, or null when unavailable
 */
export const getInvoiceRemainingAmount = (summaries: ApiPaymentSummary[], invoiceId: string): number | null => {
  const summary = summaries.find((item) => item.invoice_id === invoiceId);

  return typeof summary?.remaining_amount === "number" ? summary.remaining_amount : null;
};

/**
 * Get the down payment entered on the order of an invoice.
 * @param {PaymentInvoiceOption | null} invoice - Selected invoice
 * @param {ApiPaymentSummary[]} summaries - Payment summaries returned for the invoice search
 * @returns {number} Down payment, or 0 when there is none
 */
export const getInvoiceDownPayment = (invoice: PaymentInvoiceOption | null, summaries: ApiPaymentSummary[]): number => {
  const summary = summaries.find((item) => item.invoice_id === invoice?.id);

  return invoice?.quotation?.transaction?.down_payment ?? summary?.down_payment ?? 0;
};

/**
 * Resolve the maximum payment amount: the remaining amount when known, otherwise the stored grand total.
 * With a down payment, the stored grand total is what is left to pay, so it is labelled as the remaining amount.
 * @param {number | null} remainingAmount - Invoice remaining amount
 * @param {number | null} grandTotal - Stored transaction grand total
 * @param {number} [downPayment=0] - Order down payment
 * @returns {PaymentAmountLimit | null} Amount limit, or null when no limit is known
 */
export const getPaymentAmountLimit = (remainingAmount: number | null, grandTotal: number | null, downPayment = 0): PaymentAmountLimit | null => {
  if (remainingAmount !== null) {
    return { value: remainingAmount, label: "remaining amount" };
  }

  if (grandTotal !== null) {
    return { value: grandTotal, label: downPayment > 0 ? "remaining amount" : "grand total" };
  }

  return null;
};

/**
 * Build the error message when amount exceeds the allowed maximum.
 * @param {number | null} amount - Payment amount
 * @param {PaymentAmountLimit | null} [limit] - Maximum allowed amount
 * @returns {string | null} Error message or null
 */
export const getAmountLimitMessage = (amount: number | null, limit?: PaymentAmountLimit | null): string | null => {
  if (amount === null || !limit || amount <= limit.value) {
    return null;
  }

  return `Amount cannot be higher than ${limit.label} (${formatRupiahInput(String(limit.value)) || "Rp 0"}).`;
};

/**
 * Validate payment required fields.
 * @param {PaymentRequiredFields} fields - Payment field values
 * @returns {string | null} Error message or null
 */
export const validateRequiredPaymentFields = (fields: PaymentRequiredFields): string | null => {
  if (!fields.invoiceId) {
    return "Invoice is required.";
  }

  if (!fields.paymentMethodId) {
    return "Payment method is required.";
  }

  if (!fields.status) {
    return "Payment status is required.";
  }

  if (!fields.amount || fields.amount <= 0) {
    return "Amount must be greater than Rp 0.";
  }

  const amountLimitMessage = getAmountLimitMessage(fields.amount, fields.amountLimit);

  if (amountLimitMessage) {
    return amountLimitMessage;
  }

  if (!fields.paidAt) {
    return "Paid at is required.";
  }

  return null;
};

/**
 * Format date string into YYYY-MM-DD 00:00:00 for payment payload (the API reads `12-04-2026` as 12 April).
 * @param {string} value - Date string, `YYYY-MM-DD` or `MM-DD-YYYY` with an optional time
 * @returns {string} YYYY-MM-DD 00:00:00 formatted string, the value itself when it is not a date
 */
export const formatPaymentPaidAt = (value: string): string => {
  const [first = "", second = "", third = ""] = value.split(/[T ]/)[0].split("-");

  if (first.length === 4 && third) {
    return `${first}-${second.padStart(2, "0")}-${third.padStart(2, "0")} 00:00:00`;
  }

  if (third.length === 4) {
    return `${third}-${first.padStart(2, "0")}-${second.padStart(2, "0")} 00:00:00`;
  }

  return value;
};
