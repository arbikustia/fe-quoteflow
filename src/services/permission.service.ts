import { apiRtkClient } from "@/libs/ApiRtkServices/apiRtkClient";

import ENDPOINT from "@/constants/endpoint.constant";

import type { PermissionPayload, PermissionRequest, UserPermissionResponse } from "@/modules/permission/Permission.type";

/**
 * Build permission detail request.
 * @param {string} username - Selected username
 * @returns {PermissionRequest} Permission request
 */
export const getPermissionRequest = (username: string): PermissionRequest => ({
  url: `${ENDPOINT.PERMISSION}/${encodeURIComponent(username)}`,
  method: "GET",
});

export const permissionService = apiRtkClient.injectEndpoints({
  endpoints: (builder) => ({
    getUserPermission: builder.query<UserPermissionResponse, string>({
      query: getPermissionRequest,
      providesTags: ["Permission"],
    }),
    saveUserPermission: builder.mutation<UserPermissionResponse, PermissionPayload>({
      query: (data) => ({ url: ENDPOINT.PERMISSION, method: "POST", data }),
      invalidatesTags: ["Permission"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetUserPermissionQuery, useSaveUserPermissionMutation } = permissionService;
