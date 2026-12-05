import type { AlertType } from "@/components/Alert";

import type { NotificationData } from "./Notification.type";

// ponytail: keeps only the latest notification; make this a list if several must be visible at once.
let currentNotification: NotificationData | null = null;

const listeners = new Set<() => void>();

/**
 * Show a notification on the current page. It stays visible when the page changes.
 * @param {AlertType} type - Alert type
 * @param {string} message - Message for the user
 * @returns {void}
 */
export const notify = (type: AlertType, message: string): void => {
  // A new id replays the notification even when the message is the same.
  currentNotification = { id: (currentNotification?.id ?? 0) + 1, type, message };
  listeners.forEach((listener) => listener());
};

/**
 * Read the latest notification.
 * @returns {NotificationData | null} - Latest notification
 */
export const getNotification = (): NotificationData | null => currentNotification;

/**
 * Listen for new notifications.
 * @param {() => void} listener - Called for every new notification
 * @returns {() => void} - Stops listening
 */
export const subscribeNotification = (listener: () => void): (() => void) => {
  listeners.add(listener);

  return (): void => {
    listeners.delete(listener);
  };
};
