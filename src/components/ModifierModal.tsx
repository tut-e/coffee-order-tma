import { useState } from "react";
import { X } from "lucide-react";
import type { MenuItem } from "../types";
import {
  DEFAULT_MODIFIERS,
  type Modifiers,
  calculateItemPrice,
} from "../store/cartStore";

interface ModifierModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onConfirm: (item: MenuItem, modifiers: Modifiers) => void;
}

const SIZES: Modifiers["size"][] = ["S (250 мл)", "M (350 мл)", "L (450 мл)"];
const MILKS: Modifiers["milk"][] = ["Обычное", "Овсяное", "Кокосовое"];
const SYRUPS: Modifiers["syrup"][] = [
  "Без сиропа",
  "Солёная карамель",
  "Ваниль",
];

export function ModifierModal({
  item,
  onClose,
  onConfirm,
}: ModifierModalProps) {
  const [modifiers, setModifiers] = useState<Modifiers>(DEFAULT_MODIFIERS);
  const [imgError, setImgError] = useState(false);

  if (!item) return null;

  const finalPrice = calculateItemPrice(item.base_price, modifiers);

  const handleAdd = () => {
    onConfirm(item, modifiers);
    setModifiers(DEFAULT_MODIFIERS);
    setImgError(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-tgBg rounded-t-3xl p-5 pb-8 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            {item.image_url && !imgError && (
              <img
                src={item.image_url}
                alt={item.name}
                onError={() => setImgError(true)}
                className="w-14 h-14 rounded-2xl object-cover bg-tgSecondaryBg shrink-0"
              />
            )}
            <div>
              <h2 className="text-lg font-bold text-tgText">{item.name}</h2>
              <p className="text-xs text-tgHint mt-0.5">{item.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-tgSecondaryBg text-tgHint shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Объём */}
          <div>
            <p className="text-xs font-semibold text-tgHint uppercase mb-2">
              Объём
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SIZES.map((size) => (
                <button
                  key={size}
                  onClick={() => setModifiers({ ...modifiers, size })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors ${
                    modifiers.size === size
                      ? "bg-tgButton text-tgButtonText"
                      : "bg-tgSecondaryBg text-tgText"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Молоко */}
          <div>
            <p className="text-xs font-semibold text-tgHint uppercase mb-2">
              Молоко (+60 ₽ за альтернативное)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {MILKS.map((milk) => (
                <button
                  key={milk}
                  onClick={() => setModifiers({ ...modifiers, milk })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors ${
                    modifiers.milk === milk
                      ? "bg-tgButton text-tgButtonText"
                      : "bg-tgSecondaryBg text-tgText"
                  }`}
                >
                  {milk}
                </button>
              ))}
            </div>
          </div>

          {/* Сироп */}
          <div>
            <p className="text-xs font-semibold text-tgHint uppercase mb-2">
              Сироп (+40 ₽)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SYRUPS.map((syrup) => (
                <button
                  key={syrup}
                  onClick={() => setModifiers({ ...modifiers, syrup })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors ${
                    modifiers.syrup === syrup
                      ? "bg-tgButton text-tgButtonText"
                      : "bg-tgSecondaryBg text-tgText"
                  }`}
                >
                  {syrup}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleAdd}
          className="w-full mt-6 py-3.5 rounded-2xl bg-tgButton text-tgButtonText font-semibold text-sm active:scale-[0.99] transition-transform"
        >
          Добавить в заказ • {finalPrice} ₽
        </button>
      </div>
    </div>
  );
}
