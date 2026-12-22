import { useState } from "react";
import { Plus } from "lucide-react";
import type { MenuItem } from "../types";

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export function MenuCard({ item, onSelect }: MenuCardProps) {
  const [imgError, setImgError] = useState(false);

  const fallbackEmoji =
    item.category === "bakery" ? "🥐" : item.category === "cold" ? "🧊" : "☕️";

  return (
    <div
      onClick={() => onSelect(item)}
      className="bg-tgSecondaryBg rounded-2xl p-3 flex flex-col justify-between gap-2.5 active:scale-[0.98] transition-transform cursor-pointer"
    >
      <div>
        <div className="w-full aspect-square rounded-xl bg-tgBg/60 mb-2.5 overflow-hidden flex items-center justify-center text-3xl">
          {item.image_url && !imgError ? (
            <img
              src={item.image_url}
              alt={item.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{fallbackEmoji}</span>
          )}
        </div>
        <h3 className="font-semibold text-tgText text-sm leading-snug mb-1">
          {item.name}
        </h3>
        <p className="text-xs text-tgHint line-clamp-2 leading-relaxed">
          {item.description}
        </p>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="font-bold text-sm text-tgText">
          {item.has_modifiers
            ? `от ${item.base_price} ₽`
            : `${item.base_price} ₽`}
        </span>
        <button
          type="button"
          className="w-8 h-8 rounded-full bg-tgButton text-tgButtonText flex items-center justify-center shrink-0"
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
}
