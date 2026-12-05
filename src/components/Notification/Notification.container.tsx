import type { ReactElement } from "react";

import { AlertComponent } from "@/components/Alert";

import { useNotification } from "./Notification.hook";

/**
 * Show the latest notification above every page.
 * @returns {ReactElement | null} - Notification, or null before the first one
 */
export const NotificationContainer = (): ReactElement | null => {
  const notification = useNotification();

  if (!notification) {
    return null;
  }

  return <AlertComponent key={notification.id} type={notification.type} message={notification.message} toast closable />;
};
