import { configureStore } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

import apiClient from "@/libs/api/ApiClient/ApiClient";

import { apiRtkClient } from "./apiRtkClient";

import { masterCategoryService } from "@/services/master-category.service";

const createStore = () => configureStore({
  reducer: { [apiRtkClient.reducerPath]: apiRtkClient.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiRtkClient.middleware),
});

const createCategory = () => createStore().dispatch(masterCategoryService.endpoints.createCategory.initiate({ category_name: "Lighting", status: 1 }));

describe("apiRtkClient unique check", () => {
  const get = jest.spyOn(apiClient, "get");
  const request = jest.spyOn(apiClient, "request");

  beforeEach(() => {
    jest.clearAllMocks();
    request.mockResolvedValue({ data: { status: true, data: null, messages: [] } });
  });

  it("should not send a record that already exists", async () => {
    get.mockResolvedValue({ data: { data: [{ id: "1", category_name: "lighting" }] } });

    const result = await createCategory();

    expect(result.error).toEqual({ status: 409, data: expect.stringContaining("already exists") });
    expect(request).not.toHaveBeenCalled();
  });

  it("should let the backend decide when the check cannot run", async () => {
    get.mockRejectedValue(new Error("offline"));

    expect((await createCategory()).data).toEqual({ status: true, data: null, messages: [] });
  });

  it("should keep the reason of a rejected request", async () => {
    get.mockResolvedValue({ data: { data: [] } });
    request.mockRejectedValue(new AxiosError("x", "ERR", undefined, undefined, { status: 400, data: { messages: ["Too long."] } } as never));

    expect((await createCategory()).error).toEqual({ status: 400, data: "Too long." });
  });
});
