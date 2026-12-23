import { useEffect, useState, useCallback } from "react";
import { ShoppingBag, CheckCircle2 } from "lucide-react";
import { supabase } from "./lib/supabase";
import { useTelegram } from "./hooks/useTelegram";
import { useCartStore, type Modifiers } from "./store/cartStore";
import type { MenuItem, UserProfile } from "./types";
import { Header } from "./components/Header";
import { MenuCard } from "./components/MenuCard";
import { ModifierModal } from "./components/ModifierModal";
import { CartDrawer } from "./components/CartDrawer";
import { LoyaltyCard } from "./components/LoyaltyCard";

const CATEGORIES = [
  { id: "all", label: "Всё меню" },
  { id: "coffee", label: "Классика" },
  { id: "signature", label: "Авторское" },
  { id: "cold", label: "Холодное" },
  { id: "bakery", label: "Выпечка" },
] as const;

export function App() {
  const { WebApp, user, haptic } = useTelegram();
  const {
    items,
    pickupTime,
    useBonus,
    addItem,
    clearCart,
    getTotalPrice,
    getTotalCount,
  } = useCartStore();

  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<"menu" | "loyalty">("menu");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalPrice = getTotalPrice();
  const totalCount = getTotalCount();
  const availablePoints = profile?.bonus_points ?? 150;
  const discount = useBonus
    ? Math.min(availablePoints, Math.floor(totalPrice * 0.5))
    : 0;
  const finalPrice = totalPrice - discount;

  // 1. Загрузка профиля и меню из Supabase (без ошибок 406 и 409 при двойном рендере)
  useEffect(() => {
    async function initData() {
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("*")
        .eq("telegram_id", user.id)
        .maybeSingle();

      if (existingProfile) {
        setProfile(existingProfile);
      } else {
        const { data: newProfile } = await supabase
          .from("profiles")
          .upsert(
            {
              telegram_id: user.id,
              first_name: user.first_name,
              username: user.username || null,
              bonus_points: 150,
            },
            { onConflict: "telegram_id", ignoreDuplicates: true },
          )
          .select()
          .maybeSingle();

        if (newProfile) {
          setProfile(newProfile);
        } else {
          const { data: retryProfile } = await supabase
            .from("profiles")
            .select("*")
            .eq("telegram_id", user.id)
            .maybeSingle();
          if (retryProfile) setProfile(retryProfile);
        }
      }

      const { data: menuData } = await supabase
        .from("menu_items")
        .select("*")
        .order("category");

      if (menuData) setMenu(menuData);
    }

    initData();
  }, [user.id, user.first_name, user.username]);

  // 2. Оформление заказа
  const handleCheckout = useCallback(async () => {
    if (items.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    try {
      try {
        WebApp.MainButton.showProgress();
      } catch (e) {}

      const { error } = await supabase.from("orders").insert({
        telegram_id: user.id,
        items,
        total_price: finalPrice,
        bonus_used: discount,
        pickup_time: pickupTime,
        status: "preparing",
      });

      if (error) throw error;

      // Вычитаем списанные баллы и начисляем 5% кэшбэка с оплаченной суммы
      const earnedPoints = Math.floor(finalPrice * 0.05);
      if (profile) {
        const updatedPoints = profile.bonus_points - discount + earnedPoints;
        await supabase
          .from("profiles")
          .update({ bonus_points: updatedPoints })
          .eq("telegram_id", user.id);
        setProfile({ ...profile, bonus_points: updatedPoints });
      }

      haptic.success();
      clearCart();
      setIsCartOpen(false);
      setOrderSuccess(true);
      setTimeout(() => setOrderSuccess(false), 4000);
    } catch (err) {
      console.error("Ошибка при оформлении заказа:", err);
    } finally {
      try {
        WebApp.MainButton.hideProgress();
      } catch (e) {}
      setIsSubmitting(false);
    }
  }, [
    items,
    isSubmitting,
    WebApp,
    user.id,
    finalPrice,
    discount,
    pickupTime,
    profile,
    haptic,
    clearCart,
  ]);

  // 3. Управление системной нижней кнопкой Telegram (MainButton)
  useEffect(() => {
    try {
      if (finalPrice > 0 && activeTab === "menu") {
        WebApp.MainButton.setText(`Оформить заказ • ${finalPrice} ₽`);
        WebApp.MainButton.show();
        WebApp.MainButton.onClick(handleCheckout);
      } else {
        WebApp.MainButton.hide();
      }

      return () => {
        WebApp.MainButton.offClick(handleCheckout);
      };
    } catch (e) {
      // В обычном браузере MainButton недоступен
    }
  }, [finalPrice, activeTab, WebApp, handleCheckout]);

  const handleSelectMenuItem = (item: MenuItem) => {
    haptic.light();
    if (item.has_modifiers) {
      setSelectedItem(item);
    } else {
      addItem(item.id, item.name, item.base_price);
    }
  };

  const handleConfirmModifiers = (item: MenuItem, modifiers: Modifiers) => {
    haptic.medium();
    addItem(item.id, item.name, item.base_price, modifiers);
  };

  const filteredMenu =
    selectedCategory === "all"
      ? menu
      : menu.filter((item) => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-tgBg text-tgText pb-24">
      <Header
        firstName={user.first_name}
        bonusPoints={availablePoints}
        activeTab={activeTab}
        onToggleTab={(tab) => {
          haptic.light();
          setActiveTab(tab);
        }}
      />

      {orderSuccess && (
        <div className="mx-4 sm:mx-8 md:mx-12 max-w-6xl lg:mx-auto mt-3 p-3.5 rounded-2xl bg-tgButton text-tgButtonText flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 size={20} className="shrink-0" />
          <span>Заказ принят! Чек отправлен в чат с ботом KOVA.</span>
        </div>
      )}

      {activeTab === "loyalty" ? (
        <LoyaltyCard
          telegramId={user.id}
          firstName={user.first_name}
          bonusPoints={availablePoints}
          onBackToMenu={() => setActiveTab("menu")}
        />
      ) : (
        <main className="px-4 py-4 sm:px-8 md:px-12 max-w-6xl mx-auto">
          <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  haptic.light();
                  setSelectedCategory(cat.id);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? "bg-tgButton text-tgButtonText"
                    : "bg-tgSecondaryBg text-tgText"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 mt-3">
            {filteredMenu.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                onSelect={handleSelectMenuItem}
              />
            ))}
          </div>
        </main>
      )}

      {totalCount > 0 && activeTab === "menu" && (
        <div className="fixed bottom-4 left-4 right-4 max-w-lg mx-auto z-30">
          <button
            onClick={() => {
              haptic.light();
              setIsCartOpen(true);
            }}
            className="w-full py-3.5 px-4 rounded-2xl bg-tgSecondaryBg border border-tgButton/30 shadow-lg flex items-center justify-between text-sm font-semibold"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} className="text-tgButton" />
              <span>Корзина ({totalCount})</span>
            </div>
            <span className="text-tgButton">
              {pickupTime} • {finalPrice} ₽
            </span>
          </button>
        </div>
      )}

      <ModifierModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onConfirm={handleConfirmModifiers}
      />

      <CartDrawer
        isOpen={isCartOpen}
        bonusPoints={availablePoints}
        isSubmitting={isSubmitting}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckout}
        onHaptic={haptic.light}
      />
    </div>
  );
}

export default App;
