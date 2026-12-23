import type { PdfFormMessageStatus, PdfFormMode, PdfFormModeText, PdfFormValues } from "./MasterPdfCreate.type";

export const PDF_FORM_MESSAGE = {
  KETERANGAN_REQUIRED: "Keterangan is required.",
  REQUEST_FAILED: "Unable to save PDF notes. Please try again.",
} as const;

/** Values of an empty create form. */
export const PDF_FORM_DEFAULT_VALUES: PdfFormValues = { keterangan: "", isActive: true };

/** Copy per form mode. */
export const PDF_FORM_MODE_TEXT: Record<PdfFormMode, PdfFormModeText> = {
  create: {
    title: "New PDF",
    subtitle: "Write the notes printed on quotation and invoice PDFs.",
    submitLabel: "Create PDF",
    successMessage: "PDF created successfully.",
  },
  edit: {
    title: "Edit PDF",
    subtitle: "Update the notes printed on quotation and invoice PDFs.",
    submitLabel: "Update PDF",
    successMessage: "PDF updated successfully.",
  },
};

/** Message shown in place of the form while it cannot be edited. */
export const PDF_FORM_STATUS_MESSAGE: Record<PdfFormMessageStatus, string> = {
  loading: "Loading PDF data…",
  error: "PDF data is unavailable. Please try again.",
};
