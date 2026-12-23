import { PDF_FORM_DEFAULT_VALUES, PDF_FORM_MESSAGE } from "./MasterPdfCreate.config";
import type { PdfFormSource, PdfFormSourceParams, PdfFormValues } from "./MasterPdfCreate.type";
import { PdfFormSourceSchema } from "./MasterPdfCreate.type";
import { PDF_ACTIVE_STATUS, PDF_INACTIVE_STATUS } from "../MasterPdf.config";
import type { PdfCreatePayload } from "../MasterPdf.type";

import type { ApiMessages } from "@/types/api.type";

/**
 * Join backend messages into one display string.
 * @param {ApiMessages} [messages] - Backend response messages
 * @returns {string} - Display message
 */
export const formatPdfMessages = (messages?: ApiMessages): string => {
  const message = Array.isArray(messages) ? messages.join(" ") : messages;

  return message || PDF_FORM_MESSAGE.REQUEST_FAILED;
};

/**
 * Normalize the PDF detail query into the form source (single upstream fallback).
 * @param {PdfFormSourceParams} params - Route id and query state
 * @returns {PdfFormSource} - Form status and initial values
 */
export const normalizePdfFormSource = (params: PdfFormSourceParams): PdfFormSource => {
  const { id, data, isLoading } = params;

  if (!id) {
    return { formStatus: "ready", initialValues: PDF_FORM_DEFAULT_VALUES };
  }

  if (isLoading) {
    return { formStatus: "loading", initialValues: PDF_FORM_DEFAULT_VALUES };
  }

  const parsedPdf = PdfFormSourceSchema.safeParse(data?.data);

  return parsedPdf.success
    ? { formStatus: "ready", initialValues: parsedPdf.data }
    : { formStatus: "error", initialValues: PDF_FORM_DEFAULT_VALUES };
};

/**
 * Build the create / update request body.
 * @param {PdfFormValues} values - Form values
 * @returns {PdfCreatePayload} - Request body
 */
export const buildPdfPayload = (values: PdfFormValues): PdfCreatePayload => ({
  keterangan: values.keterangan,
  status: values.isActive ? PDF_ACTIVE_STATUS : PDF_INACTIVE_STATUS,
});
