import test from "@/libs/unit-test";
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

describe("MasterPdfCreateContainer Snapshot Test", () => {
  beforeEach(() => {
    jest.mocked(useGetPdfByIdQuery).mockReturnValue({ data: undefined, isLoading: false } as never);
  });

  test.assertSnapshots(MasterPdfCreateContainer, [{ desc: "should render an empty create form", props: {} }]);
});
