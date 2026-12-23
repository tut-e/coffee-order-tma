import { X, Minus, Plus, Clock, Trash2, Sparkles } from "lucide-react";
import { useCartStore } from "../store/cartStore";

interface CartDrawerProps {
  isOpen: boolean;
  bonusPoints: number;
  isSubmitting: boolean;
  onClose: () => void;
  onCheckout: () => void;
  onHaptic: () => void;
}

const TIME_SLOTS = [
  "Через 10 мин",
  "Через 15 мин",
  "Через 20 мин",
  "Через 30 мин",
];

export function CartDrawer({
  isOpen,
  bonusPoints,
  isSubmitting,
  onClose,
  onCheckout,
  onHaptic,
}: CartDrawerProps) {
  const {
    items,
    pickupTime,
    useBonus,
    setPickupTime,
    toggleUseBonus,
    incrementItem,
    removeItem,
    clearCart,
    getTotalPrice,
  } = useCartStore();

  if (!isOpen) return null;

  const subtotal = getTotalPrice();
  const maxDiscount = Math.min(bonusPoints, Math.floor(subtotal * 0.5));
  const appliedDiscount = useBonus ? maxDiscount : 0;
  const finalPrice = subtotal - appliedDiscount;

  const handleDecrease = (cartKey: string) => {
    onHaptic();
    removeItem(cartKey);
    // Если это был последний товар в корзине — плавно закрываем шторку
    if (items.length === 1 && items[0].quantity === 1) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-tgBg rounded-t-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* 1. Закреплённая шапка и выбор времени */}
        <div className="p-5 pb-3 border-b border-tgSecondaryBg shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-tgText">Ваш заказ</h2>
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  onClick={() => {
                    onHaptic();
                    clearCart();
                    onClose();
                  }}
                  className="p-1.5 rounded-full bg-tgSecondaryBg text-tgHint"
                  title="Очистить корзину"
                >
                  <Trash2 size={18} />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-full bg-tgSecondaryBg text-tgHint"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-tgHint uppercase mb-2">
            <Clock size={14} />
            <span>Когда приготовить?</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => {
                  onHaptic();
                  setPickupTime(slot);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-medium transition-colors ${
                  pickupTime === slot
                    ? "bg-tgButton text-tgButtonText"
                    : "bg-tgSecondaryBg text-tgText"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Прокручиваемый список позиций */}
        <div className="p-5 py-3 space-y-2.5 overflow-y-auto flex-1 no-scrollbar">
          {items.map((item) => (
            <div
              key={item.cartKey}
              className="p-3.5 rounded-2xl bg-tgSecondaryBg flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sm text-tgText truncate">
                  {item.name}
                </p>
                {item.modifiers && (
                  <p className="text-xs text-tgHint mt-0.5">
                    {item.modifiers.size} • {item.modifiers.milk}
                    {item.modifiers.syrup !== "Без сиропа"
                      ? ` • ${item.modifiers.syrup}`
                      : ""}
                  </p>
                )}
                <p className="text-xs font-bold text-tgText mt-1">
                  {item.unitPrice * item.quantity} ₽
                </p>
              </div>

              <div className="flex items-center gap-2.5 bg-tgBg px-2.5 py-1.5 rounded-xl shrink-0">
                <button
                  onClick={() => handleDecrease(item.cartKey)}
                  className="text-tgText"
                >
                  <Minus size={16} />
                </button>
                <span className="text-sm font-semibold text-tgText w-4 text-center">
                  {item.quantity}
                </span>
                <button
                  onClick={() => {
                    onHaptic();
                    incrementItem(item.cartKey);
                  }}
                  className="text-tgText"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 3. Закреплённый подвал с баллами, итогом и кнопкой */}
        <div className="p-5 pt-3 border-t border-tgSecondaryBg bg-tgBg shrink-0">
          {bonusPoints > 0 && subtotal > 0 && (
            <div className="p-3 rounded-2xl bg-tgSecondaryBg mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-tgButton/15 text-tgButton flex items-center justify-center shrink-0">
                  <Sparkles size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-tgText">
                    Списать {maxDiscount} баллов
                  </p>
                  <p className="text-[11px] text-tgHint">
                    Доступно {bonusPoints} Б (до 50%)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onHaptic();
                  toggleUseBonus();
                }}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                  useBonus ? "bg-tgButton" : "bg-tgHint/30"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    useBonus ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          )}

          <div className="space-y-1 text-xs mb-3">
            <div className="flex justify-between text-tgHint">
              <span>Сумма заказа</span>
              <span>{subtotal} ₽</span>
            </div>
            {appliedDiscount > 0 && (
              <div className="flex justify-between text-tgButton font-medium">
                <span>Списано баллов</span>
                <span>−{appliedDiscount} ₽</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-tgText pt-1">
              <span>К оплате</span>
              <span>{finalPrice} ₽</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting || items.length === 0}
            onClick={onCheckout}
            className="w-full py-3.5 rounded-2xl bg-tgButton text-tgButtonText font-semibold text-sm active:scale-[0.99] transition-transform disabled:opacity-50"
          >
            {isSubmitting ? "Оформляем..." : `Оформить заказ • ${finalPrice} ₽`}
          </button>
        </div>
      </div>
    </div>
  );
}
