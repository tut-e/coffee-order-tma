import { useEffect } from "react";
import WebApp from "@twa-dev/sdk";

export function useTelegram() {
  useEffect(() => {
    WebApp.ready();
    WebApp.expand();
  }, []);

  // Если открыто в обычном браузере, подставляем тестового пользователя для удобства разработки
  const user = WebApp.initDataUnsafe?.user || {
    id: 123456789,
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
    colorScheme: WebApp.colorScheme || "light",
    themeParams: WebApp.themeParams,
    haptic,
  };
}
