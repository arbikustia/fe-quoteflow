import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useMasterActivityLog } from "@/hooks/useMasterActivityLog";

import type { ApiChecklist } from "../ItemChecklist.type";

import type { ChecklistControls, ChecklistCreateFormState, ChecklistLogicState } from "./ItemChecklistCreate.type";
import { useChecklistHandlers, useFilteredOrderItems, useItemChecklistData, useItemChecklistFormState } from "./ItemChecklistForm.hook";
import { useItemChecklistSaveHandler } from "./ItemChecklistSave.hook";
import { useItemChecklistScan } from "./ItemChecklistScan.hook";

import type { ApiQuotation } from "@/modules/quotation/Quotation.type";
import type { ApiRentalOrder } from "@/modules/report/Report.type";
import { useGetAllItemsQuery } from "@/services/master-item.service";
import { useGetQuotationOptionsQuery } from "@/services/quotation.service";
import {
  useCreateRentalChecklistMutation,
  useGetRentalChecklistByIdQuery,
  useUpdateRentalChecklistMutation,
} from "@/services/rental-checklist.service";
import { useGetRentalOrderOptionsQuery } from "@/services/rental-order.service";

/**
 * Fill the form from the loaded checklist once per id.
 * @param {ChecklistControls} form - Checklist form state
 * @param {ApiChecklist | null} checklist - Loaded checklist
 * @param {string} [id] - Checklist ID
 * @returns {void} - No return value
 */
const useInitializeChecklist = (form: ChecklistControls, checklist: ApiChecklist | null, id?: string): void => {
  const initializedChecklistId = useRef<string | null>(null);

  useEffect((): void => {
    if (!id || !checklist || initializedChecklistId.current === id) {
      return;
    }

    initializedChecklistId.current = id;
    form.setMoveOutItemIds(checklist.items.filter((item) => item.move_out).map((item) => item.id));
    form.setMoveInItemIds(checklist.items.filter((item) => item.move_in).map((item) => item.id));
  }, [id, checklist, form]);
};

const NO_QUOTATIONS: ApiQuotation[] = [];
const NO_ORDERS: ApiRentalOrder[] = [];

/**
 * Custom hook logic for ItemChecklist.
 * @returns {ChecklistLogicState} - Logic state
 */
const useItemChecklistLogic = (): ChecklistLogicState => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const [createChecklist, { isLoading: isCreating }] = useCreateRentalChecklistMutation();
  const [updateChecklist, { isLoading: isUpdating }] = useUpdateRentalChecklistMutation();
  const { logCreate, logEdit } = useMasterActivityLog("Item Checklist");
  const detailQuery = useGetRentalChecklistByIdQuery(id ?? "", { skip: !id });

  const quotationsQuery = useGetQuotationOptionsQuery();
  const ordersQuery = useGetRentalOrderOptionsQuery();
  const orders = ordersQuery.data?.status ? ordersQuery.data.data : NO_ORDERS;
  const itemsQuery = useGetAllItemsQuery();
  const form = useItemChecklistFormState();
  const data = useItemChecklistData({
    isEditMode,
    selectedQuotationId: form.selectedQuotationId,
    detailData: detailQuery.data?.status ? detailQuery.data.data : null,
    quotationsData: quotationsQuery.data?.status ? quotationsQuery.data.data : NO_QUOTATIONS,
    ordersData: orders,
    itemsData: itemsQuery.data?.status ? itemsQuery.data.data.map(i => ({ id: i.id, category_name: i.category_name ?? undefined })) : [],
    itemsStatus: itemsQuery.data?.status,
  });

  useItemChecklistScan({ orderItems: data.orderItems, focusAt: form.focusAt, setMoveInItemIds: form.setMoveInItemIds, setMoveOutItemIds: form.setMoveOutItemIds, setSearchTerm: form.setSearchTerm, setHighlightedRowId: form.setHighlightedRowId, setNotFoundItemCode: form.setNotFoundItemCode });

  useInitializeChecklist(form, data.checklist, id);

  const filteredOrderItems = useFilteredOrderItems(data.orderItems, form.searchTerm);

  const handleSave = useItemChecklistSaveHandler({ id, isEditMode, checklist: data.checklist, selectedOrder: data.selectedOrder, selectedQuotationId: form.selectedQuotationId, orderItems: data.orderItems, moveOutItemIds: form.moveOutItemIds, moveInItemIds: form.moveInItemIds, createChecklist, updateChecklist, logCreate, logEdit, navigate, setSaveErrorMessage: form.setSaveErrorMessage });

  return { navigate, id, isEditMode, detailQuery, quotationsQuery, ordersQuery, orders, form, data, isCreating, isUpdating, filteredOrderItems, handleSave };
};

/**
 * Get the message for data that failed to load.
 * @param {ChecklistLogicState} logic - Logic state
 * @returns {string | null} - Error message, or null when everything loaded
 */
const _getLoadError = (logic: ChecklistLogicState): string | null => {
  const { isEditMode, id, detailQuery, quotationsQuery, ordersQuery } = logic;

  if (isEditMode) {
    return !id || detailQuery.error || (detailQuery.data && !detailQuery.data.status) ? "Unable to load item checklist." : null;
  }

  if (quotationsQuery.error) {
    return "Unable to load quotations.";
  }

  return ordersQuery.error ? "Unable to load rental orders." : null;
};

/**
 * Manage checklist form state.
 * @returns {ChecklistCreateFormState} - Checklist form state
 */
export const useItemChecklistCreate = (): ChecklistCreateFormState => {
  const logic = useItemChecklistLogic();
  const { navigate, isEditMode, detailQuery, quotationsQuery, ordersQuery, form, data } = logic;
  const loadError = _getLoadError(logic);
  const handlers = useChecklistHandlers(form, isEditMode, logic.orders);

  /**
   * Return to the checklist list.
   * @returns {void} No return value
   */
  const goBack = (): void => { navigate("/item-checklist"); };

  return {
    orderOptions: data.orderOptions,
    isOrdersLoading: !isEditMode && (quotationsQuery.isLoading || ordersQuery.isLoading),
    isLoadingInitialData: isEditMode && detailQuery.isLoading,
    isEditMode,
    selectedQuotationId: data.selectedQuotationId,
    focusAt: form.focusAt,
    orderItems: data.orderItems,
    filteredOrderItems: logic.filteredOrderItems,
    moveOutItemIds: form.moveOutItemIds,
    moveInItemIds: form.moveInItemIds,
    searchTerm: form.searchTerm,
    highlightedRowId: form.highlightedRowId,
    notFoundItemCode: form.notFoundItemCode,
    isSubmitting: logic.isCreating || logic.isUpdating,
    errorMessage: form.saveErrorMessage ?? loadError,
    ...handlers,
    handleSave: logic.handleSave,
    goBack,
  };
};
