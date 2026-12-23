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
    addItem,
    removeItem,
    clearCart,
    getTotalPrice,
  } = useCartStore();

  if (!isOpen) return null;

  const subtotal = getTotalPrice();
  // Можно списать до 50% от суммы заказа, но не больше доступного баланса
  const maxDiscount = Math.min(bonusPoints, Math.floor(subtotal * 0.5));
  const appliedDiscount = useBonus ? maxDiscount : 0;
  const finalPrice = subtotal - appliedDiscount;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-tgBg rounded-t-3xl p-5 pb-24 max-h-[85vh] overflow-y-auto">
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

        {/* Выбор времени готовности */}
        <div className="mb-5">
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
                className={`py-2.5 px-3 rounded-xl text-xs font-medium transition-colors ${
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

        {/* Список позиций */}
        <div className="space-y-3 mb-5">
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
                  onClick={() => {
                    onHaptic();
                    removeItem(item.cartKey);
                  }}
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
                    addItem(item.id, item.name, item.unitPrice);
                  }}
                  className="text-tgText"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Блок списания бонусов */}
        {bonusPoints > 0 && subtotal > 0 && (
          <div className="p-3.5 rounded-2xl bg-tgSecondaryBg mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-tgButton/15 text-tgButton flex items-center justify-center shrink-0">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-tgText">
                  Списать {maxDiscount} баллов
                </p>
                <p className="text-xs text-tgHint">
                  Доступно {bonusPoints} Б (до 50% заказа)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onHaptic();
                toggleUseBonus();
              }}
              className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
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

        {/* Итоговый расчёт */}
        <div className="border-t border-tgSecondaryBg pt-3 space-y-1.5 text-sm">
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
          <div className="flex justify-between text-base font-bold text-tgText pt-1">
            <span>К оплате</span>
            <span>{finalPrice} ₽</span>
          </div>
        </div>

        <button
          type="button"
          disabled={isSubmitting || items.length === 0}
          onClick={onCheckout}
          className="w-full mt-5 py-3.5 rounded-2xl bg-tgButton text-tgButtonText font-semibold text-sm active:scale-[0.99] transition-transform disabled:opacity-50"
        >
          {isSubmitting ? "Оформляем..." : `Оформить заказ • ${finalPrice} ₽`}
        </button>
      </div>
    </div>
  );
}
