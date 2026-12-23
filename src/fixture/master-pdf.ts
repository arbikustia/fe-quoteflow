import type { ApiPdf, PdfListResponse } from "@/modules/master-data/master-pdf/MasterPdf.type";

export const MOCK_API_PDFS: ApiPdf[] = [
  {
    id: "pdf-1",
    keterangan: "<p>Aurora</p>",
    status: 1,
    created_at: "2026-11-04 20:57:01",
    updated_at: "2026-11-04 20:57:27",
  },
  {
    id: "pdf-2",
    keterangan: "<p>Kristofer</p>",
    status: 0,
    created_at: null,
    updated_at: null,
  },
];

export const MOCK_PDF_LIST_RESPONSE: PdfListResponse = {
  data: MOCK_API_PDFS,
  page_number: 1,
  total_pages: 1,
  total_count: MOCK_API_PDFS.length,
  has_previous: false,
  has_next: false,
};
