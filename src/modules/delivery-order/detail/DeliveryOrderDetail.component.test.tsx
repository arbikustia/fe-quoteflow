import { fireEvent, render, screen } from "@/libs/unit-test";

import { DELIVERY_ORDER_INVOICE } from "@/fixture/delivery-order";

import type { DeliveryOrderDetailState } from "../DeliveryOrder.type";

import { DeliveryOrderDetailComponent } from "./DeliveryOrderDetail.component";

jest.mock("@/app/layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }): React.ReactElement => <div>{children}</div>,
}));

/**
 * Build detail props.
 * @param {Partial<DeliveryOrderDetailState>} [overrides] - Prop overrides
 * @returns {DeliveryOrderDetailState} - Detail props
 */
const createProps = (overrides: Partial<DeliveryOrderDetailState> = {}): DeliveryOrderDetailState => ({
  invoice: DELIVERY_ORDER_INVOICE,
  isLoading: false,
  errorMessage: null,
  goBack: jest.fn(),
  handleDownload: jest.fn(),
  ...overrides,
});

describe("DeliveryOrderDetailComponent", (): void => {
  it("should render items without prices, pricing summary or voucher", (): void => {
    const props = createProps();
    render(<DeliveryOrderDetailComponent {...props} />);

    expect(screen.getByText("Speaker")).toBeTruthy();
    expect(screen.queryByText(/Rp/)).toBeNull();
    expect(screen.queryByText("Subtotal")).toBeNull();
    expect(screen.queryByText("Grand Total")).toBeNull();
    expect(screen.queryByText("October Promo")).toBeNull();

    fireEvent.click(screen.getAllByText("Download PDF")[0]);
    expect(props.handleDownload).toHaveBeenCalled();
  });

  it("should render project items without prices", (): void => {
    const projectInvoice = {
      ...DELIVERY_ORDER_INVOICE,
      quotation: { ...DELIVERY_ORDER_INVOICE.quotation, transaction: { ...DELIVERY_ORDER_INVOICE.quotation.transaction, service_type_name: "PROJECT" } },
    };
    render(<DeliveryOrderDetailComponent {...createProps({ invoice: projectInvoice })} />);

    expect(screen.getByText("Audio Package")).toBeTruthy();
    expect(screen.getByText("Mixer")).toBeTruthy();
    expect(screen.queryByText(/Rp/)).toBeNull();
  });

  it("should show loading, error and unavailable states", (): void => {
    const { rerender } = render(<DeliveryOrderDetailComponent {...createProps({ invoice: null, isLoading: true })} />);

    expect(screen.getByText("Loading delivery order…")).toBeTruthy();

    rerender(<DeliveryOrderDetailComponent {...createProps({ invoice: null, errorMessage: "Unable to load delivery order detail." })} />);
    expect(screen.getByRole("alert").textContent).toBe("Unable to load delivery order detail.");

    rerender(<DeliveryOrderDetailComponent {...createProps({ invoice: null })} />);
    expect(screen.getByText("Delivery order detail is unavailable.")).toBeTruthy();
  });
});
