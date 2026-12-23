import { fireEvent, render, screen } from "@/libs/unit-test";

import MasterPdfCreateComponent from "./MasterPdfCreate.component";
import type { MasterPdfCreateProps } from "./MasterPdfCreate.type";

jest.mock("@/app/layout", () => ({ children }: { children: React.ReactNode }): React.ReactElement => <div data-testid="layout">{children}</div>);
jest.mock("@/components/RichTextEditor", () => ({
  RichTextEditor: ({ value }: { value: string }): React.ReactElement => <textarea aria-label="Keterangan" readOnly value={value} />,
}));

const props: MasterPdfCreateProps = {
  mode: "create",
  formStatus: "ready",
  values: { keterangan: "<p>Lunas</p>", isActive: true },
  isSubmitting: false,
  errorMessage: null,
  onKeteranganChange: jest.fn(),
  onStatusChange: jest.fn(),
  onSubmit: jest.fn(),
  onBack: jest.fn(),
};

describe("MasterPdfCreateComponent", () => {
  it("should render the notes and handle status, submit and cancel", () => {
    render(<MasterPdfCreateComponent {...props} />);

    expect(screen.getByLabelText("Keterangan")).toHaveValue("<p>Lunas</p>");
    fireEvent.click(screen.getByRole("switch", { name: "PDF status" }));
    fireEvent.submit(screen.getByRole("button", { name: "Create PDF" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(jest.mocked(props.onStatusChange).mock.calls[0][0]).toBe(false);
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
    expect(props.onBack).toHaveBeenCalledTimes(1);
  });

  it("should block the buttons while saving", () => {
    render(<MasterPdfCreateComponent {...props} isSubmitting={true} />);

    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });

  it("should show the error and replace the form when data is unavailable", () => {
    render(<MasterPdfCreateComponent {...props} mode="edit" formStatus="error" errorMessage="Failed." />);

    expect(screen.getByRole("alert")).toHaveTextContent("Failed.");
    expect(screen.getByText("PDF data is unavailable. Please try again.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Update PDF" })).not.toBeInTheDocument();
  });
});
