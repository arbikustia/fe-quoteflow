import type { ApiInvoice, InvoiceData, InvoicePagination } from "@/modules/invoice/Invoice.type";

export type DeliveryOrderNavigation = {
  onBack: () => void;
  onRowClick: (invoice: InvoiceData) => void;
  onDetail: (invoice: InvoiceData) => void;
  onDownload: (invoice: InvoiceData) => Promise<void>;
};

export type DeliveryOrderProps = InvoicePagination & DeliveryOrderNavigation;

export type DeliveryOrderMobileCardProps = {
  deliveryOrder: InvoiceData;
  onClick: (invoice: InvoiceData) => void;
};

export type DeliveryOrderDetailState = {
  invoice: ApiInvoice | null;
  isLoading: boolean;
  errorMessage: string | null;
  goBack: () => void;
  handleDownload: () => void;
};
