import { useEffect, useState } from "react";

import { notify } from "@/components/Notification";

import type { BeforeInstallPromptEvent, InstallPromptState } from "./Profile.type";

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;

window.addEventListener("beforeinstallprompt", (event: Event): void => {
  event.preventDefault();
  deferredInstallPrompt = event as BeforeInstallPromptEvent;
  window.dispatchEvent(new Event("quoteflow-install-available"));
});

window.addEventListener("appinstalled", (): void => {
  deferredInstallPrompt = null;
  window.dispatchEvent(new Event("quoteflow-app-installed"));
});

/**
 * Manage the prompt that installs the application.
 * @returns {InstallPromptState} - Install availability and handler
 */
export const useInstallPrompt = (): InstallPromptState => {
  const [canInstall, setCanInstall] = useState(Boolean(deferredInstallPrompt));

  useEffect((): (() => void) => {
    /**
     * Enable the install action.
     * @returns {void} - No return value
     */
    const handleInstallAvailable = (): void => setCanInstall(true);

    /**
     * Disable the install action.
     * @returns {void} - No return value
     */
    const handleAppInstalled = (): void => setCanInstall(false);

    window.addEventListener("quoteflow-install-available", handleInstallAvailable);
    window.addEventListener("quoteflow-app-installed", handleAppInstalled);

    return (): void => {
      window.removeEventListener("quoteflow-install-available", handleInstallAvailable);
      window.removeEventListener("quoteflow-app-installed", handleAppInstalled);
    };
  }, []);

  /**
   * Open the browser install prompt, or explain how to install manually.
   * @returns {Promise<void>} - Resolves after the user responds
   */
  const onInstall = async (): Promise<void> => {
    if (!deferredInstallPrompt) {
      notify("info", "Untuk menginstall aplikasi, gunakan menu 'Install' atau 'Add to Home Screen' di browser Anda.");

      return;
    }

    await deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;

    if (choice.outcome === "accepted") {
      setCanInstall(false);
    }
  };

  return { canInstall, onInstall };
};
