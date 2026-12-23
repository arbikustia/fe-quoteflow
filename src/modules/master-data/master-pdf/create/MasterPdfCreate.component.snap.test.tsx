import test from "@/libs/unit-test";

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

describe("MasterPdfCreateComponent Snapshot Test", () => {
  test.assertSnapshots(MasterPdfCreateComponent, [
    { desc: "should render the create form", props },
    { desc: "should render the loading message", props: { ...props, mode: "edit", formStatus: "loading" } },
  ]);
});
