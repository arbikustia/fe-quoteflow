import { configureStore } from "@reduxjs/toolkit";

import apiClient from "@/libs/api/ApiClient/ApiClient";
import { apiRtkClient } from "@/libs/ApiRtkServices/apiRtkClient";

import { masterCustomerService } from "./master-customer.service";

/**
 * Run the customer export through a fresh store.
 * @param {string} searchTerm - Search term
 * @returns {Promise<string>} - Object URL of the exported file
 */
const exportCustomers = (searchTerm: string): Promise<string> => {
  const store = configureStore({
    reducer: { [apiRtkClient.reducerPath]: apiRtkClient.reducer },
    middleware: (getDefault) => getDefault().concat(apiRtkClient.middleware),
  });

  return store.dispatch(masterCustomerService.endpoints.exportCustomers.initiate(searchTerm)).unwrap();
};

describe("exportCustomers", () => {
  beforeAll(() => {
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: jest.fn(() => "blob:customers") });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should request the Excel file with the active search", async () => {
    const get = jest.spyOn(apiClient, "get").mockResolvedValue({ data: new Blob(["xlsx"]) });

    await expect(exportCustomers("mega")).resolves.toBe("blob:customers");
    expect(get).toHaveBeenCalledWith("/api/customer/export", { params: { SearchTerm: "mega" }, responseType: "blob" });
  });

  it("should return a readable error when the export fails", async () => {
    jest.spyOn(apiClient, "get").mockRejectedValue(new Error("network"));

    await expect(exportCustomers("")).rejects.toEqual({ status: 0, data: "Unable to export customers." });
  });
});
