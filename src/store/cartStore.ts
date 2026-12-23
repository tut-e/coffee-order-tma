import { create } from "zustand";

export interface Modifiers {
  size: "S (250 мл)" | "M (350 мл)" | "L (450 мл)";
  milk: "Обычное" | "Овсяное" | "Кокосовое";
  syrup: "Без сиропа" | "Солёная карамель" | "Ваниль";
}

export interface CartItem {
  cartKey: string;
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  modifiers?: Modifiers;
}

interface CartState {
  items: CartItem[];
  pickupTime: string;
  useBonus: boolean;
  addItem: (
    id: string,
    name: string,
    basePrice: number,
    modifiers?: Modifiers,
  ) => void;
  removeItem: (cartKey: string) => void;
  setPickupTime: (time: string) => void;
  toggleUseBonus: () => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalCount: () => number;
  incrementItem: (cartKey: string) => void;
}

export const DEFAULT_MODIFIERS: Modifiers = {
  size: "M (350 мл)",
  milk: "Обычное",
  syrup: "Без сиропа",
};

export const calculateItemPrice = (
  basePrice: number,
  mod?: Modifiers,
): number => {
  if (!mod) return basePrice;

  let price = basePrice;
  if (mod.size === "M (350 мл)") price += 40;
  if (mod.size === "L (450 мл)") price += 80;
  if (mod.milk !== "Обычное") price += 60;
  if (mod.syrup !== "Без сиропа") price += 40;

  return price;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  pickupTime: "Через 15 мин",
  useBonus: false,

  addItem: (id, name, basePrice, modifiers) => {
    const cartKey = modifiers
      ? `${id}-${modifiers.size}-${modifiers.milk}-${modifiers.syrup}`
      : id;
    const unitPrice = calculateItemPrice(basePrice, modifiers);

    set((state) => {
      const existing = state.items.find((item) => item.cartKey === cartKey);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        };
      }
      return {
        items: [
          ...state.items,
          { cartKey, id, name, unitPrice, quantity: 1, modifiers },
        ],
      };
    });
  },

  incrementItem: (cartKey) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    })),

  removeItem: (cartKey) =>
    set((state) => ({
      items: state.items
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    })),

  setPickupTime: (pickupTime) => set({ pickupTime }),

  toggleUseBonus: () => set((state) => ({ useBonus: !state.useBonus })),

  clearCart: () => set({ items: [], useBonus: false }),

  getTotalPrice: () =>
    get().items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),

  getTotalCount: () =>
    get().items.reduce((sum, item) => sum + item.quantity, 0),
}));
