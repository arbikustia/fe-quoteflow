import type { ChangeEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useMasterActivityLog } from "@/hooks/useMasterActivityLog";

import { MASTER_PDF_CONFIG, MASTER_PDF_ROUTE, PDF_ACTIVITY_PAGE } from "./MasterPdf.config";
import type {
  MasterPdfController,
  PdfData,
  PdfListPaging,
  PdfListParams,
  PdfNavigation,
} from "./MasterPdf.type";

/**
 * Manage page, page size and search term of the PDF list.
 * @returns {PdfListPaging} - Query params, paging state and handlers
 */
const usePdfListPaging = (): PdfListPaging => {
  const [currentPage, setCurrentPage] = useState<number>(MASTER_PDF_CONFIG.DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState<number>(MASTER_PDF_CONFIG.DEFAULT_PAGE_SIZE);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const queryParams = useMemo(
    (): PdfListParams => ({ pageNumber: currentPage, pageSize, searchTerm }),
    [currentPage, pageSize, searchTerm],
  );

  /**
   * Go to the given page, never below the first page.
   * @param {number} page - Requested page
   * @returns {void}
   */
  const handlePageChange = useCallback((page: number): void => {
    setCurrentPage(Math.max(MASTER_PDF_CONFIG.DEFAULT_PAGE, page));
  }, []);

  /**
   * Change page size and return to the first page.
   * @param {number} size - New page size
   * @returns {void}
   */
  const handlePageSizeChange = useCallback((size: number): void => {
    setPageSize(size);
    setCurrentPage(MASTER_PDF_CONFIG.DEFAULT_PAGE);
  }, []);

  /**
   * Update the search term and return to the first page.
   * @param {ChangeEvent<HTMLInputElement>} event - Search input change event
   * @returns {void}
   */
  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(event.target.value);
    setCurrentPage(MASTER_PDF_CONFIG.DEFAULT_PAGE);
  }, []);

  return { queryParams, currentPage, pageSize, handlePageChange, handlePageSizeChange, handleSearchChange };
};

/**
 * Create the navigation handlers of the PDF list.
 * @returns {PdfNavigation} - Back, create and edit handlers
 */
const usePdfNavigation = (): PdfNavigation => {
  const navigate = useNavigate();

  /**
   * Navigate back to the master data menu.
   * @returns {void}
   */
  const handleBack = useCallback((): void => {
    navigate(MASTER_PDF_ROUTE.MASTER_MAIN);
  }, [navigate]);

  /**
   * Navigate to the create PDF page.
   * @returns {void}
   */
  const handleCreate = useCallback((): void => {
    navigate(MASTER_PDF_ROUTE.CREATE);
  }, [navigate]);

  /**
   * Navigate to the edit page of a PDF.
   * @param {PdfData} pdf - PDF to edit
   * @returns {void}
   */
  const handleEdit = useCallback((pdf: PdfData): void => {
    navigate(`${MASTER_PDF_ROUTE.EDIT}/${pdf.id}`);
  }, [navigate]);

  return { handleBack, handleCreate, handleEdit };
};

/**
 * Manage PDF list paging, search and navigation.
 * @returns {MasterPdfController} - List query params, state and handlers
 */
export const useMasterPdf = (): MasterPdfController => {
  const { logView } = useMasterActivityLog(PDF_ACTIVITY_PAGE);

  useEffect(() => {
    void logView();
  }, [logView]);

  return { ...usePdfListPaging(), ...usePdfNavigation() };
};
