import { MOCK_PDF_LIST_RESPONSE } from "@/fixture/master-pdf";

import { getPdfRowNumber, normalizePdfList } from "./MasterPdf.util";

describe("MasterPdf util", () => {
  it("should return a loading view while the query is loading", () => {
    expect(normalizePdfList({ data: undefined, isLoading: true, isError: false })).toEqual({
      listStatus: "loading",
      pdfs: [],
      totalPages: 0,
      totalCount: 0,
    });
  });

  it("should return error and missing views", () => {
    expect(normalizePdfList({ data: undefined, isLoading: false, isError: true }).listStatus).toBe("error");
    expect(normalizePdfList({ data: undefined, isLoading: false, isError: false }).listStatus).toBe("missing");
  });

  it("should return a missing view when a row does not match the schema", () => {
    const data = { ...MOCK_PDF_LIST_RESPONSE, data: [{ name: "x" }] } as never;

    expect(normalizePdfList({ data, isLoading: false, isError: false }).listStatus).toBe("missing");
  });

  it("should return an empty view when the page has no PDFs", () => {
    const data = { ...MOCK_PDF_LIST_RESPONSE, data: [], total_count: 0 };

    expect(normalizePdfList({ data, isLoading: false, isError: false }).listStatus).toBe("empty");
  });

  it("should normalize PDFs with status and date", () => {
    const listView = normalizePdfList({ data: MOCK_PDF_LIST_RESPONSE, isLoading: false, isError: false });

    expect(listView.listStatus).toBe("ready");
    expect(listView.totalCount).toBe(2);
    expect(listView.pdfs[0]).toEqual({
      id: "pdf-1",
      excerpt: "Aurora",
      status: "active",
      createdAt: "04 November 2026 20:57",
    });
    expect(listView.pdfs[1]).toEqual({ id: "pdf-2", excerpt: "Kristofer", status: "inactive", createdAt: "-" });
  });

  it("should show a placeholder for a missing notes", () => {
    const data = { ...MOCK_PDF_LIST_RESPONSE, data: [{ ...MOCK_PDF_LIST_RESPONSE.data[1], keterangan: null }] };

    expect(normalizePdfList({ data, isLoading: false, isError: false }).pdfs[0].excerpt).toBe("-");
  });

  it("should number rows across pages", () => {
    expect(getPdfRowNumber(1, 10, 0)).toBe(1);
    expect(getPdfRowNumber(3, 20, 4)).toBe(45);
  });
});
