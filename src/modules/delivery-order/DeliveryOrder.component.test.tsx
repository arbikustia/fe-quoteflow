import { fireEvent, render, screen } from "@/libs/unit-test";

import { DELIVERY_ORDER_ROW } from "@/fixture/delivery-order";

import { DeliveryOrderComponent } from "./DeliveryOrder.component";
import type { DeliveryOrderProps } from "./DeliveryOrder.type";

jest.mock("@/app/layout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }): React.ReactElement => <div>{children}</div>,
}));

/**
 * Build component props.
 * @param {Partial<DeliveryOrderProps>} [overrides] - Prop overrides
 * @returns {DeliveryOrderProps} - Component props
 */
const createProps = (overrides: Partial<DeliveryOrderProps> = {}): DeliveryOrderProps => ({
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
  ...overrides,
});

describe("DeliveryOrderComponent", (): void => {
  it("should render rows without any price or payment status", (): void => {
    render(<DeliveryOrderComponent {...createProps()} />);

    expect(screen.getAllByText("INV-001").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Delivery Order List").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Rp/)).toBeNull();
    expect(screen.queryByText("Belum Lunas")).toBeNull();
  });

  it("should call download, detail and search handlers", (): void => {
    const props = createProps();
    render(<DeliveryOrderComponent {...props} />);

    fireEvent.click(screen.getByLabelText("Download PDF"));
    fireEvent.click(screen.getByLabelText("View delivery order detail"));
    fireEvent.change(screen.getAllByPlaceholderText("Search delivery order")[0], { target: { value: "gala" } });

    expect(props.onDownload).toHaveBeenCalledWith(DELIVERY_ORDER_ROW);
    expect(props.onDetail).toHaveBeenCalledWith(DELIVERY_ORDER_ROW);
    expect(props.setSearchTerm).toHaveBeenCalledWith("gala");
  });

  it("should show loading, error and empty states", (): void => {
    const { rerender } = render(<DeliveryOrderComponent {...createProps({ isLoading: true })} />);

    expect(screen.getAllByText("Loading delivery orders…").length).toBeGreaterThan(0);

    rerender(<DeliveryOrderComponent {...createProps({ errorMessage: "x" })} />);
    expect(screen.getAllByText("Unable to load delivery orders.").length).toBeGreaterThan(0);

    rerender(<DeliveryOrderComponent {...createProps({ isEmpty: true, paginatedData: [] })} />);
    expect(screen.getAllByText("No delivery orders found.").length).toBeGreaterThan(0);
  });
});
