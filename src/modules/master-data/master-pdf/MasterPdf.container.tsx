import * as React from "react";
import { useLocation } from "react-router-dom";

import { usePagePermission } from "@/hooks/usePagePermission";

import { useGetPdfsQuery } from "@/services/master-pdf.service";

import MasterPdfComponent from "./MasterPdf.component";
import { MASTER_PDF_ROUTE } from "./MasterPdf.config";
import { useMasterPdf } from "./MasterPdf.hook";
import type { PdfRouteState } from "./MasterPdf.type";
import { normalizePdfList } from "./MasterPdf.util";

/**
 * Render the PDF list container.
 * @returns {React.ReactElement} - Container of the PDF list view
 */
const MasterPdfContainer = (): React.ReactElement => {
  const location = useLocation();
  const routeState: PdfRouteState = location.state;
  const { canCreate, canEdit } = usePagePermission(MASTER_PDF_ROUTE.LIST);
  const controller = useMasterPdf();
  const { data, isLoading, isError } = useGetPdfsQuery(controller.queryParams);

  // Single upstream fallback: the view receives normalized data only
  const listView = normalizePdfList({ data, isLoading, isError });

  return (
    <MasterPdfComponent
      {...listView}
      currentPage={controller.currentPage}
      pageSize={controller.pageSize}
      canCreate={canCreate}
      canEdit={canEdit}
      successMessage={routeState?.successMessage}
      onPageChange={controller.handlePageChange}
      onPageSizeChange={controller.handlePageSizeChange}
      onSearchChange={controller.handleSearchChange}
      onBack={controller.handleBack}
      onCreate={controller.handleCreate}
      onEdit={controller.handleEdit}
    />
  );
};

export default MasterPdfContainer;
