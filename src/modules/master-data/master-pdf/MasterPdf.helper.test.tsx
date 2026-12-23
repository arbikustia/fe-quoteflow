import { fireEvent, render, screen } from "@/libs/unit-test";

import {
  _createEditClickHandler,
  getPdfColumns,
  getPdfRowKey,
  renderPdfMobileCard,
} from "./MasterPdf.helper";
import type { PdfData } from "./MasterPdf.type";

const PDF: PdfData = {
  id: "pdf-1",
  excerpt: "Aurora",
 
  status: "inactive",
  createdAt: "04 November 2026 20:57",
};

describe("MasterPdf helper", () => {
  it("should call edit without bubbling the click", () => {
    const onEdit = jest.fn();
    const stopPropagation = jest.fn();

    _createEditClickHandler(PDF, onEdit)({ stopPropagation } as never);

    expect(stopPropagation).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(PDF);
  });

  it("should build columns with the edit action when allowed", () => {
    const onEdit = jest.fn();
    const columns = getPdfColumns(2, 10, true, onEdit);

    expect(columns.map((column) => column.key)).toEqual(["no", "keterangan", "status", "createdAt", "actions"]);

    render(<div>{columns.map((column) => <div key={column.key}>{column.render?.(PDF, 0)}</div>)}</div>);

    expect(screen.getByText("11")).toBeInTheDocument();
    expect(screen.getByText("Aurora")).toBeInTheDocument();
    expect(screen.getByText("inactive")).toHaveClass("bg-danger-subtle");
    expect(screen.getByText("04 November 2026 20:57")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit PDF Aurora" }));
    expect(onEdit).toHaveBeenCalledWith(PDF);
  });

  it("should hide the action column without edit permission", () => {
    expect(getPdfColumns(1, 10, false, jest.fn()).map((column) => column.key)).not.toContain("actions");
  });

  it("should use the PDF id as the row key", () => {
    expect(getPdfRowKey(PDF)).toBe("pdf-1");
  });

  it("should render a mobile card that opens edit when allowed", () => {
    const onEdit = jest.fn();

    render(renderPdfMobileCard({ pdf: PDF, canEdit: true, onEdit }));
    fireEvent.click(screen.getByRole("button"));

    expect(screen.getByText("04 November 2026 20:57")).toBeInTheDocument();
    expect(onEdit).toHaveBeenCalledWith(PDF);
  });

  it("should disable the mobile card without edit permission", () => {
    render(renderPdfMobileCard({ pdf: PDF, canEdit: false, onEdit: jest.fn() }));

    expect(screen.getByRole("button")).toBeDisabled();
  });
});
