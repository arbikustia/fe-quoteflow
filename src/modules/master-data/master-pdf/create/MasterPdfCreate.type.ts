import type { SyntheticEvent } from "react";
import { z } from "zod";

import { PDF_ACTIVE_STATUS } from "../MasterPdf.config";
import type { PdfCreatePayload, PdfMutationResponse, PdfUpdatePayload } from "../MasterPdf.type";

/** PDF record from `GET /api/setting-pdf/{id}`, normalized into form values. */
export const PdfFormSourceSchema = z
  .object({
    keterangan: z.string().nullish().transform((value): string => value ?? ""),
    status: z.number().nullish(),
  })
  .transform((pdf) => ({
    keterangan: pdf.keterangan,
    isActive: pdf.status === PDF_ACTIVE_STATUS,
  }));

/** Form values; `keterangan` holds the editor HTML. */
export type PdfFormValues = z.output<typeof PdfFormSourceSchema>;

export type PdfFormMode = "create" | "edit";

export type PdfFormStatus = "loading" | "error" | "ready";

/** Form statuses that render a message instead of the form. */
export type PdfFormMessageStatus = Exclude<PdfFormStatus, "ready">;

/** Copy that differs between create and edit mode. */
export type PdfFormModeText = {
  title: string;
  subtitle: string;
  submitLabel: string;
  successMessage: string;
};

/** Normalized form source used to seed the form. */
export type PdfFormSource = {
  formStatus: PdfFormStatus;
  initialValues: PdfFormValues;
};

/** Route id and RTK Query state consumed by the form source normalizer. */
export type PdfFormSourceParams = {
  id?: string;
  data?: PdfMutationResponse;
  isLoading: boolean;
};

/** Result of an RTK Query mutation trigger. */
export type PdfMutationResult = { unwrap: () => Promise<PdfMutationResponse> };

/** Inputs of the create / edit form hook. */
export type MasterPdfCreateParams = {
  id?: string;
  mode: PdfFormMode;
  initialValues: PdfFormValues;
  createPdf: (payload: PdfCreatePayload) => PdfMutationResult;
  updatePdf: (payload: PdfUpdatePayload) => PdfMutationResult;
};

/** Form state and handlers owned by the module hook. */
export type MasterPdfCreateController = {
  values: PdfFormValues;
  errorMessage: string | null;
  handleKeteranganChange: (keterangan: string) => void;
  handleStatusChange: (isActive: boolean) => void;
  handleSubmit: (event: SyntheticEvent<HTMLFormElement>) => Promise<void>;
  handleBack: () => void;
};

/** Props of the create / edit form view. */
export type MasterPdfCreateProps = {
  mode: PdfFormMode;
  formStatus: PdfFormStatus;
  values: PdfFormValues;
  isSubmitting: boolean;
  errorMessage: string | null;
  onKeteranganChange: (keterangan: string) => void;
  onStatusChange: (isActive: boolean) => void;
  onSubmit: (event: SyntheticEvent<HTMLFormElement>) => Promise<void>;
  onBack: () => void;
};
