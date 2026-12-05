import { apiRtkClient } from "@/libs/ApiRtkServices/apiRtkClient";

import ENDPOINT from "@/constants/endpoint.constant";

import { ALL_RECORDS_PARAMS, pickRecordById } from "./detail.util";

import type {
  RoleAllResponse,
  RoleCreatePayload,
  RoleListParams,
  RoleListResponse,
  RoleMutationResponse,
  RoleRawResponse,
  RoleUpdatePayload,
} from "@/modules/master-data/master-role/MasterRole.type";
import { normalizeRoleResponse } from "@/modules/master-data/master-role/MasterRole.util";

export const masterRoleService = apiRtkClient.injectEndpoints({
  endpoints: (builder) => ({
    getRoles: builder.query<RoleListResponse, RoleListParams>({
      query: (params) => ({
        url: ENDPOINT.MASTER_ROLE.LIST,
        method: "GET",
        params: { PageNumber: params.pageNumber, PageSize: params.pageSize, SearchTerm: params.searchTerm },
      }),
      providesTags: ["Role"],
    }),
    getAllRoles: builder.query<RoleAllResponse, void>({
      query: () => ({ url: ENDPOINT.MASTER_ROLE.ALL, method: "GET" }),
      providesTags: ["Role"],
    }),
    getRoleById: builder.query<RoleMutationResponse, string>({
      query: () => ({ url: ENDPOINT.MASTER_ROLE.LIST, method: "GET", params: ALL_RECORDS_PARAMS }),
      transformResponse: (response: RoleRawResponse, _meta, id): RoleMutationResponse => pickRecordById(response, id),
      providesTags: (_result, _error, id) => [{ type: "Role", id }],
    }),
    createRole: builder.mutation<RoleMutationResponse, RoleCreatePayload>({
      query: (body) => ({ url: ENDPOINT.MASTER_ROLE.CREATE, method: "POST", data: body, unique: { url: ENDPOINT.MASTER_ROLE.LIST, fields: ["role"] } }),
      transformResponse: (response: RoleRawResponse): RoleMutationResponse => normalizeRoleResponse(response),
      invalidatesTags: ["Role"],
    }),
    updateRole: builder.mutation<RoleMutationResponse, RoleUpdatePayload>({
      query: ({ id, ...body }) => ({ url: `${ENDPOINT.MASTER_ROLE.DETAIL}/${id}`, method: "PUT", data: body, unique: { url: ENDPOINT.MASTER_ROLE.LIST, fields: ["role"], id } }),
      transformResponse: (response: RoleRawResponse): RoleMutationResponse => normalizeRoleResponse(response),
      invalidatesTags: ["Role"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetRolesQuery,
  useGetAllRolesQuery,
  useGetRoleByIdQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
} = masterRoleService;
