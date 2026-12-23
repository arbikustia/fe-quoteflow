import type { PdfListMessageStatus, PdfStatus } from "./MasterPdf.type";

/** PDF page routes. */
export const MASTER_PDF_ROUTE = {
  MASTER_MAIN: "/master-main",
  LIST: "/master-pdf",
  CREATE: "/master-pdf/create",
  EDIT: "/master-pdf/edit",
} as const;

export const MASTER_PDF_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  SKELETON_ROW_COUNT: 5,
  SKELETON_COLUMN_WIDTHS: ["w-6", "w-96", "w-24", "w-36", "w-10"],
} as const;

/** Page name in the activity log. */
export const PDF_ACTIVITY_PAGE = "Master PDF";

/** API status code of an active PDF. */
export const PDF_ACTIVE_STATUS = 1;

/** API status code of an inactive PDF. */
export const PDF_INACTIVE_STATUS = 0;

/** Placeholder rendered for missing notes or creation date. */
export const PDF_EMPTY_VALUE = "-";

/** Message rendered for each list state without rows. */
export const PDF_LIST_MESSAGE: Record<PdfListMessageStatus, string> = {
  error: "Unable to load PDFs.",
  missing: "PDF data is unavailable. Please try again.",
  empty: "No PDFs found.",
};

/** Badge colors per PDF status. */
export const PDF_STATUS_BADGE_CLASS: Record<PdfStatus, string> = {
  active: "bg-success-subtle text-success-strong",
  inactive: "bg-danger-subtle text-danger-strong",
};
