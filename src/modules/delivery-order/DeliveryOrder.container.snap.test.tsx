import type * as React from "react";

import test from "@/libs/unit-test";

import DeliveryOrderContainer from "./DeliveryOrder.container";

jest.mock("@/modules/invoice/Invoice.hook", () => ({ useInvoicePagination: (): Record<string, never> => ({}) }));
jest.mock("./DeliveryOrder.hook", () => ({ useDeliveryOrderNavigation: (): Record<string, never> => ({}) }));
jest.mock("./DeliveryOrder.component", () => ({
  DeliveryOrderComponent: (): React.ReactElement => <div>Delivery order list</div>,
}));
jest.mock("@/hooks/usePagePermission", () => ({
  usePagePermission: (): { canView: boolean } => ({ canView: true }),
}));

test.assertSnapshots(DeliveryOrderContainer, [{ props: {}, desc: "should render the delivery order list" }]);
