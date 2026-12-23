import type { ChangeEvent } from "react";

import { act, renderHook } from "@/libs/unit-test";
import { downloadObjectUrl } from "@/utils/file.helpers";

import { useMasterCustomer } from "./MasterCustomer.hook";

const mockNavigate = jest.fn();
const mockExport = jest.fn();

jest.mock("@/utils/file.helpers", () => ({ downloadObjectUrl: jest.fn() }));
jest.mock("@/services/master-customer.service", () => ({
  useExportCustomersMutation: (): unknown[] => [mockExport, { isLoading: false }],
}));

jest.mock("react-router-dom", () => ({
  useNavigate: (): jest.Mock => mockNavigate,
}));

/**
 * Build a search input change event.
 * @param {string} value - Input value
 * @returns {ChangeEvent<HTMLInputElement>} - Change event
 */
const createSearchEvent = (value: string): ChangeEvent<HTMLInputElement> => ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

describe("useMasterCustomer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should start on the first page with the default page size", () => {
    const { result } = renderHook(useMasterCustomer);

    expect(result.current.queryParams).toEqual({ pageNumber: 1, pageSize: 10, searchTerm: "" });
  });

  it("should change page but never go below the first page", () => {
    const { result } = renderHook(useMasterCustomer);

    act(() => result.current.handlePageChange(3));
    expect(result.current.currentPage).toBe(3);

    act(() => result.current.handlePageChange(0));
    expect(result.current.currentPage).toBe(1);
  });

  it("should reset to the first page when page size or search changes", () => {
    const { result } = renderHook(useMasterCustomer);

    act(() => result.current.handlePageChange(3));
    act(() => result.current.handlePageSizeChange(20));
    expect(result.current.queryParams).toEqual({ pageNumber: 1, pageSize: 20, searchTerm: "" });

    act(() => result.current.handlePageChange(2));
    act(() => result.current.handleSearchChange(createSearchEvent("mega")));
    expect(result.current.queryParams).toEqual({ pageNumber: 1, pageSize: 20, searchTerm: "mega" });
  });

  it("should download the customers matching the current search", async () => {
    mockExport.mockReturnValue({ unwrap: (): Promise<string> => Promise.resolve("blob:customers") });
    const { result } = renderHook(useMasterCustomer);

    act(() => result.current.handleSearchChange(createSearchEvent("mega")));
    await act(async () => result.current.handleExport());

    expect(mockExport).toHaveBeenCalledWith("mega");
    expect(downloadObjectUrl).toHaveBeenCalledWith("blob:customers", "customers.xlsx");
  });

  it("should not download a file when the export fails", async () => {
    mockExport.mockReturnValue({ unwrap: (): Promise<string> => Promise.reject(new Error("network")) });
    const { result } = renderHook(useMasterCustomer);

    await act(async () => result.current.handleExport());

    expect(downloadObjectUrl).not.toHaveBeenCalled();
  });

  it("should navigate to master main, create and edit pages", () => {
    const { result } = renderHook(useMasterCustomer);

    act(result.current.handleBack);
    act(result.current.handleCreate);
    act(() => result.current.handleEdit({ id: "c-1", name: "A", email: "—", address: "—", phoneNumber: "—", status: "active" }));

    expect(mockNavigate.mock.calls).toEqual([["/master-main"], ["/master-customer/create"], ["/master-customer/edit/c-1"]]);
  });
});
