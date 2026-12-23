import type { MouseEvent } from "react";

import type { SelectOption } from "@/components/Select";

import type { ApiChecklist } from "../ItemChecklist.type";

import type {
  ChecklistDataState,
  ChecklistOrderItemRow,
  OrderItemSource,
  UseItemChecklistDataInput,
} from "./ItemChecklistCreate.type";

import type { ApiQuotation } from "@/modules/quotation/Quotation.type";
import type { ApiRentalOrder } from "@/modules/report/Report.type";

/**
 * Map quotations to select options.
 * @param {ApiQuotation[]} quotations - quotations
 * @returns {SelectOption[]} - quotation select options
 */
export const getQuotationOptions = (quotations: ApiQuotation[]): SelectOption[] =>
  quotations.map((quotation) => ({
    value: quotation.id,
    label: `${quotation.transaction.customer_name} — ${quotation.quotation_no}`,
  }));

/**
 * Find the rental order created from a quotation; checklists are saved against this order.
 * @param {ApiRentalOrder[]} orders - rental orders
 * @param {string} quotationId - quotation id
 * @returns {ApiRentalOrder | undefined} - linked order, or undefined when the quotation has none yet
 */
export const findQuotationOrder = (orders: ApiRentalOrder[], quotationId: string): ApiRentalOrder | undefined =>
  orders.find((order) => order.quotation_id === quotationId);

/**
 * Map an existing checklist to form rows.
 * @param {ApiChecklist} checklist - existing checklist
 * @param {Map<string, string>} categories - category lookup
 * @returns {ChecklistOrderItemRow[]} - mapped checklist items
 */
export const getChecklistItems = (
  checklist: ApiChecklist,
  categories: Map<string, string>,
): ChecklistOrderItemRow[] => checklist.items.map((item) => ({
  id: item.id,
  itemId: item.item_id,
  itemName: item.item_name || item.description,
  category: categories.get(item.item_id) ?? "-",
  qty: item.qty,
  unit: item.qty === 1 ? "unit" : "units",
  moveOut: "",
  moveIn: "",
  sign: item.sign,
}));

/**
 * Map one order item to a form row.
 * @param {OrderItemSource} item - order item
 * @param {string} id - row id
 * @param {string} picName - person in charge name
 * @returns {ChecklistOrderItemRow} - mapped checklist item
 */
const _getOrderItem = (
  item: OrderItemSource,
  id: string,
  picName: string,
): ChecklistOrderItemRow => ({
  id,
  itemId: item.item_id,
  itemName: item.item_name ?? "",
  category: item.category_name ?? "-",
  qty: item.qty,
  unit: item.qty === 1 ? "unit" : "units",
  moveOut: "",
  moveIn: "",
  sign: picName,
});

/**
 * Map a quotation to form rows.
 * @param {ApiQuotation} [quotation] - quotation
 * @returns {ChecklistOrderItemRow[]} - order items rows
 */
export const getOrderItems = (quotation?: ApiQuotation): ChecklistOrderItemRow[] => {
  if (!quotation) {
    return [];
  }

  const { transaction } = quotation;
  const picName = transaction.pic?.name ?? "-";
  const rows = (transaction.rental_transaction_items ?? []).map((item, index) =>
    _getOrderItem({ ...item, item_id: item.item_id ?? "" }, `${item.item_id ?? ""}-${index}`, picName));

  (transaction.rental_transaction_project ?? []).forEach((project, projectIndex) => {
    project.items?.forEach((item, itemIndex) => {
      rows.push(_getOrderItem({ ...item, item_id: item.item_id ?? "" }, `${item.item_id ?? ""}-proj-${projectIndex}-${itemIndex}`, picName));
    });
  });

  return rows;
};

/**
 * Build the item category lookup.
 * @param {UseItemChecklistDataInput} input - checklist data input
 * @returns {Map<string, string>} - item category lookup map
 */
const _getCategories = (input: UseItemChecklistDataInput): Map<string, string> => {
  const categories = new Map<string, string>();

  if (input.itemsStatus && input.itemsData) {
    input.itemsData.forEach((item) => {
      if (item.category_name) {
        categories.set(item.id, item.category_name);
      }
    });
  }

  return categories;
};

/**
 * Resolve checklist form data from API query results.
 * @param {UseItemChecklistDataInput} input - checklist data input
 * @returns {ChecklistDataState} - checklist form state
 */
export const getChecklistData = (input: UseItemChecklistDataInput): ChecklistDataState => {
  const { ordersData: orders, quotationsData: quotations } = input;
  const checklist = input.detailData ?? null;
  const selectedOrder = input.isEditMode
    ? orders.find((order) => order.id === checklist?.order_id)
    : findQuotationOrder(orders, input.selectedQuotationId);
  const selectedQuotationId = input.isEditMode ? selectedOrder?.quotation_id ?? "" : input.selectedQuotationId;
  const orderItems = input.isEditMode && checklist
    ? getChecklistItems(checklist, _getCategories(input))
    : getOrderItems(quotations.find((quotation) => quotation.id === selectedQuotationId));

  return {
    orderOptions: getQuotationOptions(quotations),
    selectedQuotationId,
    selectedOrder,
    checklist,
    orderItems,
  };
};

/**
 * Get the table row key of an order item.
 * @param {ChecklistOrderItemRow} row - Order item row
 * @returns {string} Row key
 */
export const getOrderItemRowKey = (row: ChecklistOrderItemRow): string => row.id;

/**
 * Get the empty-state text for the items list.
 * @param {string} searchTerm - Active search term
 * @returns {string} Empty-state text
 */
export const getOrderItemsEmptyText = (searchTerm: string): string => searchTerm ? "No items matching search." : "No items found for this order.";

/**
 * Stop a click from bubbling to the table row.
 * @param {MouseEvent} event - Click event
 * @returns {void} No return value
 */
export const stopClickPropagation = (event: MouseEvent): void => event.stopPropagation();

/**
 * Ignore manual checkbox changes; move status is set only by barcode scan.
 * @returns {void} No return value
 */
export const ignoreManualChange = (): void => undefined;
