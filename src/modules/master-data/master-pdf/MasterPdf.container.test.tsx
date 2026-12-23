import { MemoryRouter } from "react-router-dom";

import { MOCK_PDF_LIST_RESPONSE } from "@/fixture/master-pdf";
import { usePagePermission } from "@/hooks/usePagePermission";
import { render, screen } from "@/libs/unit-test";
import { useGetPdfsQuery } from "@/services/master-pdf.service";

import MasterPdfContainer from "./MasterPdf.container";

jest.mock("@/hooks/useMasterActivityLog", () => ({ useMasterActivityLog: (): { logView: jest.Mock } => ({ logView: jest.fn() }) }));
jest.mock("@/app/layout", () => ({ children }: { children: React.ReactNode }): React.ReactElement => <div data-testid="layout">{children}</div>);
jest.mock("@/services/master-pdf.service", () => ({ useGetPdfsQuery: jest.fn() }));
jest.mock("@/hooks/usePagePermission", () => ({ usePagePermission: jest.fn() }));

/**
 * Render the container inside a router.
 * @param {string} [successMessage] - Router state success message
 * @returns {void}
 */
const renderContainer = (successMessage?: string): void => {
  render(
    <MemoryRouter initialEntries={[{ pathname: "/master-pdf", state: { successMessage } }]}>
      <MasterPdfContainer />
    </MemoryRouter>,
  );
};

describe("MasterPdfContainer", () => {
  beforeEach(() => {
    jest.mocked(useGetPdfsQuery).mockReturnValue({ data: MOCK_PDF_LIST_RESPONSE, isLoading: false, isError: false } as never);
    jest.mocked(usePagePermission).mockReturnValue({ canView: true, canCreate: true, canEdit: true, isSuperadmin: false, isLoading: false });
  });

  it("should query the first page and render normalized PDFs", () => {
    renderContainer();

    expect(useGetPdfsQuery).toHaveBeenCalledWith({ pageNumber: 1, pageSize: 10, searchTerm: "" });
    expect(usePagePermission).toHaveBeenCalledWith("/master-pdf");
    expect(screen.getAllByText("Kristofer")).toHaveLength(2);
    expect(screen.getAllByText("inactive")).toHaveLength(2);
  });

  it("should hide create and edit actions without permission", () => {
    jest.mocked(usePagePermission).mockReturnValue({ canView: true, canCreate: false, canEdit: false, isSuperadmin: false, isLoading: false });

    renderContainer();

    expect(screen.queryByRole("button", { name: "Create PDF" })).not.toBeInTheDocument();
    expect(screen.queryAllByRole("button", { name: /^Edit PDF/ })).toHaveLength(0);
  });

  it("should show the success message from router state", () => {
    renderContainer("PDF updated successfully.");

    expect(screen.getByRole("alert")).toHaveTextContent("PDF updated successfully.");
  });
});
