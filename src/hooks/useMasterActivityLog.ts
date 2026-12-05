import { useCallback, useRef } from "react";

import { useCreateActivityLogMutation } from "@/services/activity-log.service";

import type { ActivityAction, MasterActivityLog } from "@/types/activity-log.type";

/**
 * Read the user name from the cookie.
 * @returns {string} - User name
 */
const getUserName = (): string => {
  const cookie = document.cookie.split("; ").find((value) => value.startsWith("quoteflow_username="));

  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : "string";
};

/**
 * Create the activity log functions of a page.
 * @param {string} page - Page name
 * @returns {MasterActivityLog} - Log functions
 */
export const useMasterActivityLog = (page: string): MasterActivityLog => {
  const [createActivityLog] = useCreateActivityLogMutation();
  const hasLoggedViewRef = useRef(false);

  /**
   * Send one activity log without blocking the page.
   * @param {ActivityAction} action - Action performed
   * @param {string} description - Action description
   * @returns {Promise<void>} - Resolves when the log request settles
   */
  const logAction = useCallback(async (action: ActivityAction, description: string): Promise<void> => {
    try {
      await createActivityLog({
        user_name: getUserName(),
        action,
        page,
        description,
      }).unwrap();
    } catch {
      // Activity log non-blocking
    }
  }, [createActivityLog, page]);

  /**
   * Log a created record.
   * @param {string} name - Record name
   * @returns {Promise<void>} - Resolves when the log request settles
   */
  const logCreate = useCallback((name: string): Promise<void> => logAction("create", `melakukan create data ${page} name: ${name}`), [logAction, page]);

  /**
   * Log an edited record.
   * @param {string} name - Record name
   * @returns {Promise<void>} - Resolves when the log request settles
   */
  const logEdit = useCallback((name: string): Promise<void> => logAction("edit", `melakukan edit data ${page} name: ${name}`), [logAction, page]);

  /**
   * Log a deleted record.
   * @param {string} name - Record name
   * @returns {Promise<void>} - Resolves when the log request settles
   */
  const logDelete = useCallback((name: string): Promise<void> => logAction("delete", `melakukan delete data ${page} name: ${name}`), [logAction, page]);

  /**
   * Log the page view once.
   * @returns {Promise<void>} - Resolves when the log request settles
   */
  const logView = useCallback(async (): Promise<void> => {
    if (hasLoggedViewRef.current) {
      return;
    }
    hasLoggedViewRef.current = true;
    await logAction("view", `melihat page ${page}`);
  }, [logAction, page]);

  return {
    logCreate,
    logEdit,
    logDelete,
    logView,
  };
};
