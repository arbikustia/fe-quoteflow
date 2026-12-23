import { act, renderHook } from "@/libs/unit-test";

import { DELIVERY_ORDER_INVOICE, DELIVERY_ORDER_ROW } from "@/fixture/delivery-order";
import * as InvoiceService from "@/services/invoice.service";
import { generateDeliveryOrderPDF } from "@/utils/pdfGenerator";

import { useDeliveryOrderNavigation } from "./DeliveryOrder.hook";

import * as Router from "react-router-dom";

jest.mock("react-router-dom", () => ({ useNavigate: jest.fn() }));
jest.mock("@/services/invoice.service", () => ({ useLazyGetInvoiceByIdQuery: jest.fn() }));
jest.mock("@/utils/pdfGenerator", () => ({ generateDeliveryOrderPDF: jest.fn((): Promise<void> => Promise.resolve()) }));

const navigate = jest.fn();
const getInvoice = jest.fn();

describe("useDeliveryOrderNavigation", (): void => {
  beforeEach((): void => {
    jest.clearAllMocks();
    jest.mocked(Router.useNavigate).mockReturnValue(navigate);
    jest.mocked(InvoiceService.useLazyGetInvoiceByIdQuery).mockReturnValue([getInvoice] as never);
  });

  it("should navigate back, to detail and on row click", (): void => {
    const { result } = renderHook(() => useDeliveryOrderNavigation());

    result.current.onBack();
    result.current.onDetail(DELIVERY_ORDER_ROW);
    result.current.onRowClick(DELIVERY_ORDER_ROW);

    expect(navigate).toHaveBeenNthCalledWith(1, "/report/main");
    expect(navigate).toHaveBeenNthCalledWith(2, "/delivery-order/invoice-1");
    expect(navigate).toHaveBeenNthCalledWith(3, "/delivery-order/invoice-1");
  });

  it("should download the delivery order PDF from invoice detail", async (): Promise<void> => {
    getInvoice.mockReturnValue({ unwrap: (): Promise<object> => Promise.resolve({ data: DELIVERY_ORDER_INVOICE }) });
    const { result } = renderHook(() => useDeliveryOrderNavigation());

    await act(async (): Promise<void> => { await result.current.onDownload(DELIVERY_ORDER_ROW); });

    expect(getInvoice).toHaveBeenCalledWith("invoice-1");
    expect(generateDeliveryOrderPDF).toHaveBeenCalledWith(expect.objectContaining({ id: "INV-001" }));
  });

  it("should skip the download without invoice data", async (): Promise<void> => {
    getInvoice.mockReturnValue({ unwrap: (): Promise<object> => Promise.resolve({ data: null }) });
    const { result } = renderHook(() => useDeliveryOrderNavigation());

    await act(async (): Promise<void> => { await result.current.onDownload(DELIVERY_ORDER_ROW); });

    expect(generateDeliveryOrderPDF).not.toHaveBeenCalled();
  });
});
