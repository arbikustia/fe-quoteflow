import { MOCK_API_PDFS, MOCK_PDF_LIST_RESPONSE } from "@/fixture/master-pdf";
import { usePagePermission } from "@/hooks/usePagePermission";
import test from "@/libs/unit-test";
import { useGetPdfsQuery } from "@/services/master-pdf.service";

import MasterPdfContainer from "./MasterPdf.container";

jest.mock("@/hooks/useMasterActivityLog", () => ({ useMasterActivityLog: (): { logView: jest.Mock } => ({ logView: jest.fn() }) }));
jest.mock("@/app/layout", () => ({ children }: { children: React.ReactNode }): React.ReactElement => <div data-testid="layout">{children}</div>);
jest.mock("@/services/master-pdf.service", () => ({ useGetPdfsQuery: jest.fn() }));
jest.mock("@/hooks/usePagePermission", () => ({ usePagePermission: jest.fn() }));

// Dates are rendered in the runner's timezone; null keeps the snapshot stable
const RESPONSE_WITHOUT_DATES = { ...MOCK_PDF_LIST_RESPONSE, data: MOCK_API_PDFS.map((pdf) => ({ ...pdf, created_at: null })) };

describe("MasterPdfContainer Snapshot Test", () => {
  beforeEach(() => {
    jest.mocked(useGetPdfsQuery).mockReturnValue({ data: RESPONSE_WITHOUT_DATES, isLoading: false, isError: false } as never);
    jest.mocked(usePagePermission).mockReturnValue({ canView: true, canCreate: true, canEdit: true, isSuperadmin: false, isLoading: false });
  });

  test.assertSnapshots(MasterPdfContainer, [{ desc: "should render the PDF list from query data", props: {} }]);
});
