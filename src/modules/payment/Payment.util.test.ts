import { buildPaymentEntries, createPaymentRowActionHandler } from "./Payment.util";
import type { ApiPaymentSummary, PaymentData } from "./Payment.type";

describe("createPaymentRowActionHandler", (): void => {
  it("should call the action without bubbling to the row click", (): void => {
    const action = jest.fn();
    const stopPropagation = jest.fn();
    const payment = { id: "p1" } as PaymentData;

    createPaymentRowActionHandler(payment, action)({ stopPropagation } as unknown as React.MouseEvent);

    expect(stopPropagation).toHaveBeenCalled();
    expect(action).toHaveBeenCalledWith(payment);
  });
});

describe("buildPaymentEntries", (): void => {
  const summary: ApiPaymentSummary = {
    invoice_id: "i1", invoice_no: "INV-1", customer_name: "PT Example", grand_total: 1000000, total_paid: 200000, remaining_amount: 800000, status: "Belum Lunas",
    payments: [{ id: "p1", payment_method_id: "m1", payment_method_name: "BCA", amount: 200000, paid_at: "2026-12-24 00:00:00", notes: "" }],
  };

  it("should put the order down payment first", (): void => {
    const entries = buildPaymentEntries({ ...summary, down_payment: 500000 });

    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({ payment_method_name: "Down Payment", amount: 500000 });
    expect(entries[1]).toEqual(summary.payments[0]);
  });

  it("should only return recorded payments when there is no down payment", (): void => {
    expect(buildPaymentEntries(summary)).toEqual(summary.payments);
    expect(buildPaymentEntries({ ...summary, down_payment: 0 })).toEqual(summary.payments);
    expect(buildPaymentEntries({ ...summary, down_payment: null })).toEqual(summary.payments);
  });
});
