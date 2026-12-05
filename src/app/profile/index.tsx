import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";

import Layout from "@/app/layout";
import { PageLayout } from "@/app/shared/PageLayout";
import { useGetAllRolesQuery } from "@/services/master-role.service";
import { useGetUsersQuery } from "@/services/master-user.service";

import { ProfileComponent } from "./Profile.component";
import { useInstallPrompt } from "./Profile.hook";
import { useMobileProfileHeaderState } from "../shared/GlobalHeader.hook";
import { findUserRole, getAccessTokenRoles, getUsername, isSuperadminRole, normalizeUserRoles } from "../../components/Sidebar/Sidebar.helpers";
import { useTheme } from "../../store/theme.hook";

/**
 * Render profile page.
 * @returns {ReactElement} Profile page
 */
export default function ProfilePage(): ReactElement {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { isLogoutConfirmOpen, onOpenLogoutConfirm, onCloseLogoutConfirm, onConfirmLogout } = useMobileProfileHeaderState();
  const username = getUsername();
  const { data: usersResponse } = useGetUsersQuery({
    PageNumber: 1,
    PageSize: 10,
    SearchTerm: username,
  }, { skip: !username });
  const { data: rolesResponse } = useGetAllRolesQuery();
  const role = findUserRole(usersResponse?.data ?? [], username);
  const userRoles = normalizeUserRoles(role);
  const canManagePermissions = isSuperadminRole([...getAccessTokenRoles(), ...userRoles], rolesResponse?.data ?? []);
  const { canInstall, onInstall } = useInstallPrompt();

  /**
   * Open the permission page.
   * @returns {void} - No return value
   */
  const handleOpenPermission = (): void => { void navigate("/permission"); };

  return (
    <Layout pageTitle="Profile">
      <PageLayout
        title="Profile"
        subtitle="Manage your personal account settings and preferences."
        mobileHeaderClassName="px-0"
        mobileTitleClassName="text-4xl"
        showBackButton={false}
      >
        <div className="mb-8 lg:mb-10">
          <ProfileComponent
            username={username || null}
            theme={theme}
            isLogoutConfirmOpen={isLogoutConfirmOpen}
            canInstall={canInstall}
            canManagePermissions={canManagePermissions}
            onInstall={onInstall}
            onOpenPermission={handleOpenPermission}
            onToggleTheme={toggleTheme}
            onOpenLogoutConfirm={onOpenLogoutConfirm}
            onCloseLogoutConfirm={onCloseLogoutConfirm}
            onConfirmLogout={onConfirmLogout}
          />
        </div>
      </PageLayout>
    </Layout>
  );
}
