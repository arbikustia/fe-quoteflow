import type { ApiRentalTransactionDetail, OrderItemPayload } from "../Order.type";

import type { OrderCreateFormState, OrderOptionsState } from "./OrderCreate.type";
import { buildEditForm, buildOrderPayload, calculateOrderTotals, validateOrderPricing, validateOrderStep } from "./OrderCreate.util";

const ITEM: OrderItemPayload = { item_id: "item-1", project_id: null, item_name: "Camera", qty: 1, price: 1_000_000, subtotal: 1_000_000, remark: "" };
const ORDER = {
  start_at: "2026-11-12 06:00:00",
  end_at: "2026-11-14 06:00:00",
  discount: 10,
  service_fee: 50_000,
  ppn: 11,
  down_payment: 500_000,
  rental_transaction_items: [ITEM],
} as Partial<ApiRentalTransactionDetail> as ApiRentalTransactionDetail;
const FORM: OrderCreateFormState = buildEditForm(ORDER);
const OPTIONS = { orderTypes: [], items: [] } as Partial<OrderOptionsState> as OrderOptionsState;

describe("OrderCreate pricing", (): void => {
  it("should add PPN to the grand total and only deduct down payment from the remaining amount", (): void => {
    expect(calculateOrderTotals([ITEM], FORM)).toEqual({
      subtotal: 2_000_000,
      discountAmount: 200_000,
      ppnAmount: 198_000,
      grandTotal: 2_048_000,
      remainingAmount: 1_548_000,
    });
  });

  it("should send PPN percentage, down payment, and a grand total after down payment", (): void => {
    expect(buildOrderPayload(FORM, [ITEM], [])).toMatchObject({ subtotal: 2_000_000, ppn: 11, down_payment: 500_000, grand_total: 1_548_000 });
  });

  it("should default PPN and down payment to zero for older orders", (): void => {
    expect(buildEditForm({ ...ORDER, ppn: null, down_payment: undefined })).toMatchObject({ ppn: 0, down_payment: 0 });
  });

  it("should reject a down payment above the grand total", (): void => {
    expect(validateOrderPricing({ ...FORM, down_payment: 2_048_000 })).toEqual({ isValid: true });
    expect(validateOrderPricing({ ...FORM, down_payment: 2_048_001 })).toEqual({ isValid: false, section: "pricing", message: "Down payment cannot exceed the grand total." });
  });

  it("should not block the items step on a down payment that is edited in review", (): void => {
    expect(validateOrderStep(2, { ...FORM, down_payment: 2_048_001 }, OPTIONS)).toEqual({ isValid: true });
  });
});
