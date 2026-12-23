import { configureStore } from "@reduxjs/toolkit";

import apiClient from "@/libs/api/ApiClient/ApiClient";
import { apiRtkClient } from "@/libs/ApiRtkServices/apiRtkClient";

import { notify } from "@/components/Notification";

import { MUTATION_MESSAGES } from "./notification.config";
import { notificationMiddleware } from "./notification.middleware";

import { invoiceService } from "@/services/invoice.service";
import { masterCustomerService } from "@/services/master-customer.service";
import { noteService } from "@/services/note.service";
import { orderService } from "@/services/order.service";
import { paymentService } from "@/services/payment.service";
import { permissionService } from "@/services/permission.service";
import { quotationService } from "@/services/quotation.service";
import { rentalChecklistService } from "@/services/rental-checklist.service";
import { rentalOrderService } from "@/services/rental-order.service";
import { rentalReturnService } from "@/services/rental-return.service";

jest.mock("@/components/Notification", () => ({ notify: jest.fn() }));

const deleteNote = async (): Promise<void> => {
  const store = configureStore({
    reducer: { [apiRtkClient.reducerPath]: apiRtkClient.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiRtkClient.middleware, notificationMiddleware),
  });

  await store.dispatch(noteService.endpoints.deleteNote.initiate({ id: "1" }));
};

describe("notificationMiddleware", () => {
  const request = jest.spyOn(apiClient, "request");

  beforeEach(() => jest.clearAllMocks());

  it("should announce a successful mutation", async () => {
    request.mockResolvedValue({ data: { status: true, messages: [] } });
    await deleteNote();

    expect(jest.mocked(notify).mock.calls).toEqual([["success", "Note deleted successfully."]]);
  });

  it("should announce the reason when the API answers with status false", async () => {
    request.mockResolvedValue({ data: { status: false, messages: ["Note is locked."] } });
    await deleteNote();

    expect(jest.mocked(notify).mock.calls).toEqual([["error", "Note is locked."]]);
  });

  it("should announce a failed request", async () => {
    request.mockRejectedValue(new Error("offline"));
    await deleteNote();

    expect(jest.mocked(notify).mock.calls).toEqual([["error", expect.stringContaining("Unable to reach the server")]]);
  });

  it("should only list mutations that exist", () => {
    const services = [invoiceService, masterCustomerService, noteService, orderService, paymentService, permissionService, quotationService, rentalChecklistService, rentalOrderService, rentalReturnService];
    const endpointNames = services.flatMap((service) => Object.keys(service.endpoints));

    expect(endpointNames).toEqual(expect.arrayContaining(Object.keys(MUTATION_MESSAGES)));
  });
});
