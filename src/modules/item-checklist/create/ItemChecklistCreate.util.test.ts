import type { ApiChecklist } from "../ItemChecklist.type";

import { findQuotationOrder, getChecklistData, getChecklistItems, getOrderItems, getOrderItemsEmptyText, getOrderItemRowKey, getQuotationOptions, ignoreManualChange, stopClickPropagation } from "./ItemChecklistCreate.util";

import type { ApiQuotation } from "@/modules/quotation/Quotation.type";
import type { ApiRentalOrder } from "@/modules/report/Report.type";

const quotation = {
  id: "quotation-1",
  quotation_no: "QUOT-1",
  transaction: {
    customer_name: "PT A",
    pic: { name: "Budi" },
    rental_transaction_items: [{ item_id: "item-1", item_name: "Speaker", qty: 1 }],
    rental_transaction_project: [{ items: [{ item_id: "item-2", item_name: "Mic", category_name: "Audio", qty: 2 }] }],
  },
} as never as ApiQuotation;

const order = { id: "order-1", quotation_id: "quotation-1", order_no: "ORD-1" } as never as ApiRentalOrder;

const checklist = {
  id: "chk-1",
  order_id: "order-1",
  items: [{ id: "entry-1", item_id: "item-1", item_name: "", description: "Speaker desc", qty: 2, sign: "Ani" }],
} as never as ApiChecklist;

describe("ItemChecklistCreate util", () => {
  it("should label quotation options with customer name and quotation number", () => {
    expect(getQuotationOptions([quotation])).toEqual([{ value: "quotation-1", label: "PT A — QUOT-1" }]);
  });

  it("should find the rental order linked to a quotation", () => {
    expect(findQuotationOrder([order], "quotation-1")).toBe(order);
    expect(findQuotationOrder([order], "quotation-2")).toBeUndefined();
  });

  it("should map order transaction and project items", () => {
    const rows = getOrderItems(quotation);

    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual(expect.objectContaining({ id: "item-1-0", category: "-", unit: "unit", sign: "Budi" }));
    expect(rows[1]).toEqual(expect.objectContaining({ id: "item-2-proj-0-0", category: "Audio", unit: "units" }));
    expect(getOrderItems()).toEqual([]);
  });

  it("should map checklist items with category lookup", () => {
    const rows = getChecklistItems(checklist, new Map([["item-1", "Audio"]]));

    expect(rows[0]).toEqual(expect.objectContaining({ itemName: "Speaker desc", category: "Audio", unit: "units" }));
  });

  it("should resolve create and edit data", () => {
    const createData = getChecklistData({ isEditMode: false, selectedQuotationId: "quotation-1", quotationsData: [quotation], ordersData: [order] });
    const editData = getChecklistData({ isEditMode: true, selectedQuotationId: "", detailData: checklist, quotationsData: [quotation], ordersData: [order], itemsData: [{ id: "item-1", category_name: "Audio" }, { id: "item-9" }], itemsStatus: true });

    expect(createData.orderOptions).toHaveLength(1);
    expect(createData.orderItems).toHaveLength(2);
    expect(createData.selectedOrder).toBe(order);
    expect(editData.selectedQuotationId).toBe("quotation-1");
    expect(editData.orderItems[0].category).toBe("Audio");
  });

  it("should expose row helpers", () => {
    const stopPropagation = jest.fn();

    stopClickPropagation({ stopPropagation } as never);

    expect(stopPropagation).toHaveBeenCalled();
    expect(ignoreManualChange()).toBeUndefined();
    expect(getOrderItemRowKey({ id: "row-1" } as never)).toBe("row-1");
    expect(getOrderItemsEmptyText("x")).toBe("No items matching search.");
    expect(getOrderItemsEmptyText("")).toBe("No items found for this order.");
  });
});
