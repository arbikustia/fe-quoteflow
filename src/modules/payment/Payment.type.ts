import type * as React from "react";

export type ApiPayment = {
  id: string;
  invoice_id: string;
  payment_method_id: string;
  amount?: number;
  paid_at: string;
  reference_no: string;
  notes: string;
  status: number;
  created_at: string;
  updated_at: string;
  invoice?: {
    invoice_no: string;
    customer?: {
      name: string;
    };
  };
};

export type ApiPaymentSummaryPayment = {
  id: string;
  payment_method_id: string;
  payment_method_name: string;
  amount: number;
  paid_at: string;
  notes: string;
};

export type ApiPaymentSummary = {
  invoice_id: string;
  invoice_no: string;
  customer_name: string;
  grand_total: number;
  total_paid: number;
  remaining_amount: number;
  down_payment?: number | null;
  status: string;
  payments: ApiPaymentSummaryPayment[];
};

export type PaymentInvoiceListResponse = { status: boolean; data: PaymentInvoiceOption[]; messages: string[] };
export type PaymentMethodListResponse = { status: boolean; data: PaymentMethodOption[]; messages: string[] };

export type PaymentListResponse = {
  status: boolean;
  data: ApiPaymentSummary[];
  messages: string[];
  page_number: number;
  total_pages: number;
  page_size: number;
  total_count: number;
  has_previous: boolean;
  has_next: boolean;
};

export type PaymentListParams = { pageNumber: number; pageSize: number; searchTerm: string };
export type PaymentCreatePayload = {
  invoice_id: string;
  payment_method_id: string;
  status: number;
  amount: number;
  paid_at: string;
  reference_no?: string;
  notes: string;
};
export type PaymentCreateResponse = { status: boolean; data: ApiPayment | null; messages: string[] };
export type PaymentDetailResponse = { status: boolean; data: ApiPaymentSummary | null; messages: string[] };
export type PaymentInvoiceTransaction = { customer_name?: string; event_name?: string; start_at?: string; end_at?: string; grand_total?: number; down_payment?: number | null };
export type PaymentInvoiceOption = { id: string; invoice_no: string; customer_name?: string; event_name?: string; quotation?: { quotation_no?: string; transaction?: PaymentInvoiceTransaction | null } | null };
export type PaymentMethodOption = { id: string; name: string };
export type PaymentRequiredFields = {
  invoiceId: string;
  paymentMethodId: string;
  status?: string | number;
  amount: number | null;
  paidAt: string;
  referenceNo?: string;
  amountLimit?: PaymentAmountLimit | null;
};

export type PaymentAmountLimit = { value: number; label: string };
export type PaymentInvoiceSelection = {
  invoices: PaymentInvoiceOption[];
  selectedInvoice: PaymentInvoiceOption | null;
  grandTotal: number | null;
  downPayment: number;
  remainingAmount: number | null;
  amountLimit: PaymentAmountLimit | null;
  isLoading: boolean;
};

export type PaymentCreateFormState = {
  id?: string;
  isEditMode?: boolean;
  isActive?: boolean;
  invoices: PaymentInvoiceOption[];
  paymentMethods: PaymentMethodOption[];
  selectedInvoice?: PaymentInvoiceOption | null;
  grandTotal?: number | null;
  downPayment?: number;
  remainingAmount?: number | null;
  amountLimit?: PaymentAmountLimit | null;
  invoiceId: string;
  paymentMethodId: string;
  status: string;
  amount: number | null;
  paidAt: string;
  referenceNo?: string;
  notes: string;
  isLoadingOptions: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  isSubmitted: boolean;
  handleSubmit: (event: React.SyntheticEvent) => Promise<void>;
  setInvoiceId: (value: string) => void;
  setPaymentMethodId: (value: string) => void;
  setStatus: (value: string) => void;
  setAmount: (value: number | null) => void;
  setPaidAt: (value: string) => void;
  setReferenceNo?: (value: string) => void;
  setNotes: (value: string) => void;
  handleStatusChange: (value: boolean) => void;
  goBack: () => void;
};

export type PaymentData = {
  id: string;
  invoiceId: string;
  paymentMethodId: string;
  invoiceNo: string;
  customerName: string;
  amount: number;
  paidAt: string;
  referenceNo: string;
  notes: string;
  status: "active" | "inactive";
  statusLabel?: string;
  paymentStatus?: number;
  grandTotal?: number;
  remainingAmount?: number;
  createdAt: string;
};

export type PaymentMobileCardProps = {
  payment: PaymentData;
  onClick: (payment: PaymentData) => void;
};

export type PaymentFieldErrors = {
  amountError: string | null;
  invoiceError: string | null;
  paidAtError: string | null;
  paymentMethodError: string | null;
  statusError: string | null;
};

export type PaymentSelectFieldConfig = {
  errorMessage: string | null;
  id: string;
  label: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
  placeholder: string;
  value: string;
};

export type PaymentHandlers = {
  handleAmountChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  handleNotes: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handlePaidAt: (value: string) => void;
};

export type PaymentFormFieldsConfig = PaymentFieldErrors &
  PaymentHandlers & {
    amountValue: string;
    invoiceOptions: Array<{ label: string; value: string }>;
    methodOptions: Array<{ label: string; value: string }>;
    props: PaymentCreateFormState;
  };

export type PaymentFormFields = Required<Pick<PaymentCreateFormState, "invoiceId" | "paymentMethodId" | "status" | "amount" | "paidAt" | "referenceNo" | "notes" | "isActive" | "setInvoiceId" | "setPaymentMethodId" | "setStatus" | "setAmount" | "setPaidAt" | "setReferenceNo" | "setNotes" | "handleStatusChange">>;

export type PaymentEditFormState = PaymentCreateFormState & {
  id: string;
  isEditMode: boolean;
  isActive: boolean;
  handleStatusChange: (value: boolean) => void;
};

export type PaymentPagination = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  paginatedData: PaymentData[];
  totalCount: number;
  isLoading: boolean;
  errorMessage: string | null;
  isMissingData: boolean;
  isEmpty: boolean;
  goToPage: (page: number) => void;
  changePageSize: (size: number) => void;
  setSearchTerm: (value: string) => void;
};

export type PaymentProps = PaymentPagination & {
  onBack: () => void;
  onCreate?: () => void;
  onDetail?: (payment: PaymentData) => void;
  onRowClick: (payment: PaymentData) => void;
};

export type PaymentDetailState = {
  payment: PaymentData | null;
  paymentEntries: ApiPaymentSummaryPayment[];
  linkedInvoice?: PaymentInvoiceOption | null;
  methodName?: string;
  isLoading: boolean;
  errorMessage: string | null;
  goBack: () => void;
  handleStatus: () => void;
};

export type PaymentNavigation = Pick<PaymentProps, "onBack" | "onCreate" | "onDetail" | "onRowClick">;

export type PaymentRowAction = (payment: PaymentData) => void;

export type PaymentSubmitState = {
  isSubmitting: boolean;
  errorMessage: string | null;
  submit: (values: PaymentCreatePayload, referenceNo: string, amountLimit: PaymentAmountLimit | null) => Promise<string | null>;
};

export type PaymentDetailNavigation = Pick<PaymentDetailState, "goBack" | "handleStatus">;

export type PaymentDetailRouteState = { payment?: PaymentData } | PaymentData | null;
