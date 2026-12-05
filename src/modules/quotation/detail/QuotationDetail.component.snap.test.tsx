import { describe, jest } from "@jest/globals";
import test from "@/libs/unit-test";

import { QuotationDetailComponent } from "./QuotationDetail.component";

import type { ApiQuotation, QuotationDetailState } from "../Quotation.type";

const mockGenerateQuotationPDF = jest.fn();
jest.mock("@/utils/pdfGenerator", () => ({
  generateQuotationPDF: (...args: unknown[]) => mockGenerateQuotationPDF(...args),
}));

jest.mock("@/app/layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const QUOTATION: ApiQuotation = {
  id: "quotation-1",
  transaction_id: "transaction-1",
  quotation_no: "QUO-001",
  quotation_date: "2026-10-27T14:03:28.926Z",
  expired_at: "2026-11-27T14:03:28.926Z",
  notes: "Valid for thirty days",
  status: 1,
  created_at: "2026-10-27T14:03:28.926Z",
  updated_at: "2026-10-28T14:03:28.926Z",
  transaction: {
    id: "transaction-1",
    service_type_id: "service-1",
    service_type_name: "REGULER",
    order_type_id: "order-type-1",
    order_type_name: "Delivery",
    customer_name: "PT Example",
    customer_phone: "0812345678",
    address: "Jakarta",
    event_name: "Annual Gala",
    remarks: "Transaction global remark",
    start_at: "2026-12-01T08:00:00.000Z",
    end_at: "2026-12-02T18:00:00.000Z",
    subtotal: 1000000,
    service_fee: 100000,
    discount: 5,
    grand_total: 1050000,
    status: 1,
    created_at: "2026-10-27T14:03:28.926Z",
    updated_at: "2026-10-28T14:03:28.926Z",
    rental_transaction_items: [{ item_id: "item-1", item_name: "Speaker", qty: 2, price: 250000, subtotal: 500000, remark: "Main hall" }],
    rental_transaction_project: [{ id: "project-1", name: "Audio Package", remark: "Complete set", price: 500000, qty: 1, subtotal: 500000, items: [{ id: "project-item-1", item_id: "item-2", item_name: "Mixer", category_name: "Audio", qty: 1, price: 500000 }] }],
    rental_handovers: [],
    customer: { id: "customer-1", name: "Master Customer", address: "Master Address", phone_number: "0800000000", status: 1, created_at: "2026-01-01", updated_at: "2026-01-02" },
    pic: { id: "pic-1", name: "Sinta", status: 1, created_at: "2026-01-01", updated_at: "2026-01-02" },
    voucher: { id: "voucher-1", name: "October Promo", code: "OCT10", discount_percent: 10, status: 1, created_at: "2026-01-01", updated_at: "2026-01-02" },
  },
};

const createProps = (quotation: ApiQuotation | null = QUOTATION): QuotationDetailState => ({
  quotation,
  itemCategories: new Map([["item-1", "Audio System"]]),
  isLoading: false,
  isApproving: false,
  isConfirmOpen: false,
  errorMessage: null,
  goBack: jest.fn(),
  openApproveModal: jest.fn(),
  closeApproveModal: jest.fn(),
  handleEdit: jest.fn(),
  handleApprove: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
});

describe("QuotationDetailComponent snapshot", (): void => {
  test.assertSnapshots(QuotationDetailComponent, [
    { props: createProps(), desc: "should render the quotation detail" },
    { props: createProps(null), desc: "should render the empty state" },
  ]);
});
