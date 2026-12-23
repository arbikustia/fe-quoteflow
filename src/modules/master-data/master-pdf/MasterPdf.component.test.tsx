import { fireEvent, render, screen } from "@/libs/unit-test";

import MasterPdfComponent from "./MasterPdf.component";
import type { MasterPdfProps, PdfData } from "./MasterPdf.type";

jest.mock("@/app/layout", () => ({ children }: { children: React.ReactNode }): React.ReactElement => <div data-testid="layout">{children}</div>);

const PDF: PdfData = {
  id: "pdf-1",
  excerpt: "Aurora",
 
  status: "active",
  createdAt: "04 November 2026 20:57",
};

/**
 * Build list view props.
 * @param {Partial<MasterPdfProps>} [overrides] - Props to override
 * @returns {MasterPdfProps} - Component props
 */
const createProps = (overrides?: Partial<MasterPdfProps>): MasterPdfProps => ({
  listStatus: "ready",
  pdfs: [PDF],
  totalPages: 1,
  totalCount: 1,
  currentPage: 1,
  pageSize: 10,
  canCreate: true,
  canEdit: true,
  onPageChange: jest.fn(),
  onPageSizeChange: jest.fn(),
  onSearchChange: jest.fn(),
  onBack: jest.fn(),
  onCreate: jest.fn(),
  onEdit: jest.fn(),
  ...overrides,
});

describe("MasterPdfComponent", () => {
  it("should render PDFs in the table and mobile cards", () => {
    render(<MasterPdfComponent {...createProps()} />);

    expect(screen.getAllByText("Aurora")).toHaveLength(2);
    expect(screen.getAllByText("04 November 2026 20:57")).toHaveLength(2);
  });

  it("should open edit from a mobile card and the row action", () => {
    const props = createProps();

    render(<MasterPdfComponent {...props} />);
    fireEvent.click(screen.getAllByText("Aurora")[0].closest("button") as HTMLButtonElement);
    fireEvent.click(screen.getByRole("button", { name: "Edit PDF Aurora" }));

    expect(props.onEdit).toHaveBeenCalledTimes(2);
  });

  it("should call create and search handlers", () => {
    const props = createProps();

    render(<MasterPdfComponent {...props} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Create New" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Create PDF" }));
    fireEvent.change(screen.getAllByPlaceholderText("Search PDF")[0], { target: { value: "aurora" } });

    expect(props.onCreate).toHaveBeenCalledTimes(2);
    expect(props.onSearchChange).toHaveBeenCalledTimes(1);
  });

  it("should hide create and edit actions without permission", () => {
    render(<MasterPdfComponent {...createProps({ canCreate: false, canEdit: false })} />);

    expect(screen.queryByRole("button", { name: "Create New" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Create PDF" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit PDF Aurora" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Aurora")[0].closest("button")).toBeDisabled();
  });

  it("should render matching table and card skeletons while loading", () => {
    render(<MasterPdfComponent {...createProps({ listStatus: "loading", pdfs: [] })} />);

    const tableSkeleton = screen.getByRole("status", { name: "Loading PDF table" });

    expect(tableSkeleton.querySelectorAll("th")).toHaveLength(5);
    expect(tableSkeleton.querySelectorAll("tbody tr")).toHaveLength(5);
    expect(screen.getAllByRole("status", { name: "Loading PDF card" })).toHaveLength(5);
  });

  it.each([
    ["empty", "No PDFs found."],
    ["error", "Unable to load PDFs."],
    ["missing", "PDF data is unavailable. Please try again."],
  ] as const)("should render the %s message in both layouts", (listStatus, message) => {
    render(<MasterPdfComponent {...createProps({ listStatus, pdfs: [] })} />);

    expect(screen.getAllByText(message)).toHaveLength(2);
  });

  it("should show the success toast passed from the form page", () => {
    render(<MasterPdfComponent {...createProps({ successMessage: "PDF created successfully." })} />);

    expect(screen.getByRole("alert")).toHaveTextContent("PDF created successfully.");
  });
});
