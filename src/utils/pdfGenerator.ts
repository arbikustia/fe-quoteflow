import jsPDF from "jspdf";
import autoTable, { type CellDef, type UserOptions } from "jspdf-autotable";

import { notify } from "@/components/Notification";

import { loadActivePdfNotes } from "@/services/master-pdf.service";

import { drawPdfNotes, ensurePdfSpace } from "./pdfNotes";
import { calculatePercentAmount, calculatePpnAmount } from "./pricing.helpers";
import FrameImage from "../assets/frame-pdf.png";
import { MOCK_ORDER_ITEMS } from "../fixture/quotes";
import type { QuoteData, QuotePdfItem, QuotePdfProject, QuotePdfProjectItem } from "../modules/order/Order.type";

type TableCell = string | number | CellDef;
type TableRow = TableCell[];

type ProjectRowsResult = {
  subtotal: number;
  rowNumber: number;
};

export type PdfOptions = {
  title?: string;
  filename?: string;
  isPriceHidden?: boolean;
  notes?: string;
};

const PRICE_COLUMN_INDEX = 4;
const SIGNATURE_HEIGHT = 20;

/**
 * Build a table row, leaving out the price cell when prices are hidden.
 * @param {TableCell[]} cells - Cells including the price cell at PRICE_COLUMN_INDEX
 * @param {boolean} isPriceVisible - Whether the price column is shown
 * @returns {TableRow} - Table row
 */
const _buildRow = (cells: TableCell[], isPriceVisible: boolean): TableRow =>
  isPriceVisible ? cells : cells.filter((_cell, index): boolean => index !== PRICE_COLUMN_INDEX);

/**
 * Append transaction items grouped by category.
 * @param {TableRow[]} tableData - Table rows to extend
 * @param {QuotePdfItem[]} items - Transaction items
 * @param {boolean} isPriceVisible - Whether the price column is shown
 * @returns {number} - Subtotal of the items
 */
const _appendGroupedItems = (tableData: TableRow[], items: QuotePdfItem[], isPriceVisible: boolean): number => {
  const categories = new Map<string, QuotePdfItem[]>();
  items.forEach((item): void => {
    const categoryItems = categories.get(item.category) ?? [];
    categoryItems.push(item);
    categories.set(item.category, categoryItems);
  });

  let rowNumber = 1;
  let subtotal = 0;
  categories.forEach((categoryItems, category): void => {
    tableData.push([{ content: category, colSpan: isPriceVisible ? 6 : 5, styles: { fontStyle: "bold", fillColor: [240, 240, 240], textColor: [0, 0, 0], halign: "left" } }]);
    categoryItems.forEach((item): void => {
      subtotal += item.price * item.qty;
      tableData.push(_buildRow([
        { content: (rowNumber++).toString(), styles: { halign: "center" } },
        item.name,
        { content: item.qty.toString(), styles: { halign: "center" } },
        { content: item.qty > 1 ? "Units" : "Unit", styles: { halign: "center" } },
        { content: item.price.toLocaleString("id-ID"), styles: { halign: "right" } },
        item.remark,
      ], isPriceVisible));
    });
  });

  return subtotal;
};

/**
 * Append projects and their items to the table.
 * @param {TableRow[]} tableData - Table rows to extend
 * @param {QuotePdfProject[]} projects - Projects
 * @param {number} startRowNumber - First row number
 * @param {boolean} isPriceVisible - Whether the price column is shown
 * @returns {ProjectRowsResult} - Subtotal and next row number
 */
const _appendProjects = (tableData: TableRow[], projects: QuotePdfProject[], startRowNumber: number, isPriceVisible: boolean): ProjectRowsResult => {
  let subtotal = 0;
  let rowNumber = startRowNumber;

  projects.forEach((project) => {
    subtotal += project.price;
    tableData.push(_buildRow([
      { content: (rowNumber++).toString(), styles: { halign: "center" } },
      { content: project.name, styles: { fontStyle: "bold" } },
      { content: "1", styles: { halign: "center" } },
      { content: "Unit", styles: { halign: "center" } },
      { content: project.price.toLocaleString("id-ID"), styles: { halign: 'right' } },
      project.remark,
    ], isPriceVisible));

    project.items.forEach((item: QuotePdfProjectItem) => {
      tableData.push(_buildRow([
        "",
        { content: `  • ${item.name}`, styles: { fontStyle: "normal" } },
        { content: item.qty.toString(), styles: { halign: "center" } },
        { content: item.qty > 1 ? "Units" : "Unit", styles: { halign: "center" } },
        "",
        item.remark,
      ], isPriceVisible));
    });
  });

  return { subtotal, rowNumber };
};

/**
 * Get table column styles, with or without the price column.
 * @param {boolean} isPriceVisible - Whether the price column is shown
 * @returns {UserOptions["columnStyles"]} - Column styles
 */
const _getColumnStyles = (isPriceVisible: boolean): UserOptions["columnStyles"] => (isPriceVisible ? {
  0: { cellWidth: 10, halign: "center" },
  1: { cellWidth: "auto" },
  2: { cellWidth: 12, halign: "center" },
  3: { cellWidth: 15, halign: "center" },
  4: { cellWidth: 35, halign: "right" },
  5: { cellWidth: 40, halign: "center" },
} : {
  0: { cellWidth: 10, halign: "center" },
  1: { cellWidth: "auto" },
  2: { cellWidth: 12, halign: "center" },
  3: { cellWidth: 15, halign: "center" },
  4: { cellWidth: 50, halign: "center" },
});

/**
 * Draw the notes and signature below the table. Price-free documents skip the payment notes.
 * @param {jsPDF} doc - jspdf instance
 * @param {number} finalY - Y position below the table
 * @param {boolean} isPriceVisible - Whether prices and payment notes are shown
 * @param {string} [notes] - Notes HTML, including their heading; nothing is printed without them
 * @returns {void} - No return value
 */
const _drawClosing = (doc: jsPDF, finalY: number, isPriceVisible: boolean, notes?: string): void => {
  if (!isPriceVisible) {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Hormat kami,", 14, finalY + 5);
    doc.text("Derik", 14, finalY + 25);

    return;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  const notesY = notes ? drawPdfNotes(doc, notes, finalY) : finalY;
  const signatureY = ensurePdfSpace(doc, notesY + 10, SIGNATURE_HEIGHT);

  doc.text("Hormat kami,", 14, signatureY);
  doc.text("Derik", 14, signatureY + SIGNATURE_HEIGHT);
};

/**
 * Build a bold summary row holding a Rupiah amount.
 * @param {string} label - Row label
 * @param {number} amount - Rupiah amount
 * @returns {TableRow} - Summary row
 */
const _buildAmountRow = (label: string, amount: number): TableRow => [
  { content: label, colSpan: 2, styles: { fontStyle: "bold", halign: "right" } },
  "", "",
  { content: `Rp ${amount.toLocaleString("id-ID")}`, styles: { fontStyle: "bold", halign: "right" } },
  "",
];

/**
 * Generate the PDF document.
 * @param {QuoteData} quote - Document data
 * @param {PdfOptions} [options] - Title and file name
 * @returns {Promise<Blob>} - PDF file content
 */
const _generateQuoteBlob = async (quote: QuoteData, options?: PdfOptions): Promise<Blob> => {
  const doc = new jsPDF();
  const frameData = await new Promise<string>((resolve) => {
    const img = new Image();
    img.src = FrameImage;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve("");
  });

  /**
   * Draw the page frame.
   * @returns {void} - No return value
   */
  const addBackground = (): void => {
    if (frameData) {
      doc.addImage(frameData, "PNG", 0, 0, 210, 297);
    }
  };

  addBackground();

  const originalAddPage = doc.addPage.bind(doc);
  doc.addPage = function (...args) {
    originalAddPage(...args);
    addBackground();

    return this;
  };

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(options?.title ?? "PENAWARAN HARGA", 105, 40, { align: "center" });

  const dateStr = new Date().toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Bekasi, ${dateStr}`, 196, 48, { align: "right" });

  doc.text("Kepada Yth.", 14, 58);
  doc.text(`: Bpk/ Ibu ${quote.customerName ?? quote.name}`, 45, 58);
  doc.text(": Di tempat", 45, 63);

  doc.text("Tanggal Acara", 14, 68);
  const startDateStr = new Date(quote.startDate).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' });
  const endDateStr = new Date(quote.endDate).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' });
  let dateRange = startDateStr;

  if (quote.startDate !== quote.endDate) {
    dateRange = `${startDateStr} - ${endDateStr}`;
  }
  doc.text(`: ${dateRange}`, 45, 68);

  doc.text("Lokasi", 14, 73);
  doc.text(`: ${quote.location}`, 45, 73);

  doc.text("Remark", 14, 78);
  doc.text(`: ${quote.remark}`, 45, 78);

  const isPriceVisible = !options?.isPriceHidden;
  const tableData: TableRow[] = [];
  const summaryRows: TableRow[] = [];
  let no = 1;
  const rawCategories = (quote.category || "Equipment").split(", ").map(c => c.trim()).filter(Boolean);
  const categories = rawCategories.length > 0 ? rawCategories : ["Equipment"];
  let subTotal1 = quote.pdfItems?.length ? _appendGroupedItems(tableData, quote.pdfItems, isPriceVisible) : 0;

  if (quote.pdfProjects?.length) {
    const projectResult = _appendProjects(tableData, quote.pdfProjects, (quote.pdfItems?.length ?? 0) + 1, isPriceVisible);
    subTotal1 += projectResult.subtotal;
  }

  if (isPriceVisible && !quote.pdfItems?.length && !quote.pdfProjects?.length) {
    categories.forEach(cat => {
      let pricePerDay = 0;
      const catLower = cat.toLowerCase();

      if (catLower.includes("sound") || catLower.includes("audio")) {
        pricePerDay = 15000000;
      }
      else if (catLower.includes("lighting")) {
        pricePerDay = 7000000;
      }
      else if (catLower.includes("led") || catLower.includes("visual")) {
        pricePerDay = 6000000;
      }
      else if (catLower.includes("backline") || catLower.includes("band")) {
        pricePerDay = 2500000;
      }
      else {
        pricePerDay = 5000000;
      }
  
      subTotal1 += pricePerDay;
  
      const catHeading = cat === "Equipment" ? "Equipment" : `${cat} Equipment`;
      tableData.push([
        { content: catHeading, colSpan: 6, styles: { fontStyle: 'bold', fillColor: [240, 240, 240], textColor: [0, 0, 0], halign: 'left' } }
      ]);
  
      const catItems = MOCK_ORDER_ITEMS[cat] || quote.selectedItems;
      const selectedItems = quote.selectedItems ?? [];
      let itemsInCat = selectedItems.filter(i => catItems.includes(i));
      
      if (itemsInCat.length === 0) {
        itemsInCat = selectedItems.length > 0 ? selectedItems : [`Paket ${cat}`];
      }
      
      const count = itemsInCat.length;
  
      itemsInCat.forEach((item, index) => {
        const row: TableRow = [
          { content: (no++).toString(), styles: { halign: 'center' } }, 
          item, 
          { content: quote.qty.toString(), styles: { halign: 'center' } }, 
          { content: quote.qty > 1 ? "Units" : "Unit", styles: { halign: 'center' } }
        ];
        
        if (index === 0) {
          row.push({ 
            content: pricePerDay.toLocaleString("id-ID"), 
            rowSpan: count, 
            styles: { valign: 'middle', halign: 'center' } 
          });
        }
        
        row.push("");
        tableData.push(row);
      });
    });
  }

  const startT = Date.parse(quote.startDate.slice(0, 10));
  const endT = Date.parse(quote.endDate.slice(0, 10));
  const days = Math.max(1, Math.round((endT - startT) / 86_400_000) + 1);
  const subTotal2 = subTotal1 * days;
  const discountPercent = quote.discount || 0;
  const discountAmount = calculatePercentAmount(subTotal2, discountPercent);
  const ppn = calculatePpnAmount(subTotal2, discountPercent, quote.pph || 0);
  const total = subTotal2 - discountAmount + ppn + (quote.serviceFee || 0);
  const downPayment = quote.downPayment || 0;

  summaryRows.push([
    { content: "Sub Total", colSpan: 2, styles: { halign: 'right' } },
    { content: "1", styles: { halign: 'center' } },
    { content: "day", styles: { halign: 'center' } },
    { content: `Rp ${subTotal1.toLocaleString("id-ID")}`, styles: { halign: 'right' } },
    ""
  ]);

  if (days > 1) {
    summaryRows.push([
      { content: "", colSpan: 2 },
      { content: days.toString(), styles: { halign: 'center' } },
      { content: "days", styles: { halign: 'center' } },
      { content: `Rp ${subTotal2.toLocaleString("id-ID")}`, styles: { halign: 'right' } },
      ""
    ]);
  }

  summaryRows.push([
    { content: `PPn ${quote.pph || 0}%`, colSpan: 2, styles: { halign: 'right' } },
    "", "",
    { content: `Rp ${ppn > 0 ? ppn.toLocaleString("id-ID") : "-"}`, styles: { halign: 'right' } },
    ""
  ]);

  if (discountPercent > 0) {
    summaryRows.push([
      { content: "Voucher", colSpan: 2, styles: { halign: 'right' } },
      "", "",
      { content: `Rp -${discountAmount.toLocaleString("id-ID")} (${discountPercent}%)`, styles: { halign: 'right' } },
      ""
    ]);
  }

  summaryRows.push([
    { content: "Service Fee", colSpan: 2, styles: { halign: 'right' } },
    "", "",
    { content: `Rp ${quote.serviceFee ? quote.serviceFee.toLocaleString("id-ID") : "-"}`, styles: { halign: 'right' } },
    ""
  ]);

  summaryRows.push([
    { content: "Total", colSpan: 2, styles: { fontStyle: 'bold', halign: 'right' } },
    { content: days.toString(), styles: { fontStyle: 'bold', halign: 'center' } },
    { content: days > 1 ? "days" : "day", styles: { fontStyle: 'bold', halign: 'center' } },
    { content: `Rp ${total.toLocaleString("id-ID")}`, styles: { fontStyle: 'bold', halign: 'right' } },
    ""
  ]);

  if (downPayment > 0) {
    summaryRows.push(_buildAmountRow("Down Payment (DP)", downPayment), _buildAmountRow("Sisa Setelah DP", total - downPayment));
  }

  if (isPriceVisible) {
    tableData.push(...summaryRows);
  }

  autoTable(doc, {
    startY: 88,
    head: [[
      { content: "No", styles: { halign: 'center' } },
      { content: "Description", styles: { halign: 'center' } },
      { content: "Qty", colSpan: 2, styles: { halign: 'center' } },
      ...(isPriceVisible ? [{ content: "Price/ Days (Rp)", styles: { halign: 'center' as const } }] : []),
      { content: "Remarks", styles: { halign: 'center' } }
    ]],
    body: tableData,
    theme: "grid",
    styles: { 
      fontSize: 8,
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
      textColor: [0, 0, 0],
      cellPadding: 1.5
    },
    headStyles: { 
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      lineWidth: 0.1,
      lineColor: [0, 0, 0]
    },
    columnStyles: _getColumnStyles(isPriceVisible),
    margin: { top: 40 }
  });

  const lastAutoTable = ((doc as unknown) as { lastAutoTable?: { finalY: number } }).lastAutoTable;
  let finalY = (lastAutoTable?.finalY ?? 180) + 8;
  finalY += 2;

  _drawClosing(doc, finalY, isPriceVisible, options?.notes);

  return doc.output('blob');
};

/**
 * Generate a priced document with the active notes of Master PDF.
 * Fails when they cannot be loaded, so a document never goes out without its payment details unnoticed.
 * @param {QuoteData} quote - Document data
 * @param {PdfOptions} options - Title and file name
 * @returns {Promise<Blob>} - PDF file content
 */
const _generateBlobWithNotes = async (quote: QuoteData, options: PdfOptions): Promise<Blob> => {
  try {
    const notes = await loadActivePdfNotes();

    return await _generateQuoteBlob(quote, { ...options, notes: notes ?? undefined });
  } catch (error) {
    notify("error", "Unable to generate the PDF. Please try again.");
    throw error;
  }
};

/**
 * Download a priced document with the active notes. Failures are already reported to the user.
 * @param {QuoteData} quote - Document data
 * @param {string} title - Document title
 * @param {string} filename - File name
 * @returns {Promise<void>} - Resolves when the download starts
 */
const _downloadWithNotes = async (quote: QuoteData, title: string, filename: string): Promise<void> => {
  try {
    const blob = await _generateBlobWithNotes(quote, { title, filename });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  } catch {
    // The user has been notified.
  }
};

/**
 * Generate a quotation PDF to attach to an email.
 * @param {QuoteData} quote - Document data
 * @returns {Promise<File>} - PDF file
 */
export const generateQuotationPdfBlob = async (quote: QuoteData): Promise<File> => {
  const blob = await _generateBlobWithNotes(quote, {
    title: "QUOTATION",
    filename: `Quotation-${quote.id}.pdf`,
  });

  return new File([blob], `Quotation-${quote.id}.pdf`, { type: "application/pdf" });
};

/**
 * Download the PDF of an order.
 * @param {QuoteData} quote - Document data
 * @param {PdfOptions} [options] - Title and file name
 * @returns {Promise<void>} - Resolves when the download starts
 */
export const generateQuotePDF = async (quote: QuoteData, options?: PdfOptions): Promise<void> => {
  const blob = await _generateQuoteBlob(quote, options);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = options?.filename ?? `Quote-${quote.id}.pdf`;
  link.click();
};

/**
 * Download the PDF of a quotation.
 * @param {QuoteData} quote - Document data
 * @returns {Promise<void>} - Resolves when the download starts
 */
export const generateQuotationPDF = (quote: QuoteData): Promise<void> => _downloadWithNotes(quote, "QUOTATION", `Quotation-${quote.id}.pdf`);

/**
 * Download the PDF of an invoice.
 * @param {QuoteData} quote - Document data
 * @returns {Promise<void>} - Resolves when the download starts
 */
export const generateInvoicePDF = (quote: QuoteData): Promise<void> => _downloadWithNotes(quote, "INVOICE", `Invoice-${quote.id}.pdf`);

/**
 * Download the delivery order PDF of an invoice, without any prices.
 * @param {QuoteData} quote - Document data
 * @returns {Promise<void>} - Resolves when the download starts
 */
export const generateDeliveryOrderPDF = async (quote: QuoteData): Promise<void> => {
  const filename = `Delivery-Order-${quote.id}.pdf`;
  const blob = await _generateQuoteBlob(quote, { title: "DELIVERY ORDER", filename, isPriceHidden: true });
  const link = document.createElement("a");
  link.setAttribute("href", URL.createObjectURL(blob));
  link.setAttribute("download", filename);
  link.click();
};
