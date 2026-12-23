import { useNavigate } from "react-router-dom";

import type { InvoiceData } from "@/modules/invoice/Invoice.type";
import { invoiceToQuoteData } from "@/modules/invoice/Invoice.util";
import { useLazyGetInvoiceByIdQuery } from "@/services/invoice.service";
import { generateDeliveryOrderPDF } from "@/utils/pdfGenerator";

import type { DeliveryOrderNavigation } from "./DeliveryOrder.type";

/**
 * Provide delivery order navigation and list actions.
 * @returns {DeliveryOrderNavigation} - Delivery order callbacks
 */
export const useDeliveryOrderNavigation = (): DeliveryOrderNavigation => {
  const navigate = useNavigate();
  const [getInvoice] = useLazyGetInvoiceByIdQuery();

  /**
   * Navigate back to the report menu.
   * @returns {void} - No return value
   */
  const onBack = (): void => { void navigate("/report/main"); };

  /**
   * Navigate to delivery order detail.
   * @param {InvoiceData} invoice - Selected invoice
   * @returns {void} - No return value
   */
  const onDetail = (invoice: InvoiceData): void => { void navigate(`/delivery-order/${invoice.id}`); };

  /**
   * Open detail for the clicked row.
   * @param {InvoiceData} invoice - Selected invoice
   * @returns {void} - No return value
   */
  const onRowClick = (invoice: InvoiceData): void => onDetail(invoice);

  /**
   * Download the delivery order PDF using complete invoice detail data.
   * @param {InvoiceData} invoice - Selected invoice
   * @returns {Promise<void>} - Completion promise
   */
  const onDownload = async (invoice: InvoiceData): Promise<void> => {
    const response = await getInvoice(invoice.id).unwrap();

    if (response.data) {
      await generateDeliveryOrderPDF(invoiceToQuoteData(response.data));
    }
  };

  return { onBack, onRowClick, onDetail, onDownload };
};
