import { useSyncExternalStore } from "react";

import type { NotificationData } from "./Notification.type";
import { getNotification, subscribeNotification } from "./Notification.util";

/**
 * Read the latest notification and follow new ones.
 * @returns {NotificationData | null} - Latest notification
 */
export const useNotification = (): NotificationData | null => useSyncExternalStore(subscribeNotification, getNotification);
