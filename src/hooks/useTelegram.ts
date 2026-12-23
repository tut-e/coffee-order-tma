import { useEffect } from "react";
import WebApp from "@twa-dev/sdk";

export function useTelegram() {
  useEffect(() => {
    try {
      WebApp.ready();
      WebApp.expand();
    } catch (e) {
      console.warn("Запущено вне Telegram");
    }
  }, []);

  const user = WebApp?.initDataUnsafe?.user || {
    id: 5187352644,
    first_name: "Гость KOVA",
    username: "kova_guest",
  };

  const haptic = {
    light: () => {
      try {
        WebApp.HapticFeedback.impactOccurred("light");
      } catch (e) {}
    },
    medium: () => {
      try {
        WebApp.HapticFeedback.impactOccurred("medium");
      } catch (e) {}
    },
    success: () => {
      try {
        WebApp.HapticFeedback.notificationOccurred("success");
      } catch (e) {}
    },
  };

  return {
    WebApp,
    user,
    colorScheme: WebApp?.colorScheme || "light",
    themeParams: WebApp?.themeParams || {},
    haptic,
  };
}
