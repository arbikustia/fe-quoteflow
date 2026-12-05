import type { Theme } from "../../store/theme.type";

export type ProfileProps = {
  username: string | null;
  theme: Theme;
  isLogoutConfirmOpen: boolean;
  canInstall?: boolean;
  canManagePermissions?: boolean;
  onInstall?: () => void;
  onOpenPermission?: () => void;
  onToggleTheme: () => void;
  onOpenLogoutConfirm: () => void;
  onCloseLogoutConfirm: () => void;
  onConfirmLogout: () => void;
};

export type InstallPromptState = {
  canInstall: boolean;
  onInstall: () => Promise<void>;
};

export type InstallChoice = {
  outcome: "accepted" | "dismissed";
  platform: string;
};

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<InstallChoice>;
};
