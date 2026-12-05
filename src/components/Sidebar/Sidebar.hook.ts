import { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useCreateActivityLogMutation } from "@/services/activity-log.service";

import { NAVIGATION_CONFIG } from "./Sidebar.config";
import { getInitialOpenMenus, getUsername } from "./Sidebar.helpers";
import type { LogoutState, SidebarState } from "./Sidebar.type";

/**
 * Manage sidebar navigation and profile state.
 * @returns {SidebarState} Sidebar state and handlers
 */
export const useSidebarState = (): SidebarState => {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<string[]>(() => getInitialOpenMenus(NAVIGATION_CONFIG, location.pathname));
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);

  /**
   * Open or close a submenu.
   * @param {string} menuName - Menu name
   * @returns {void} - No return value
   */
  const onToggleMenu = useCallback((menuName: string): void => {
    setOpenMenus((previousMenus) => previousMenus.includes(menuName)
      ? previousMenus.filter((name) => name !== menuName)
      : [...previousMenus, menuName]);
  }, []);

  /**
   * Collapse or expand the sidebar and close the profile menu.
   * @returns {void} - No return value
   */
  const onToggleCollapsed = useCallback((): void => {
    setIsCollapsed((collapsed) => !collapsed);
    setIsProfileOpen(false);
  }, []);

  /**
   * Open or close the profile menu.
   * @returns {void} - No return value
   */
  const onToggleProfile = useCallback((): void => setIsProfileOpen((isOpen) => !isOpen), []);

  /**
   * Close the profile menu.
   * @returns {void} - No return value
   */
  const onCloseProfile = useCallback((): void => setIsProfileOpen(false), []);

  return { currentPath: location.pathname, openMenus, onToggleMenu, isCollapsed, onToggleCollapsed, isProfileOpen, onToggleProfile, onCloseProfile, setOpenMenus };
};

/**
 * Manage logout confirmation and navigation.
 * @returns {LogoutState} Logout modal state and handlers
 */
export const useLogoutState = (): LogoutState => {
  const navigate = useNavigate();
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [createActivityLog] = useCreateActivityLogMutation();

  /**
   * Ask to confirm the logout.
   * @returns {void} - No return value
   */
  const handleLogout = useCallback((): void => setIsLogoutConfirmOpen(true), []);

  /**
   * Close the logout confirmation.
   * @returns {void} - No return value
   */
  const closeLogoutConfirm = useCallback((): void => setIsLogoutConfirmOpen(false), []);

  /**
   * Log the logout, clear the session and open the login page.
   * @returns {void} - No return value
   */
  const confirmLogout = useCallback((): void => {
    const username = getUsername();

    if (username) {
      void createActivityLog({
        user_name: username,
        action: "view",
        page: "Logout",
        description: "User logged out.",
      }).unwrap().catch(() => {});
    }

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    document.cookie = "quoteflow_username=; path=/; max-age=0";
    navigate("/login", { replace: true });
  }, [createActivityLog, navigate]);

  return { isLogoutConfirmOpen, handleLogout, closeLogoutConfirm, confirmLogout };
};
