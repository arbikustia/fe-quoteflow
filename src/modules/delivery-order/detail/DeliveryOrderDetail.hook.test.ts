import { renderHook } from "@/libs/unit-test";

import { DELIVERY_ORDER_INVOICE } from "@/fixture/delivery-order";
import * as InvoiceService from "@/services/invoice.service";
import { generateDeliveryOrderPDF } from "@/utils/pdfGenerator";

import { useDeliveryOrderDetail } from "./DeliveryOrderDetail.hook";

import * as Router from "react-router-dom";

jest.mock("react-router-dom", () => ({ useNavigate: jest.fn(), useParams: jest.fn() }));
jest.mock("@/services/invoice.service", () => ({ useGetInvoiceByIdQuery: jest.fn() }));
jest.mock("@/utils/pdfGenerator", () => ({ generateDeliveryOrderPDF: jest.fn((): Promise<void> => Promise.resolve()) }));

const navigate = jest.fn();

/**
 * Mock the invoice detail query result.
 * @param {object} result - Query result
 * @returns {void} - Nothing
 */
const mockQuery = (result: object): void => {
  jest.mocked(InvoiceService.useGetInvoiceByIdQuery).mockReturnValue(result as never);
};

describe("useDeliveryOrderDetail", (): void => {
  beforeEach((): void => {
    jest.clearAllMocks();
    jest.mocked(Router.useNavigate).mockReturnValue(navigate);
    jest.mocked(Router.useParams).mockReturnValue({ id: "invoice-1" });
  });

  it("should expose the invoice, go back and download the PDF", (): void => {
    mockQuery({ data: { status: true, data: DELIVERY_ORDER_INVOICE }, error: undefined, isLoading: false });
    const { result } = renderHook(() => useDeliveryOrderDetail());

    result.current.goBack();
    result.current.handleDownload();

    expect(result.current.invoice).toEqual(DELIVERY_ORDER_INVOICE);
    expect(result.current.errorMessage).toBeNull();
    expect(navigate).toHaveBeenCalledWith(-1);
    expect(generateDeliveryOrderPDF).toHaveBeenCalledWith(expect.objectContaining({ id: "INV-001" }));
  });

  it("should report a query error and skip download without invoice", (): void => {
    mockQuery({ data: undefined, error: { status: 500 }, isLoading: false });
    const { result } = renderHook(() => useDeliveryOrderDetail());

    result.current.handleDownload();

    expect(result.current.errorMessage).toBe("Unable to load delivery order detail.");
    expect(generateDeliveryOrderPDF).not.toHaveBeenCalled();
  });

  it("should report missing data", (): void => {
    mockQuery({ data: { status: false, data: null }, error: undefined, isLoading: false });
    const { result } = renderHook(() => useDeliveryOrderDetail());

    expect(result.current.errorMessage).toBe("Delivery order detail is unavailable.");
  });
});
