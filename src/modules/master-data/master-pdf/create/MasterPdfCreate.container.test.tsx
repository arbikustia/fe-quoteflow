import { MemoryRouter, Route, Routes } from "react-router-dom";

import { render, screen } from "@/libs/unit-test";
import { useGetPdfByIdQuery } from "@/services/master-pdf.service";

import MasterPdfCreateContainer from "./MasterPdfCreate.container";

jest.mock("@/app/layout", () => ({ children }: { children: React.ReactNode }): React.ReactElement => <div data-testid="layout">{children}</div>);
jest.mock("@/components/RichTextEditor", () => ({
  RichTextEditor: ({ value }: { value: string }): React.ReactElement => <textarea aria-label="Keterangan" readOnly value={value} />,
}));
jest.mock("@/hooks/useMasterActivityLog", () => ({ useMasterActivityLog: (): { logCreate: jest.Mock; logEdit: jest.Mock } => ({ logCreate: jest.fn(), logEdit: jest.fn() }) }));
jest.mock("@/services/master-pdf.service", () => ({
  useCreatePdfMutation: (): unknown[] => [jest.fn(), { isLoading: false }],
  useUpdatePdfMutation: (): unknown[] => [jest.fn(), { isLoading: false }],
  useGetPdfByIdQuery: jest.fn(),
}));

describe("MasterPdfCreateContainer", () => {
  it("should load the record by route id into the edit form", () => {
    jest.mocked(useGetPdfByIdQuery).mockReturnValue({ data: { status: true, data: { id: "1", keterangan: "<p>Lunas</p>", status: 0 }, messages: null }, isLoading: false } as never);

    render(
      <MemoryRouter initialEntries={["/master-pdf/edit/1"]}>
        <Routes>
          <Route path="/master-pdf/edit/:id" element={<MasterPdfCreateContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(useGetPdfByIdQuery).toHaveBeenCalledWith("1", { skip: false });
    expect(screen.getByLabelText("Keterangan")).toHaveValue("<p>Lunas</p>");
    expect(screen.getByRole("switch", { name: "PDF status" })).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Update PDF" })).toBeInTheDocument();
  });
});
