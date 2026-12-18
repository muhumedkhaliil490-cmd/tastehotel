import {
  LanguageCode,
  LoyaltyState,
  MenuItem,
  OrderRecord,
  ReviewItem,
  SpecialOffer,
} from '../types';

export const WHATSAPP_NUMBER = '251915049444';
export const WHATSAPP_WELCOME_MSG =
  'Hello! Welcome to Taste Haven 🍔 Where Every Bite Feels Special. How can I help you today?';

export function buildWhatsAppUrl(customMessage?: string): string {
  const msg = encodeURIComponent(customMessage || WHATSAPP_WELCOME_MSG);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
}

export const OFFICIAL_LOGO_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 180">' +
      '<rect width="600" height="180" rx="20" fill="#FFFFFF"/>' +
      '<path d="M190 42 Q310 5 435 48 Q315 24 190 42 Z" fill="#123DA6"/>' +
      '<path d="M225 52 Q335 20 445 64 Q330 40 225 52 Z" fill="#F97316"/>' +
      '<text x="38" y="118" font-family="Inter, Arial, sans-serif" font-style="italic" font-weight="900" font-size="68" fill="#123DA6">Taste</text>' +
      '<text x="242" y="118" font-family="Inter, Arial, sans-serif" font-style="italic" font-weight="900" font-size="68" fill="#F97316">Haven</text>' +
      '<text x="115" y="150" font-family="Inter, Arial, sans-serif" font-style="italic" font-weight="800" font-size="22" fill="#123DA6">Where Every Bite Feels Special.</text>' +
      '<path d="M95 142 Q235 176 495 135 Q255 162 95 142 Z" fill="#F97316"/>' +
      '<path d="M195 166 Q360 182 545 132 Q365 168 195 166 Z" fill="#123DA6"/>' +
      '</svg>'
  );

export const ORDER_STAGES = [
  'Order Received',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
] as const;

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    dir: 'ltr' | 'rtl';
    login: string;
    heroBadge: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    orderNow: string;
    viewMenu: string;
    menuTitle: string;
    managerTitle: string;
    contactManager: string;
  }
> = {
  en: {
    dir: 'ltr',
    login: 'Login',
    heroBadge: 'Taste Haven',
    heroTitle1: 'Delicious Food',
    heroTitle2: 'Delivered Fast',
    heroDesc:
      'Order your favorite meals from Taste Haven. Fresh ingredients, amazing flavors, delivered right to your door.',
    orderNow: 'Order Now',
    viewMenu: 'View Menu',
    menuTitle: 'Taste Haven Menu',
    managerTitle: 'Manager’s Office',
    contactManager: 'CONTACT THE MANAGER',
  },
  so: {
    dir: 'ltr',
    login: 'Soo Gal (Login)',
    heroBadge: 'Taste Haven —',
    heroTitle1: 'Cunto Macaan',
    heroTitle2: 'Oo Degdeg Ku Soo Gaadha',
    heroDesc:
      'Dalbo cuntooyinkaaga ugu fiican ee Taste Haven. Waxyaabo cusub, dhadhan cajiib ah, oo albaabkaaga lagugu keeno.',
    orderNow: 'Dalbo Hadda',
    viewMenu: 'Eeg Liiska (Menu)',
    menuTitle: 'Liiska Cuntooyinka Taste Haven',
    managerTitle: 'Xafiiska Maareeyaha',
    contactManager: 'LA XIRIIR MAAREEYAHA',
  },
  am: {
    dir: 'ltr',
    login: 'መግቢያ (Login)',
    heroBadge: 'ቴስት ሄቨን ለ',
    heroTitle1: 'ጣፋጭ ምግቦች',
    heroTitle2: 'በፍጥነት ይደርሳሉ',
    heroDesc:
      'የሚወዱትን ምግብ ከቴስት ሄቨን ይዘዙ። ትኩስ ግብአቶች፣ አስደናቂ ጣዕም፣ በቀጥታ እስከ ደጃፍዎ።',
    orderNow: 'አሁን ይዘዙ',
    viewMenu: 'ሜኑ ይመልከቱ',
    menuTitle: 'የቴስት ሄቨን ሜኑ',
    managerTitle: 'የማኔጀሩ ቢሮ',
    contactManager: 'ማኔጀሩን ያነጋግሩ',
  },
  ar: {
    dir: 'rtl',
    login: 'تسجيل الدخول',
    heroBadge: 'تيست هيفن لـ',
    heroTitle1: 'طعام لذيذ',
    heroTitle2: 'يصل بسرعة فائقة',
    heroDesc:
      'اطلب وجباتك المفضلة من تيست هيفن. مكونات طازجة ونكهات رائعة تصل إلى باب منزلك.',
    orderNow: 'اطلب الآن',
    viewMenu: 'عرض القائمة',
    menuTitle: 'قائمة طعام تيست هيفن',
    managerTitle: 'مكتب المدير',
    contactManager: 'تواصل مع المدير',
  },
};

export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'burger-1',
    name: 'Haven Royal Smash Burger',
    category: 'Burgers',
    customizableType: 'burger',
    price: 420,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Double seared beef patty, melted cheddar, crisp lettuce, ripe tomato, pickles, Taste Haven special sauce.',
  },
  {
    id: 'burger-2',
    name: 'Crispy Honey-Herb Chicken Burger',
    category: 'Burgers',
    customizableType: 'burger',
    price: 390,
    image:
      'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Golden fried chicken fillet, honey-herb glaze, crunchy slaw, pickles, toasted brioche bun.',
  },
  {
    id: 'burger-3',
    name: 'Spicy Jalapeño Royal Burger',
    category: 'Burgers',
    customizableType: 'burger',
    price: 440,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Char-grilled beef patty, spicy jalapeños, pepper jack cheese, roasted onions, fiery haven sauce.',
  },
  {
    id: 'burger-4',
    name: 'BBQ Bacon & Cheddar Stack',
    category: 'Burgers',
    customizableType: 'burger',
    price: 470,
    image:
      'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Juicy beef patty, smoky BBQ glaze, double cheddar, crispy onions, fresh lettuce.',
  },
  {
    id: 'pizza-1',
    name: 'Taste Haven Supreme Pizza',
    category: 'Pizza',
    customizableType: 'pizza',
    price: 680,
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Hand-stretched dough, San Marzano tomato base, mozzarella blend, beef pepperoni, sweet peppers, olives.',
  },
  {
    id: 'pizza-2',
    name: 'Four Cheese & Truffle Pizza',
    category: 'Pizza',
    customizableType: 'pizza',
    price: 720,
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Mozzarella, parmesan, provolone, aged cheddar, roasted garlic oil, fresh basil.',
  },
  {
    id: 'pizza-3',
    name: 'Grilled Chicken & Sweet Corn Pizza',
    category: 'Pizza',
    customizableType: 'pizza',
    price: 660,
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Tender marinated chicken strips, sweet corn kernels, creamy mozzarella, oregano herb crust.',
  },
  {
    id: 'sides-1',
    name: 'Golden French Fries & Fresh Lemonade',
    category: 'Sides & Drinks',
    customizableType: null,
    price: 190,
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Sea-salted crispy fries paired with freshly squeezed mint-lemonade.',
  },
  {
    id: 'sides-2',
    name: 'Garlic Parmesan Chicken Wings (6 pcs)',
    category: 'Sides & Drinks',
    customizableType: null,
    price: 350,
    image:
      'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Crispy oven-baked wings tossed in roasted garlic butter, grated parmesan, and fresh parsley.',
  },
  {
    id: 'sides-3',
    name: 'Tropical Mango & Passion Cooler',
    category: 'Sides & Drinks',
    customizableType: null,
    price: 150,
    image:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Chilled ripe mango and passionfruit blend served over ice with a citrus twist.',
  },
  {
    id: 'desserts-1',
    name: 'Belgian Chocolate Lava Cake',
    category: 'Desserts',
    customizableType: null,
    price: 260,
    image:
      'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Warm dark chocolate cake with a molten center and vanilla bean scoop.',
  },
  {
    id: 'desserts-2',
    name: 'Caramel Cheesecake Slice',
    category: 'Desserts',
    customizableType: null,
    price: 280,
    image:
      'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
    ingredients:
      'Velvety cream cheese filling on a buttery biscuit base topped with golden caramel drizzle.',
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'TH-1042',
    customer: 'Amina Hassan',
    items: 'Haven Royal Smash Burger x1, Golden French Fries & Fresh Lemonade x1',
    total: 610,
    stageIndex: 2,
    isGift: false,
    giftDetails: null,
  },
  {
    id: 'TH-1043',
    customer: 'Dawit Bekele (Gift)',
    items: 'Taste Haven Supreme Pizza x1',
    total: 680,
    stageIndex: 3,
    isGift: true,
    giftDetails: {
      recipientName: 'Selamawit Tadesse',
      recipientPhone: '0911223344',
      senderName: 'Dawit Bekele',
      address: 'Bole Medhanialem, Addis Ababa',
      message: 'Enjoy lunch from Taste Haven! 🎉',
    },
  },
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'REV-1',
    author: 'Samuel Girma',
    mealName: 'Haven Royal Smash Burger',
    rating: 5,
    comment: 'Best burger in town! Juicy, flavorful, and arrived piping hot.',
    photo: null,
    hidden: false,
  },
  {
    id: 'REV-2',
    author: 'Meron Alemu',
    mealName: 'Taste Haven Supreme Pizza',
    rating: 5,
    comment: 'Crispy crust, generous toppings, and super friendly service.',
    photo: null,
    hidden: false,
  },
  {
    id: 'REV-3',
    author: 'Yonas Kebede',
    mealName: 'Belgian Chocolate Lava Cake',
    rating: 4,
    comment: 'Rich chocolate center that pairs wonderfully with coffee or dessert.',
    photo: null,
    hidden: false,
  },
];

export const INITIAL_LOYALTY: LoyaltyState = {
  enabled: true,
  qualifyingOrdersCount: 1,
  points: 340,
  eligibleFreeMealIds: ['burger-2', 'pizza-1', 'sides-1'],
  redemptions: [
    {
      id: 'RED-01',
      date: '2026-11-28',
      reward: '150 ETB Loyalty Voucher',
      pointsUsed: 100,
    },
  ],
};

export function createInitialSpecialOffer(): SpecialOffer {
  return {
    active: true,
    badge: 'TODAY’S SPECIAL 🔥',
    title: 'Royal Smash Burger + Crispy Fries + Lemonade Combo',
    originalPrice: 610,
    discountedPrice: 460,
    endsAt: Date.now() + (5 * 3600 + 42 * 60 + 18) * 1000,
  };
}

export const RECOMMENDATION_RULES = {
  burger: ['sides-1', 'desserts-1', 'pizza-1'],
  default: ['sides-1', 'desserts-1', 'burger-2'],
};

export function getTenMealMessage(count: number): string {
  const map: Record<number, string> = {
    0: '10 meals left until your FREE meal!',
    1: '9 meals left until your FREE meal!',
    2: '8 meals left until your FREE meal!',
    3: '7 meals left until your FREE meal!',
    4: '6 meals left until your FREE meal!',
    5: '5 meals left until your FREE meal!',
    6: '4 meals left until your FREE meal!',
    7: '3 meals left until your FREE meal!',
    8: '2 meals left until your FREE meal!',
    9: 'Only 1 more meal until your FREE reward!',
    10: 'CONGRATULATIONS! 🎉 YOUR NEXT MEAL IS FREE!',
  };
  return map[Math.min(10, Math.max(0, count))] || map[0];
}

export function formatRemaining(ms: number): string {
  if (ms <= 0) return '00h : 00m : 00s';
  const totalSec = Math.floor(ms / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}h : ${m}m : ${s}s`;
}
