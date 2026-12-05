import { describe, jest } from "@jest/globals";
import test from "@/libs/unit-test";

import { InvoiceDetailComponent } from "./InvoiceDetail.component";

import type { ApiInvoice, InvoiceDetailState } from "../Invoice.type";

const mockGenerateInvoicePDF = jest.fn();
jest.mock("@/utils/pdfGenerator", () => ({
  generateInvoicePDF: (...args: unknown[]) => mockGenerateInvoicePDF(...args),
}));

jest.mock("@/app/layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const INVOICE: ApiInvoice = {
  id: "invoice-1",
  transaction_id: "invoice-transaction-1",
  invoice_no: "INV-001",
  invoice_date: "2026-10-27",
  due_date: "2026-11-27",
  notes: "Invoice generated from QUO-001",
  status: 1,
  created_at: "2026-10-27T14:03:28.926Z",
  updated_at: "2026-10-28T14:03:28.926Z",
  quotation: {
    id: "quotation-1",
    transaction_id: "invoice-transaction-1",
    quotation_no: "QUO-001",
    quotation_date: "2026-10-27",
    expired_at: "2026-11-27",
    notes: "Valid for thirty days",
    status: 2,
    created_at: "2026-10-27T14:03:28.926Z",
    updated_at: "2026-10-28T14:03:28.926Z",
    transaction: {
      id: "invoice-transaction-1",
      service_type_id: "service-1",
      service_type_name: "REGULER",
      order_type_id: "order-type-1",
      order_type_name: "Delivery",
      customer_name: "PT Example",
      customer_phone: "0812345678",
      address: "Jakarta",
      event_name: "Annual Gala",
      remarks: "Transaction global remark",
      start_at: "2026-12-01",
      end_at: "2026-12-02",
      subtotal: 1000000,
      service_fee: 100000,
      discount: 50000,
      grand_total: 1050000,
      status: 1,
      created_at: "2026-10-27T14:03:28.926Z",
      updated_at: "2026-10-28T14:03:28.926Z",
      rental_transaction_items: [{ item_id: "item-1", item_name: "Speaker", category_name: "Audio", qty: 2, price: 250000, subtotal: 500000, remark: "Main hall" }],
      rental_transaction_project: [{ id: "project-1", name: "Audio Package", remark: "Complete set", price: 500000, qty: 1, subtotal: 500000, items: [{ id: "project-item-1", item_id: "item-2", item_name: "Mixer", category_name: "Audio", qty: 1, price: 500000 }] }],
      rental_handovers: [],
      customer: { id: "customer-1", name: "PT Example", address: "Jakarta", phone_number: "0812345678", status: 1, created_at: "2026-01-01", updated_at: "2026-01-02" },
      pic: { id: "pic-1", name: "Sinta", status: 1, created_at: "2026-01-01", updated_at: "2026-01-02" },
      voucher: { id: "voucher-1", name: "October Promo", code: "OCT10", discount_percent: 10, status: 1, created_at: "2026-01-01", updated_at: "2026-01-02" },
    },
  },
  payments: [],
};

const createProps = (invoice: ApiInvoice | null = INVOICE): InvoiceDetailState => ({
  invoice,
  isLoading: false,
  isApproving: false,
  isConfirmOpen: false,
  errorMessage: null,
  goBack: jest.fn(),
  handleEdit: jest.fn(),
  openApproveModal: jest.fn(),
  closeApproveModal: jest.fn(),
  handleApprove: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
});

describe("InvoiceDetailComponent snapshot", (): void => {
  test.assertSnapshots(InvoiceDetailComponent, [
    { props: createProps(), desc: "should render the invoice detail" },
    { props: createProps(null), desc: "should render the empty state" },
  ]);
});
