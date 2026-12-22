export interface MenuItem {
  id: string;
  name: string;
  description: string;
  base_price: number;
  category: "coffee" | "signature" | "cold" | "bakery";
  image_url?: string;
  has_modifiers: boolean;
}

export interface UserProfile {
  telegram_id: number;
  first_name: string;
  username?: string;
  bonus_points: number;
}
