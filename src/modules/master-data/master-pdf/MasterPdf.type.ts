import type { ChangeEvent } from "react";
import { z } from "zod";

import { formatIndonesianDateTime } from "@/utils/date.helpers";
import { getHtmlText } from "@/utils/html.helpers";

import { PDF_ACTIVE_STATUS, PDF_EMPTY_VALUE } from "./MasterPdf.config";

import type { ApiEnvelope, PaginatedResponse } from "@/types/api.type";

/** PDF status as shown in the UI. */
export type PdfStatus = "active" | "inactive";

/** API status code (`1` = active) mapped to the UI status. */
const PdfStatusSchema = z
  .number()
  .catch(0)
  .transform((status): PdfStatus => (status === PDF_ACTIVE_STATUS ? "active" : "inactive"));

/** API timestamp formatted for display, with a placeholder when absent. */
const PdfDateSchema = z
  .string()
  .nullish()
  .transform((value): string => (value ? formatIndonesianDateTime(value) : PDF_EMPTY_VALUE));

/** PDF row from `GET /api/setting-pdf/paged`, normalized for display. */
export const PdfListItemSchema = z
  .object({
    id: z.string(),
    keterangan: z.string().nullish().transform((value): string => getHtmlText(value || "") || PDF_EMPTY_VALUE),
    status: PdfStatusSchema,
    created_at: PdfDateSchema,
  })
  .transform((pdf) => ({
    id: pdf.id,
    excerpt: pdf.keterangan,
    status: pdf.status,
    createdAt: pdf.created_at,
  }));

/** Raw PDF notes record as returned by the API. */
export type ApiPdf = z.input<typeof PdfListItemSchema> & {
  updated_at?: string | null;
};

/** PDF row ready for the list view. */
export type PdfData = z.output<typeof PdfListItemSchema>;

/** Paged PDF list response. */
export type PdfListResponse = PaginatedResponse<ApiPdf>;

/** Create / update response for a single PDF. */
export type PdfMutationResponse = ApiEnvelope<ApiPdf | null>;

/** Create PDF request body. */
export type PdfCreatePayload = {
  keterangan: string;
  status: number;
};

/** Update PDF request body. */
export type PdfUpdatePayload = PdfCreatePayload & {
  id: string;
};

/** Paged PDF list query params. */
export type PdfListParams = {
  pageNumber: number;
  pageSize: number;
  searchTerm: string;
};

/** Which part of the list view is rendered. */
export type PdfListStatus = "loading" | "error" | "missing" | "empty" | "ready";

/** List statuses that render a message instead of rows. */
export type PdfListMessageStatus = Exclude<PdfListStatus, "loading" | "ready">;

/** Normalized paged list data. */
export type PdfListView = {
  listStatus: PdfListStatus;
  pdfs: PdfData[];
  totalPages: number;
  totalCount: number;
};

/** Raw RTK Query state consumed by the list normalizer. */
export type PdfListQueryState = {
  data?: PdfListResponse;
  isLoading: boolean;
  isError: boolean;
};

/** Router state the list page receives after a create / update. */
export type PdfRouteState = {
  successMessage?: string;
} | null;

/** Paging and search state of the PDF list. */
export type PdfListPaging = {
  queryParams: PdfListParams;
  currentPage: number;
  pageSize: number;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (size: number) => void;
  handleSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

/** Navigation handlers of the PDF list. */
export type PdfNavigation = {
  handleBack: () => void;
  handleCreate: () => void;
  handleEdit: (pdf: PdfData) => void;
};

/** PDF list state and handlers owned by the module hook. */
export type MasterPdfController = PdfListPaging & PdfNavigation;

/** Props of the PDF mobile card. */
export type PdfMobileCardProps = {
  pdf: PdfData;
  canEdit: boolean;
  onEdit: (pdf: PdfData) => void;
};

/** Props of the PDF list view. */
export type MasterPdfProps = PdfListView & {
  currentPage: number;
  pageSize: number;
  canCreate: boolean;
  canEdit: boolean;
  successMessage?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBack: () => void;
  onCreate: () => void;
  onEdit: (pdf: PdfData) => void;
};
