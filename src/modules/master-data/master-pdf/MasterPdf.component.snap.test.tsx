import test from "@/libs/unit-test";

import MasterPdfComponent from "./MasterPdf.component";
import type { MasterPdfProps } from "./MasterPdf.type";

jest.mock("@/app/layout", () => ({ children }: { children: React.ReactNode }): React.ReactElement => <div data-testid="layout">{children}</div>);

const props: MasterPdfProps = {
  listStatus: "ready",
  pdfs: [
    { id: "pdf-1", excerpt: "Aurora", status: "active", createdAt: "04 November 2026 20:57" },
    { id: "pdf-2", excerpt: "Kristofer", status: "inactive", createdAt: "-" },
  ],
  totalPages: 1,
  totalCount: 2,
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
};

describe("MasterPdfComponent Snapshot Test", () => {
  test.assertSnapshots(MasterPdfComponent, [
    { desc: "should render PDF rows", props },
    { desc: "should render read-only rows without permissions", props: { ...props, canCreate: false, canEdit: false } },
    { desc: "should render loading skeletons", props: { ...props, listStatus: "loading", pdfs: [] } },
    { desc: "should render empty message", props: { ...props, listStatus: "empty", pdfs: [] } },
  ]);
});
