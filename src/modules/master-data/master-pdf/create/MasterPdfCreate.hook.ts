import type { SyntheticEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getApiErrorMessage } from "@/libs/ApiRtkServices/apiRequest.util";

import { useMasterActivityLog } from "@/hooks/useMasterActivityLog";

import { getHtmlText } from "@/utils/html.helpers";

import { PDF_FORM_MESSAGE, PDF_FORM_MODE_TEXT } from "./MasterPdfCreate.config";
import type { MasterPdfCreateController, MasterPdfCreateParams, PdfFormValues } from "./MasterPdfCreate.type";
import { buildPdfPayload, formatPdfMessages } from "./MasterPdfCreate.util";
import { MASTER_PDF_ROUTE, PDF_ACTIVITY_PAGE } from "../MasterPdf.config";

/**
 * Manage the PDF create / edit form: values, validation, submit and navigation.
 * @param {MasterPdfCreateParams} params - Form mode, initial values and mutation triggers
 * @returns {MasterPdfCreateController} - Form state and handlers
 */
export const useMasterPdfCreate = (params: MasterPdfCreateParams): MasterPdfCreateController => {
  const { id, mode, initialValues, createPdf, updatePdf } = params;
  const navigate = useNavigate();
  const { logCreate, logEdit } = useMasterActivityLog(PDF_ACTIVITY_PAGE);
  // Only the edits are stored, so the values follow the record once it is loaded.
  const [edits, setEdits] = useState<Partial<PdfFormValues>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const values: PdfFormValues = { ...initialValues, ...edits };

  /**
   * Store the editor HTML.
   * @param {string} keterangan - Editor HTML
   * @returns {void}
   */
  const handleKeteranganChange = (keterangan: string): void => setEdits((previous) => ({ ...previous, keterangan }));

  /**
   * Store the active status switch value.
   * @param {boolean} isActive - Whether the switch is on
   * @returns {void}
   */
  const handleStatusChange = (isActive: boolean): void => setEdits((previous) => ({ ...previous, isActive }));

  /**
   * Navigate back to the PDF list.
   * @returns {void}
   */
  const handleBack = (): void => { void navigate(MASTER_PDF_ROUTE.LIST); };

  /**
   * Save the notes and return to the list on success.
   * @param {SyntheticEvent<HTMLFormElement>} event - Form event
   * @returns {Promise<void>} - Resolves when the request settles
   */
  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const text = getHtmlText(values.keterangan);

    if (!text) {
      setErrorMessage(PDF_FORM_MESSAGE.KETERANGAN_REQUIRED);

      return;
    }

    setErrorMessage(null);

    try {
      const payload = buildPdfPayload(values);
      const response = await (id ? updatePdf({ ...payload, id }) : createPdf(payload)).unwrap();

      if (!response.status) {
        setErrorMessage(formatPdfMessages(response.messages));

        return;
      }

      await (id ? logEdit : logCreate)(text.slice(0, 30));
      void navigate(MASTER_PDF_ROUTE.LIST, { state: { successMessage: PDF_FORM_MODE_TEXT[mode].successMessage } });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, PDF_FORM_MESSAGE.REQUEST_FAILED));
    }
  };

  return { values, errorMessage, handleKeteranganChange, handleStatusChange, handleSubmit, handleBack };
};
