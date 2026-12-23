import apiClient from "@/libs/api/ApiClient/ApiClient";
import { apiRtkClient } from "@/libs/ApiRtkServices/apiRtkClient";

import ENDPOINT from "@/constants/endpoint.constant";
import type { ApiEnvelope } from "@/types/api.type";

import { ALL_RECORDS_PARAMS, pickRecordById } from "./detail.util";

import type {
  ApiCustomer,
  CustomerAllResponse,
  CustomerCreatePayload,
  CustomerListParams,
  CustomerListResponse,
  CustomerMutationResponse,
  CustomerUpdatePayload,
} from "@/modules/master-data/master-customer/MasterCustomer.type";

const CUSTOMER_TAG = "Customer";

export const masterCustomerService = apiRtkClient.injectEndpoints({
  endpoints: (builder) => ({
    getAllCustomers: builder.query<CustomerAllResponse, void>({
      query: () => ({ url: ENDPOINT.MASTER_CUSTOMER.ALL, method: "GET" }),
      providesTags: [CUSTOMER_TAG],
    }),
    getCustomers: builder.query<CustomerListResponse, CustomerListParams>({
      query: (params) => ({
        url: ENDPOINT.MASTER_CUSTOMER.PAGED,
        method: "GET",
        params: {
          PageNumber: params.pageNumber,
          PageSize: params.pageSize,
          SearchTerm: params.searchTerm,
        },
      }),
      providesTags: [CUSTOMER_TAG],
    }),
    getCustomerById: builder.query<CustomerMutationResponse, string>({
      query: () => ({ url: ENDPOINT.MASTER_CUSTOMER.PAGED, method: "GET", params: ALL_RECORDS_PARAMS }),
      transformResponse: (response: ApiEnvelope<ApiCustomer | ApiCustomer[] | null>, _meta, id): CustomerMutationResponse => pickRecordById(response, id),
      providesTags: [CUSTOMER_TAG],
    }),
    createCustomer: builder.mutation<CustomerMutationResponse, CustomerCreatePayload>({
      query: (body) => ({ url: ENDPOINT.MASTER_CUSTOMER.CREATE, method: "POST", data: body, unique: { url: ENDPOINT.MASTER_CUSTOMER.PAGED, fields: ["email"] } }),
      invalidatesTags: [CUSTOMER_TAG],
    }),
    updateCustomer: builder.mutation<CustomerMutationResponse, CustomerUpdatePayload>({
      query: (body) => ({ url: `${ENDPOINT.MASTER_CUSTOMER.DETAIL}/${body.id}`, method: "PUT", data: body, unique: { url: ENDPOINT.MASTER_CUSTOMER.PAGED, fields: ["email"], id: body.id } }),
      invalidatesTags: [CUSTOMER_TAG],
    }),
    exportCustomers: builder.mutation<string, string>({
      queryFn: async (searchTerm) => {
        try {
          const response = await apiClient.get<Blob>(ENDPOINT.MASTER_CUSTOMER.EXPORT, { params: { SearchTerm: searchTerm }, responseType: "blob" });

          return { data: URL.createObjectURL(response.data) };
        } catch {
          return { error: { status: 0, data: "Unable to export customers." } };
        }
      },
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAllCustomersQuery,
  useGetCustomersQuery,
  useGetCustomerByIdQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useExportCustomersMutation,
} = masterCustomerService;
