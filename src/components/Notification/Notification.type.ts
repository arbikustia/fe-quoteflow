import type { AlertType } from "@/components/Alert";

export type NotificationData = {
  id: number;
  type: AlertType;
  message: string;
};
