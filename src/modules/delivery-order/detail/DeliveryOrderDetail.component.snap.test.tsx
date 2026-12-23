import test from "@/libs/unit-test";

import { DELIVERY_ORDER_INVOICE } from "@/fixture/delivery-order";

import type { DeliveryOrderDetailState } from "../DeliveryOrder.type";

import { DeliveryOrderDetailComponent } from "./DeliveryOrderDetail.component";

jest.mock("@/app/layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }): React.ReactElement => <div>{children}</div>,
}));

const props: DeliveryOrderDetailState = {
  invoice: DELIVERY_ORDER_INVOICE,
  isLoading: false,
  errorMessage: null,
  goBack: jest.fn(),
  handleDownload: jest.fn(),
};

test.assertSnapshots(DeliveryOrderDetailComponent, [
  { props, desc: "should render the delivery order detail without prices" },
  { props: { ...props, invoice: null, isLoading: true }, desc: "should render the loading state" },
]);
