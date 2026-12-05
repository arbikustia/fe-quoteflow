import { useMemo } from "react";

import {
  findUserRole,
  getAccessTokenRoles,
  getUsername,
  isSuperadminRole,
  normalizeUserRoles,
} from "@/components/Sidebar/Sidebar.helpers";

import type { ApiPermissionMenu } from "@/modules/permission/Permission.type";
import { checkPermission, flattenPermissionMenus } from "@/modules/permission/Permission.util";
import { useGetAllRolesQuery } from "@/services/master-role.service";
import { useGetUsersQuery } from "@/services/master-user.service";
import { useGetUserPermissionQuery } from "@/services/permission.service";

export type PagePermission = {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  isSuperadmin: boolean;
  isLoading: boolean;
};

export type AllPermissions = {
  menus: ApiPermissionMenu[];
  isLoading: boolean;
};

/**
 * Check the page permissions of the current user.
 * @param {string} url - Page URL
 * @returns {PagePermission} - Allowed actions and loading state
 */
export const usePagePermission = (url: string): PagePermission => {
  const username = getUsername();
  const { data: usersResponse, isLoading: isUsersLoading } = useGetUsersQuery({ PageNumber: 1, PageSize: 10, SearchTerm: username }, { skip: !username });
  const { data: rolesResponse, isLoading: isRolesLoading } = useGetAllRolesQuery();
  const permissionQuery = useGetUserPermissionQuery(username, { skip: !username });

  const rows = useMemo(() => (permissionQuery.data?.status && permissionQuery.data.data ? flattenPermissionMenus(permissionQuery.data.data.menus) : []), [permissionQuery.data]);
  const role = findUserRole(usersResponse?.data ?? [], username);
  const userRoles = normalizeUserRoles(role);
  const isSuperadmin = isSuperadminRole([...getAccessTokenRoles(), ...userRoles], rolesResponse?.data ?? []);

  return {
    canView: isSuperadmin || checkPermission(rows, url, "view"),
    canCreate: isSuperadmin || checkPermission(rows, url, "create"),
    canEdit: isSuperadmin || checkPermission(rows, url, "edit"),
    isSuperadmin,
    isLoading: permissionQuery.isLoading || isUsersLoading || isRolesLoading,
  };
};

/**
 * Get all accessible permission menus of the current user.
 * @returns {AllPermissions} - Permission menus and loading state
 */
export const useAllPermissions = (): AllPermissions => {
  const username = getUsername();
  const permissionQuery = useGetUserPermissionQuery(username, { skip: !username });

  return { 
    menus: permissionQuery.data?.status && permissionQuery.data.data ? permissionQuery.data.data.menus : [],
    isLoading: permissionQuery.isLoading 
  };
};
