import * as React from "react";
import { useParams } from "react-router-dom";

import { useCreatePdfMutation, useGetPdfByIdQuery, useUpdatePdfMutation } from "@/services/master-pdf.service";

import MasterPdfCreateComponent from "./MasterPdfCreate.component";
import { useMasterPdfCreate } from "./MasterPdfCreate.hook";
import type { PdfFormMode } from "./MasterPdfCreate.type";
import { normalizePdfFormSource } from "./MasterPdfCreate.util";

/**
 * Render the PDF create / edit container. Edit mode is the `/master-pdf/edit/:id` route.
 * @returns {React.ReactElement} - Container of the PDF form view
 */
const MasterPdfCreateContainer = (): React.ReactElement => {
  const { id } = useParams();
  const mode: PdfFormMode = id ? "edit" : "create";
  const { data, isLoading } = useGetPdfByIdQuery(id ?? "", { skip: !id });
  const [createPdf, createState] = useCreatePdfMutation();
  const [updatePdf, updateState] = useUpdatePdfMutation();

  // Single upstream fallback: the form receives normalized initial values only
  const { formStatus, initialValues } = normalizePdfFormSource({ id, data, isLoading });
  const controller = useMasterPdfCreate({ id, mode, initialValues, createPdf, updatePdf });

  return (
    <MasterPdfCreateComponent
      mode={mode}
      formStatus={formStatus}
      values={controller.values}
      isSubmitting={createState.isLoading || updateState.isLoading}
      errorMessage={controller.errorMessage}
      onKeteranganChange={controller.handleKeteranganChange}
      onStatusChange={controller.handleStatusChange}
      onSubmit={controller.handleSubmit}
      onBack={controller.handleBack}
    />
  );
};

export default MasterPdfCreateContainer;
