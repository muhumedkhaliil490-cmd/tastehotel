export type LanguageCode = 'en' | 'so' | 'am' | 'ar';

export type MenuCategory = 'All' | 'Burgers' | 'Pizza' | 'Sides & Drinks' | 'Desserts';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  customizableType: 'burger' | 'pizza' | null;
  price: number;
  image: string;
  ingredients: string;
}

export interface CartItem {
  id: string;
  name: string;
  basePrice: number;
  unitPrice: number;
  qty: number;
  customization: string;
}

export interface GiftDetails {
  recipientName: string;
  recipientPhone: string;
  senderName: string;
  address: string;
  message: string;
}

export interface OrderRecord {
  id: string;
  customer: string;
  items: string;
  total: number;
  stageIndex: number;
  isGift: boolean;
  giftDetails: GiftDetails | null;
}

export interface ReviewItem {
  id: string;
  author: string;
  mealName: string;
  rating: number;
  comment: string;
  photo: string | null;
  hidden: boolean;
}

export interface LoyaltyRedemption {
  id: string;
  date: string;
  reward: string;
  pointsUsed: number;
}

export interface LoyaltyState {
  enabled: boolean;
  qualifyingOrdersCount: number;
  points: number;
  eligibleFreeMealIds: string[];
  redemptions: LoyaltyRedemption[];
}

export interface SpecialOffer {
  active: boolean;
  badge: string;
  title: string;
  originalPrice: number;
  discountedPrice: number;
  endsAt: number;
}

export interface UserProfile {
  name: string;
  phone: string;
  loggedIn: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warn';
}

export type AdminTab =
  | 'orders'
  | 'loyalty'
  | 'specials'
  | 'gifts'
  | 'reviews'
  | 'recs'
  | 'supabase'
  | 'export';
