import { useMemo, useState } from "react";

import { notify } from "@/components/Notification";

import type {
  ChecklistControls,
  ChecklistDataState,
  ChecklistFocusAt,
  ChecklistHandlers,
  ChecklistOrderItemRow,
  UseItemChecklistDataInput,
} from "./ItemChecklistCreate.type";
import { getChecklistData } from "./ItemChecklistCreate.util";

import { useGetRentalChecklistsQuery } from "@/services/rental-checklist.service";

const ALL_CHECKLISTS_PARAMS = { pageNumber: 1, pageSize: 1000, searchTerm: "" };

/**
 * Manage checklist form state.
 * @returns {ChecklistControls} - State and setters
 */
export const useItemChecklistFormState = (): ChecklistControls => {
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [focusAt, setFocusAt] = useState<ChecklistFocusAt>("moveOut");
  const [moveOutItemIds, setMoveOutItemIds] = useState<string[]>([]);
  const [moveInItemIds, setMoveInItemIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);
  const [highlightedRowId, setHighlightedRowId] = useState("");
  const [notFoundItemCode, setNotFoundItemCode] = useState("");

  return { selectedOrderId, setSelectedOrderId, focusAt, setFocusAt, moveOutItemIds, setMoveOutItemIds, moveInItemIds, setMoveInItemIds, searchTerm, setSearchTerm, saveErrorMessage, setSaveErrorMessage, highlightedRowId, setHighlightedRowId, notFoundItemCode, setNotFoundItemCode };
};

/**
 * Build the order change handler, which also tells the user when the order already has a checklist.
 * @param {ChecklistHandlers["handleOrderChange"]} onOrderChange - Order change handler of the form
 * @param {boolean} isEditMode - Whether an existing checklist is edited
 * @returns {ChecklistHandlers["handleOrderChange"]} - Order change handler
 */
const useChecklistOrderChange = (onOrderChange: ChecklistHandlers["handleOrderChange"], isEditMode: boolean): ChecklistHandlers["handleOrderChange"] => {
  const checklistsQuery = useGetRentalChecklistsQuery(ALL_CHECKLISTS_PARAMS, { skip: isEditMode });
  const checklists = checklistsQuery.data?.status ? checklistsQuery.data.data : [];

  return (orderId: string): void => {
    const existingChecklist = checklists.find((checklist) => checklist.order_id === orderId);

    onOrderChange(orderId);

    if (existingChecklist) {
      notify("warning", `This order already has checklist ${existingChecklist.checklist_no}. Edit that checklist to record Move In.`);
    }
  };
};

/**
 * Build checklist handlers.
 * @param {ChecklistControls} form - form controls
 * @param {boolean} isEditMode - whether an existing checklist is edited
 * @returns {ChecklistHandlers} - handlers
 */
export const useChecklistHandlers = (form: ChecklistControls, isEditMode: boolean): ChecklistHandlers => {
  /**
   * Handle order change.
   * @param {string} value - value
   * @returns {void} No return value
   */
  const resetForOrder = (value: string): void => {
    form.setSelectedOrderId(value);
    form.setMoveOutItemIds([]);
    form.setMoveInItemIds([]);
    form.setSearchTerm("");
    form.setNotFoundItemCode("");
    form.setSaveErrorMessage(null);
  };

  /**
   * Handle focus at change.
   * @param {string} value - value
   * @returns {void} No return value
   */
  const handleFocusAtChange = (value: string): void => {
    if (value === "moveIn" || value === "moveOut") {
      form.setFocusAt(value);
    }
  };

  /**
   * Handle search change.
   * @param {string} value - value
   * @returns {void} No return value
   */
  const handleSearchChange = (value: string): void => form.setSearchTerm(value);

  const handleOrderChange = useChecklistOrderChange(resetForOrder, isEditMode);

  return { handleOrderChange, handleFocusAtChange, handleSearchChange };
};

/**
 * Manage filtered order items.
 * @param {ChecklistOrderItemRow[]} orderItems - order items
 * @param {string} searchTerm - search term
 * @returns {ChecklistOrderItemRow[]} - filtered items
 */
export const useFilteredOrderItems = (orderItems: ChecklistOrderItemRow[], searchTerm: string): ChecklistOrderItemRow[] =>
  useMemo(() => {
    if (!searchTerm.trim()) {
      return orderItems;
    }

    const lower = searchTerm.toLowerCase();

    return orderItems.filter((item) => item.itemId.toLowerCase().includes(lower) || item.itemName.toLowerCase().includes(lower) || item.category.toLowerCase().includes(lower) || item.sign.toLowerCase().includes(lower));
  }, [orderItems, searchTerm]);

/**
 * Manage selected order and its items.
 * @param {UseItemChecklistDataInput} input - checklist data input
 * @returns {ChecklistDataState} - checklist data state
 */
export const useItemChecklistData = (input: UseItemChecklistDataInput): ChecklistDataState =>
  useMemo(
    (): ChecklistDataState => getChecklistData(input),
    [input.isEditMode, input.selectedOrderId, input.detailData, input.ordersData,
      input.ordersStatus, input.itemsData, input.itemsStatus],
  );
