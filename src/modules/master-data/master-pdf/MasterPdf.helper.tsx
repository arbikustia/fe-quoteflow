import type * as React from "react";
import { FiEdit2 } from "react-icons/fi";

import type { TableColumn } from "@/components/Table";

import { PDF_STATUS_BADGE_CLASS } from "./MasterPdf.config";
import type { PdfData, PdfMobileCardProps } from "./MasterPdf.type";
import { getPdfRowNumber } from "./MasterPdf.util";

/**
 * Create an edit click handler that does not bubble up to the table row click.
 * @param {PdfData} pdf - PDF of the row
 * @param {(pdf: PdfData) => void} onEdit - Edit callback
 * @returns {(event: React.MouseEvent<HTMLButtonElement>) => void} - Edit button click handler
 */
export const _createEditClickHandler = (
  pdf: PdfData,
  onEdit: (pdf: PdfData) => void,
): ((event: React.MouseEvent<HTMLButtonElement>) => void) => {
  return (event: React.MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    onEdit(pdf);
  };
};

/**
 * Render the PDF notes cell.
 * @param {PdfData} pdf - PDF row
 * @returns {React.ReactElement} - Notes cell
 */
const _renderNotesCell = (pdf: PdfData): React.ReactElement => (
  <span className="block max-w-2xl truncate text-lg font-medium text-text-primary">{pdf.excerpt}</span>
);

/**
 * Render the PDF status cell.
 * @param {PdfData} pdf - PDF row
 * @returns {React.ReactElement} - Status badge cell
 */
const _renderStatusCell = (pdf: PdfData): React.ReactElement => (
  <span className={`inline-flex rounded-full border border-current px-3 py-1 text-base font-semibold uppercase ${PDF_STATUS_BADGE_CLASS[pdf.status]}`}>
    {pdf.status}
  </span>
);

/**
 * Render the created-at cell.
 * @param {PdfData} pdf - PDF row
 * @returns {React.ReactElement} - Created-at cell
 */
const _renderCreatedAtCell = (pdf: PdfData): React.ReactElement => (
  <span className="text-lg text-text-secondary">{pdf.createdAt}</span>
);

/**
 * Render the row action cell.
 * @param {PdfData} pdf - PDF row
 * @param {(pdf: PdfData) => void} onEdit - Edit callback
 * @returns {React.ReactElement} - Action cell
 */
const _renderActionCell = (pdf: PdfData, onEdit: (pdf: PdfData) => void): React.ReactElement => (
  <div className="flex items-center justify-center gap-1">
    <button
      type="button"
      onClick={_createEditClickHandler(pdf, onEdit)}
      className="cursor-pointer rounded-3xl p-2.5 text-text-secondary hover:bg-action-primary-subtle hover:text-action-primary"
      title="Edit PDF"
      aria-label={`Edit PDF ${pdf.excerpt}`}
    >
      <FiEdit2 className="h-5 w-5" />
    </button>
  </div>
);

/**
 * Build the PDF table columns; the action column is shown only with edit permission.
 * @param {number} currentPage - Active page
 * @param {number} pageSize - Active page size
 * @param {boolean} canEdit - Whether the user may edit PDFs
 * @param {(pdf: PdfData) => void} onEdit - Edit callback
 * @returns {TableColumn<PdfData>[]} - PDF table columns
 */
export const getPdfColumns = (
  currentPage: number,
  pageSize: number,
  canEdit: boolean,
  onEdit: (pdf: PdfData) => void,
): TableColumn<PdfData>[] => {
  /**
   * Render the row number cell.
   * @param {PdfData} _pic - PDF row
   * @param {number} rowIndex - Zero-based row index
   * @returns {React.ReactElement} - Row number cell
   */
  const renderNumberCell = (_pic: PdfData, rowIndex: number): React.ReactElement => (
    <span className="text-lg text-text-secondary">{getPdfRowNumber(currentPage, pageSize, rowIndex)}</span>
  );

  /**
   * Render the row action cell.
   * @param {PdfData} pdf - PDF row
   * @returns {React.ReactElement} - Action cell
   */
  const renderActionCell = (pdf: PdfData): React.ReactElement => _renderActionCell(pdf, onEdit);

  const columns: TableColumn<PdfData>[] = [
    { key: "no", header: "No", align: "center", render: renderNumberCell },
    { key: "keterangan", header: "Keterangan", render: _renderNotesCell },
    { key: "status", header: "Status", align: "center", render: _renderStatusCell },
    { key: "createdAt", header: "Created At", render: _renderCreatedAtCell },
  ];

  if (!canEdit) {
    return columns;
  }

  return [...columns, { key: "actions", header: "Action", align: "center", render: renderActionCell }];
};

/**
 * Get the table row key of a PDF.
 * @param {PdfData} pdf - PDF row
 * @returns {string} - Row key
 */
export const getPdfRowKey = (pdf: PdfData): string => pdf.id;

/**
 * Render a PDF card for the mobile list; disabled without edit permission.
 * @param {PdfMobileCardProps} props - PDF, edit permission and edit callback
 * @returns {React.ReactElement} - PDF card
 */
export const renderPdfMobileCard = (props: PdfMobileCardProps): React.ReactElement => {
  const { pdf, canEdit, onEdit } = props;

  return (
    <button
      key={pdf.id}
      type="button"
      disabled={!canEdit}
      onClick={_createEditClickHandler(pdf, onEdit)}
      className="group block w-full min-w-0 rounded-3xl border border-border-strong bg-background-surface p-5 text-left shadow-small transition-colors hover:border-border-strong hover:bg-background-subtle/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-primary disabled:cursor-default disabled:hover:bg-background-surface"
    >
      <span className="flex min-w-0 items-start justify-between gap-3">
        <span className="line-clamp-3 min-w-0 flex-1 break-words text-xl font-semibold text-text-primary">{pdf.excerpt}</span>
        <span className={`rounded-full border border-current px-3 py-1 text-base font-semibold uppercase ${PDF_STATUS_BADGE_CLASS[pdf.status]}`}>
          {pdf.status}
        </span>
      </span>
      <span className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-border-default pt-4">
        <span className="min-w-0">
          <span className="block text-lg text-text-tertiary">Created At</span>
          <span className="mt-1 block text-lg font-medium text-text-primary">{pdf.createdAt}</span>
        </span>
      </span>
    </button>
  );
};
