import { z } from "zod";

import type { PdfListQueryState, PdfListStatus, PdfListView } from "./MasterPdf.type";
import { PdfListItemSchema } from "./MasterPdf.type";

const PdfListSchema = z.array(PdfListItemSchema);

/**
 * Build an empty list view for a state without rows.
 * @param {PdfListStatus} listStatus - List state to render
 * @returns {PdfListView} - List view without rows
 */
const _createEmptyListView = (listStatus: PdfListStatus): PdfListView => ({
  listStatus,
  pdfs: [],
  totalPages: 0,
  totalCount: 0,
});

/**
 * Normalize the paged PDF query into list view data (single upstream fallback).
 * @param {PdfListQueryState} queryState - RTK Query data and flags
 * @returns {PdfListView} - Normalized list view data
 */
export const normalizePdfList = (queryState: PdfListQueryState): PdfListView => {
  const { data, isLoading, isError } = queryState;

  if (isLoading) {
    return _createEmptyListView("loading");
  }

  if (isError) {
    return _createEmptyListView("error");
  }

  const parsedPdfs = PdfListSchema.safeParse(data?.data);

  if (!data || !parsedPdfs.success) {
    return _createEmptyListView("missing");
  }

  return {
    listStatus: parsedPdfs.data.length === 0 ? "empty" : "ready",
    pdfs: parsedPdfs.data,
    totalPages: data.total_pages,
    totalCount: data.total_count,
  };
};

/**
 * Calculate the display row number of a PDF table row.
 * @param {number} currentPage - Active page
 * @param {number} pageSize - Active page size
 * @param {number} rowIndex - Zero-based row index
 * @returns {number} - One-based row number across pages
 */
export const getPdfRowNumber = (currentPage: number, pageSize: number, rowIndex: number): number => {
  return (currentPage - 1) * pageSize + rowIndex + 1;
};
