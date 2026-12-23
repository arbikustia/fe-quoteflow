import type * as React from "react";

import { render, screen } from "@/libs/unit-test";

import DeliveryOrderDetailContainer from "./DeliveryOrderDetail.container";

jest.mock("./DeliveryOrderDetail.hook", () => ({ useDeliveryOrderDetail: (): Record<string, never> => ({}) }));
jest.mock("./DeliveryOrderDetail.component", () => ({
  DeliveryOrderDetailComponent: (): React.ReactElement => <div>Delivery order detail</div>,
}));

describe("DeliveryOrderDetailContainer", (): void => {
  it("should render the detail component", (): void => {
    render(<DeliveryOrderDetailContainer />);

    expect(screen.getByText("Delivery order detail")).toBeTruthy();
  });
});
