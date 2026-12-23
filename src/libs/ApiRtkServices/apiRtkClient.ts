import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import { createApi } from "@reduxjs/toolkit/query/react";
import axios from "axios";

import apiClient from "@/libs/api/ApiClient/ApiClient";

import type { ApiBaseData, ApiError } from "@/types/api.type";

import type { ApiRequestConfig } from "./apiRequest.type";
import { UniqueListSchema, UniqueRecordSchema } from "./apiRequest.type";
import { findDuplicateMessage, getResponseErrorMessages } from "./apiRequest.util";

import { ALL_RECORDS_PARAMS } from "@/services/detail.util";

/**
 * Check whether another record already uses a value that must be unique.
 * @param {ApiRequestConfig} requestConfig - Request with an optional uniqueness rule
 * @returns {Promise<string | null>} - Duplicate message, or null when the request may be sent
 */
const _getDuplicateMessage = async (requestConfig: ApiRequestConfig): Promise<string | null> => {
  const { data, unique } = requestConfig;

  if (!unique) {
    return null;
  }

  try {
    const response = await apiClient.get(unique.url, { params: ALL_RECORDS_PARAMS });

    return findDuplicateMessage(unique, UniqueRecordSchema.parse(data), UniqueListSchema.parse(response.data).data);
  } catch {
    // The check only helps the user: when it cannot run, the backend decides.
    return null;
  }
};

/**
 * Execute an Axios request for RTK Query.
 * @param {ApiRequestConfig} requestConfig - Axios request configuration
 * @returns {Promise<{ data: ApiBaseData } | { error: ApiError }>} RTK Query result
 */
const axiosBaseQuery: BaseQueryFn<ApiRequestConfig, ApiBaseData, ApiError> = async (
  requestConfig: ApiRequestConfig,
) => {
  const duplicateMessage = await _getDuplicateMessage(requestConfig);

  if (duplicateMessage) {
    return { error: { status: 409, data: duplicateMessage } };
  }

  try {
    const response = await apiClient.request<ApiBaseData>(requestConfig);

    return { data: response.data };
  } catch (error) {
    const response = axios.isAxiosError(error) ? error.response : undefined;
    const status = response?.status ?? 0;

    return { error: { status, data: getResponseErrorMessages(status, response?.data) } };
  }
};

export const apiRtkClient = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery,
  tagTypes: [
    "Customer",
    "Category",
    "Item",
    "Role",
    "Voucher",
    "Project",
    "ServiceType",
    "PaymentMethod",
    "PaymentType",
    "Pic",
    "SettingPdf",
    "User",
    "Order",
    "OrderType",
    "Quotation",
    "Invoice",
    "Payment",
    "Note",
    "EmailSender",
    "Mail",
    "ActivityLog",
    "RentalOrder",
    "RentalChecklist",
    "RentalReturn",
    "Calendar",
    "Dashboard",
    "Permission",
  ],
  endpoints: () => ({}),
});
