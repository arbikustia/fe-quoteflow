import test from "@/libs/unit-test";

import { DELIVERY_ORDER_ROW } from "@/fixture/delivery-order";

import { DeliveryOrderComponent } from "./DeliveryOrder.component";
import type { DeliveryOrderProps } from "./DeliveryOrder.type";

jest.mock("@/app/layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }): React.ReactElement => <div>{children}</div>,
}));

const props: DeliveryOrderProps = {
  currentPage: 1,
  pageSize: 10,
  paginatedData: [DELIVERY_ORDER_ROW],
  totalPages: 1,
  totalCount: 1,
  isLoading: false,
  isEmpty: false,
  errorMessage: undefined,
  setSearchTerm: jest.fn(),
  goToPage: jest.fn(),
  changePageSize: jest.fn(),
  onBack: jest.fn(),
  onRowClick: jest.fn(),
  onDetail: jest.fn(),
  onDownload: jest.fn((): Promise<void> => Promise.resolve()),
};

test.assertSnapshots(DeliveryOrderComponent, [
  { props, desc: "should render the delivery order list" },
  { props: { ...props, paginatedData: [], isEmpty: true }, desc: "should render the empty delivery order list" },
]);
