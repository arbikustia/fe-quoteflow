import type { SyntheticEvent } from "react";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { getApiErrorMessage } from "@/libs/ApiRtkServices/apiRequest.util";

import { notify } from "@/components/Notification";

import type { PaymentAmountLimit, PaymentCreateFormState, PaymentCreatePayload, PaymentData, PaymentFormFields, PaymentInvoiceSelection, PaymentSubmitState } from "../Payment.type";

import { formatPaymentPaidAt, getInvoiceDownPayment, getInvoiceGrandTotal, getInvoiceRemainingAmount, getPaymentAmountLimit, validateRequiredPaymentFields } from "./PaymentCreate.util";

import { useCreatePaymentMutation, useGetAllInvoicesQuery, useGetAllPaymentMethodsQuery, useGetPaymentsQuery, useUpdatePaymentMutation } from "@/services/payment.service";

/**
 * Normalize payment payload date.
 * @param {PaymentCreatePayload} payload - Raw payment payload
 * @returns {PaymentCreatePayload} Normalized payment payload
 */
const _buildPayload = (payload: PaymentCreatePayload): PaymentCreatePayload => ({
  ...payload,
  paid_at: formatPaymentPaidAt(payload.paid_at),
});

/**
 * Validate payment submission values.
 * @param {PaymentCreatePayload} values - Payment values
 * @param {string} referenceNo - Reference number
 * @param {PaymentAmountLimit | null} amountLimit - Maximum allowed amount
 * @returns {string | null} Validation message
 */
const _validatePayload = (values: PaymentCreatePayload, referenceNo: string, amountLimit: PaymentAmountLimit | null): string | null =>
  validateRequiredPaymentFields({
    invoiceId: values.invoice_id,
    paymentMethodId: values.payment_method_id,
    status: String(values.status),
    amount: values.amount,
    paidAt: values.paid_at,
    referenceNo,
    amountLimit,
  });

/**
 * Manage payment form submission.
 * @param {string} [id] - Payment ID for edit mode
 * @returns {PaymentSubmitState} - Submission state and submit function
 */
const usePaymentSubmit = (id?: string): PaymentSubmitState => {
  const [createPayment, { isLoading: isCreating }] = useCreatePaymentMutation();
  const [updatePayment, { isLoading: isUpdating }] = useUpdatePaymentMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  /**
   * Submit payment payload.
   * @param {PaymentCreatePayload} values - Payment payload
   * @param {string} referenceNo - Payment reference number
   * @param {PaymentAmountLimit | null} amountLimit - Maximum allowed amount
   * @returns {Promise<string | null>} Error message when failed
   */
  const submit = async (values: PaymentCreatePayload, referenceNo: string, amountLimit: PaymentAmountLimit | null): Promise<string | null> => {
    setErrorMessage(null);
    const validationMessage = _validatePayload(values, referenceNo, amountLimit);

    if (validationMessage) {
      setErrorMessage(validationMessage);
      notify("error", validationMessage);

      return validationMessage;
    }

    const payload = _buildPayload(values);

    try {
      const response = id ? await updatePayment({ id, ...payload }).unwrap() : await createPayment(payload).unwrap();

      if (!response.status) {
        const message = response.messages.join(" ") || "Payment request failed.";

        setErrorMessage(message);

        return message;
      }

      return null;
    } catch (error) {
      const message = getApiErrorMessage(error, id ? "Unable to update payment. Please try again." : "Unable to create payment. Please try again.");

      setErrorMessage(message);

      return message;
    }
  };

  return { isSubmitting: isCreating || isUpdating, errorMessage, submit };
};

/**
 * Load invoice options and resolve the selected invoice with its grand total and amount limit.
 * The limit is the invoice remaining amount (payment summary `data[0].remaining_amount`) in create mode,
 * falling back to the grand total when no summary is available.
 * The returned grand total is before down payment; the remaining amount is null in edit mode, while loading and on error.
 * @param {string} invoiceId - Selected invoice ID
 * @param {boolean} isEditMode - Edit mode flag (remaining amount already includes the edited payment)
 * @returns {PaymentInvoiceSelection} Invoice selection state
 */
const useInvoiceSelection = (invoiceId: string, isEditMode: boolean): PaymentInvoiceSelection => {
  const invoiceQuery = useGetAllInvoicesQuery();
  const invoices = invoiceQuery.data?.status ? invoiceQuery.data.data : [];
  const selectedInvoice = invoices.find((invoice) => invoice.id === invoiceId) ?? null;
  const summaryQuery = useGetPaymentsQuery(
    { pageNumber: 1, pageSize: 10, searchTerm: selectedInvoice?.invoice_no ?? "" },
    { skip: !selectedInvoice || isEditMode, refetchOnMountOrArgChange: true },
  );
  const summaries = !isEditMode && summaryQuery.data?.status ? summaryQuery.data.data : [];
  const storedGrandTotal = getInvoiceGrandTotal(selectedInvoice);
  const downPayment = getInvoiceDownPayment(selectedInvoice, summaries);
  const grandTotal = storedGrandTotal === null ? null : storedGrandTotal + downPayment;
  const amountLimit = getPaymentAmountLimit(getInvoiceRemainingAmount(summaries, invoiceId), storedGrandTotal, downPayment);
  const isRemainingKnown = !isEditMode && !summaryQuery.isFetching && !summaryQuery.isError;
  const remainingAmount = isRemainingKnown && amountLimit ? amountLimit.value : null;

  return { invoices, selectedInvoice, grandTotal, downPayment, remainingAmount, amountLimit, isLoading: invoiceQuery.isLoading };
};

/**
 * Manage the payment form fields.
 * @param {PaymentData | null} routePayment - Payment being edited
 * @returns {PaymentFormFields} - Field values and setters
 */
const usePaymentFields = (routePayment: PaymentData | null): PaymentFormFields => {
  const [invoiceId, setInvoiceId] = useState(routePayment?.invoiceId ?? "");
  const [paymentMethodId, setPaymentMethodId] = useState(routePayment?.paymentMethodId ?? "");
  const [status, setStatus] = useState<string>(routePayment?.paymentStatus ? String(routePayment.paymentStatus) : "");
  const [amount, setAmount] = useState<number | null>(routePayment?.amount ?? null);
  const [paidAt, setPaidAt] = useState(routePayment?.paidAt ? routePayment.paidAt.slice(0, 16) : "");
  const [referenceNo, setReferenceNo] = useState(routePayment?.referenceNo ?? "");
  const [notes, setNotes] = useState(routePayment?.notes ?? "");
  const [isActive, setIsActive] = useState(routePayment?.status === "active");

  return { invoiceId, paymentMethodId, status, amount, paidAt, referenceNo, notes, isActive, setInvoiceId, setPaymentMethodId, setStatus, setAmount, setPaidAt, setReferenceNo, setNotes, handleStatusChange: setIsActive };
};

/**
 * Manage create and edit payment form state.
 * @returns {PaymentCreateFormState} - payment form state
 */
export const usePaymentCreate = (): PaymentCreateFormState => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const routePayment = location.state as PaymentData | null;
  const paymentMethodQuery = useGetAllPaymentMethodsQuery();
  const submission = usePaymentSubmit(id);
  const fields = usePaymentFields(routePayment);
  const { invoiceId, paymentMethodId, status, amount, paidAt, referenceNo, notes } = fields;
  const { invoices, selectedInvoice, grandTotal, downPayment, remainingAmount, amountLimit, isLoading: isLoadingInvoices } = useInvoiceSelection(invoiceId, Boolean(id));
  const paymentMethods = paymentMethodQuery.data?.status ? paymentMethodQuery.data.data : [];
  const isEditMode = Boolean(id);
  /**
   * Return to the previous page.
   * @returns {void} - Nothing
   */
  const goBack = (): void => { void navigate(-1); };

  /**
   * Submit payment form.
   * @param {SyntheticEvent} event - form submit event
   * @returns {Promise<void>} - completed request
   */
  const handleSubmit = async (event: SyntheticEvent): Promise<void> => {
    event.preventDefault();

    if (amount === null) {
      return;
    }

    const error = await submission.submit({
      invoice_id: invoiceId,
      payment_method_id: paymentMethodId,
      status: Number(status),
      amount,
      paid_at: paidAt,
      notes,
    }, referenceNo, amountLimit);

    if (error) {
      return;
    }

    void navigate("/document/payment", { state: { successMessage: isEditMode ? "Payment updated successfully." : "Payment created successfully." } });
  };

  return { ...fields, id, isEditMode, invoices, paymentMethods, selectedInvoice, grandTotal, downPayment, remainingAmount, amountLimit, isLoadingOptions: isLoadingInvoices || paymentMethodQuery.isLoading, isSubmitting: submission.isSubmitting, errorMessage: submission.errorMessage, isSubmitted: false, handleSubmit, goBack };
};
