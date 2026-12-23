import { useNavigate, useParams } from "react-router-dom";

import { invoiceToQuoteData } from "@/modules/invoice/Invoice.util";
import { useGetInvoiceByIdQuery } from "@/services/invoice.service";
import { generateDeliveryOrderPDF } from "@/utils/pdfGenerator";

import type { DeliveryOrderDetailState } from "../DeliveryOrder.type";

/**
 * Resolve the delivery order detail error message.
 * @param {boolean} hasError - Query error state
 * @param {boolean} isMissingData - Missing response data state
 * @returns {string | null} - Error message
 */
const _resolveErrorMessage = (hasError: boolean, isMissingData: boolean): string | null => {
  if (hasError) {
    return "Unable to load delivery order detail.";
  }

  if (isMissingData) {
    return "Delivery order detail is unavailable.";
  }

  return null;
};

/**
 * Load the invoice behind a delivery order and expose its actions.
 * @returns {DeliveryOrderDetailState} - Delivery order detail state
 */
export const useDeliveryOrderDetail = (): DeliveryOrderDetailState => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data, error, isLoading } = useGetInvoiceByIdQuery(id ?? "", { skip: !id, refetchOnMountOrArgChange: true });
  const invoice = data?.status && data.data ? data.data : null;

  /**
   * Navigate back from the delivery order detail.
   * @returns {void} - No return value
   */
  const goBack = (): void => { void navigate(-1); };

  /**
   * Download the delivery order PDF.
   * @returns {void} - No return value
   */
  const handleDownload = (): void => {
    if (invoice) {
      void generateDeliveryOrderPDF(invoiceToQuoteData(invoice));
    }
  };

  return {
    invoice,
    isLoading,
    errorMessage: _resolveErrorMessage(Boolean(error), Boolean(data && !data.status)),
    goBack,
    handleDownload,
  };
};
