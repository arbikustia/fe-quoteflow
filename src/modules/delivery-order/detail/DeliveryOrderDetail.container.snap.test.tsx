import type * as React from "react";

import test from "@/libs/unit-test";

import DeliveryOrderDetailContainer from "./DeliveryOrderDetail.container";

jest.mock("./DeliveryOrderDetail.hook", () => ({ useDeliveryOrderDetail: (): Record<string, never> => ({}) }));
jest.mock("./DeliveryOrderDetail.component", () => ({
  DeliveryOrderDetailComponent: (): React.ReactElement => <div>Delivery order detail</div>,
}));

test.assertSnapshots(DeliveryOrderDetailContainer, [{ props: {}, desc: "should render the delivery order detail" }]);
