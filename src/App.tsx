import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal, CartModal, FloatingWidgets } from './components/CartAndAuthModals';
import { FreeMealModal, LoyaltyAndTracking } from './components/LoyaltyAndTracking';
import { ManagerAndReviews } from './components/ManagerAndReviews';
import { CustomizerModal, MenuSection } from './components/MenuAndCustomizer';
import { TasteHavenLogo } from './components/TasteHavenLogo';
import { LogoScreenModal, WelcomeScreen } from './components/WelcomeScreen';
import {
  buildWhatsAppUrl,
  createInitialSpecialOffer,
  formatRemaining,
  INITIAL_LOYALTY,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  TRANSLATIONS,
} from './data/tasteHavenData';
import {
  CartItem,
  GiftDetails,
  LanguageCode,
  LoyaltyState,
  MenuCategory,
  MenuItem,
  OrderRecord,
  ReviewItem,
  SpecialOffer,
  ToastItem,
  UserProfile,
} from './types';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const [lang, setLang] = useState<LanguageCode>('en');
  const [welcomeVisible, setWelcomeVisible] = useState<boolean>(
    () => sessionStorage.getItem('tasteHavenWelcomeSeen') !== 'true'
  );
  const [logoScreenOpen, setLogoScreenOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<UserProfile>({
    name: 'Guest Diner',
    phone: '0915049444',
    loggedIn: false,
  });

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [menu] = useState<MenuItem[]>(INITIAL_MENU);
  const [cart, setCart] = useState<CartItem[]>([
    {
      id: 'burger-1',
      name: 'Haven Royal Smash Burger',
      basePrice: 420,
      unitPrice: 420,
      qty: 1,
      customization: 'Classic Beef, Standard Toppings',
    },
  ]);

  const [appliedVoucherETB, setAppliedVoucherETB] = useState(0);
  const [freeMealClaimedItem, setFreeMealClaimedItem] = useState<MenuItem | null>(null);
  const [loyalty, setLoyalty] = useState<LoyaltyState>(INITIAL_LOYALTY);
  const [redemptionFeedback, setRedemptionFeedback] = useState('');

  const [specialOffer, setSpecialOffer] = useState<SpecialOffer>(createInitialSpecialOffer);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [trackedOrderId, setTrackedOrderId] = useState('TH-1042');
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);

  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [freeMealModalOpen, setFreeMealModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [whatsappPendingUrl, setWhatsappPendingUrl] = useState<string | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundEngine.isEnabled());
  const adminRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    if (type === 'warn') {
      soundEngine.playWarn();
    }
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    soundEngine.setEnabled(next);
    setSoundEnabled(next);
    showToast(next ? 'Sound Effects: ON 🔊' : 'Sound Effects: Muted 🔇', 'info');
  };

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, a, select, input[type="checkbox"], input[type="radio"], label, [role="button"]'
      );
      if (interactive) {
        soundEngine.playClick();
      }
    };
    const handleGlobalChange = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.matches('select, input[type="checkbox"], input[type="radio"]')) {
        soundEngine.playClick();
      }
    };
    document.addEventListener('click', handleGlobalClick);
    document.addEventListener('change', handleGlobalChange);
    return () => {
      document.removeEventListener('click', handleGlobalClick);
      document.removeEventListener('change', handleGlobalChange);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const pack = TRANSLATIONS[lang] || TRANSLATIONS.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = pack.dir;
  }, [lang]);

  const pack = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const totalCartQty = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleLanguageChange = (newLang: LanguageCode) => {
    setLang(newLang);
    showToast(`Language: ${newLang.toUpperCase()}`, 'info');
  };

  const addOrIncrementCartItem = (newItem: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.name === newItem.name && c.customization === newItem.customization
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + newItem.qty };
        return updated;
      }
      return [...prev, newItem];
    });
  };

  const handleAddQuickItem = (itemId: string) => {
    const item = menu.find((m) => m.id === itemId);
    if (!item) return;
    addOrIncrementCartItem({
      id: item.id,
      name: item.name,
      basePrice: item.price,
      unitPrice: item.price,
      qty: 1,
      customization: 'Standard Preparation',
    });
    soundEngine.playAddCart();
    showToast(`${item.name} added to cart!`, 'success');
  };

  const handleAddSpecialToCart = () => {
    if (!specialOffer.active || specialOffer.endsAt <= Date.now()) {
      showToast('This special offer has expired.', 'warn');
      return;
    }
    addOrIncrementCartItem({
      id: 'special-combo',
      name: specialOffer.title,
      basePrice: specialOffer.discountedPrice,
      unitPrice: specialOffer.discountedPrice,
      qty: 1,
      customization: 'Today’s Special Offer 🔥',
    });
    soundEngine.playAddCart();
    showToast('Today’s Special added to cart! 🔥', 'success');
  };

  const handlePlaceOrder = (
    isGift: boolean,
    giftDetails: GiftDetails | null,
    viaWhatsApp: boolean
  ) => {
    if (!cart.length) {
      showToast('Your cart is empty!', 'warn');
      return;
    }
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const freeMealDiscount = freeMealClaimedItem ? freeMealClaimedItem.price : 0;
    const finalTotal = Math.max(
      0,
      subtotal - Math.min(subtotal, appliedVoucherETB + freeMealDiscount)
    );
    const orderId = `TH-${Math.floor(1050 + Math.random() * 8900)}`;
    const itemsText = cart.map((c) => `${c.name} x${c.qty}`).join(', ');

    const newOrder: OrderRecord = {
      id: orderId,
      customer:
        isGift && giftDetails
          ? `${giftDetails.senderName} (Gift to ${giftDetails.recipientName})`
          : currentUser.name,
      items: itemsText,
      total: finalTotal,
      stageIndex: 0,
      isGift,
      giftDetails,
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (loyalty.enabled) {
      setLoyalty((prev) => {
        const nextRedemptions = [...prev.redemptions];
        let nextCount = prev.qualifyingOrdersCount;
        if (freeMealClaimedItem) {
          nextCount = 0;
          nextRedemptions.unshift({
            id: `FREE-${Math.floor(100 + Math.random() * 899)}`,
            date: new Date().toISOString().slice(0, 10),
            reward: `FREE Meal: ${freeMealClaimedItem.name}`,
            pointsUsed: 0,
          });
        } else if (nextCount < 10) {
          nextCount += 1;
        }
        return {
          ...prev,
          qualifyingOrdersCount: nextCount,
          points: prev.points + Math.max(10, Math.round(finalTotal / 10)),
          redemptions: nextRedemptions,
        };
      });
    }

    setFreeMealClaimedItem(null);
    setAppliedVoucherETB(0);
    setCart([]);
    setTrackedOrderId(orderId);
    setCartOpen(false);
    soundEngine.playSuccess();

    if (isGift && giftDetails) {
      showToast(`🎁 Gift Order ${orderId} confirmed for ${giftDetails.recipientName}!`, 'success');
    } else {
      showToast(`Order ${orderId} placed! Track it live below 🚴`, 'success');
    }

    if (viaWhatsApp) {
      const waText = `Hello Taste Haven! Order ${orderId}: ${itemsText} | Total: ${finalTotal} ETB${
        isGift && giftDetails
          ? ` | GIFT for ${giftDetails.recipientName} (${giftDetails.recipientPhone}) at ${giftDetails.address} — "${giftDetails.message}"`
          : ''
      }`;
      setWhatsappPendingUrl(buildWhatsAppUrl(waText));
    }
  };

  const handleRedeemDiscount = () => {
    if (loyalty.points < 100) {
      soundEngine.playWarn();
      setRedemptionFeedback('You need at least 100 points to redeem a 150 ETB voucher.');
      return;
    }
    setLoyalty((prev) => ({
      ...prev,
      points: prev.points - 100,
      redemptions: [
        {
          id: `RED-${Math.floor(100 + Math.random() * 899)}`,
          date: new Date().toISOString().slice(0, 10),
          reward: '150 ETB Checkout Voucher',
          pointsUsed: 100,
        },
        ...prev.redemptions,
      ],
    }));
    setAppliedVoucherETB((prev) => prev + 150);
    setRedemptionFeedback('150 ETB voucher applied! Open Cart to see your discount.');
    soundEngine.playSuccess();
    showToast('Redeemed 100 pts for a 150 ETB voucher! ⭐', 'success');
  };

  const handleSyncPhone = (phone: string) => {
    const clean = phone.trim();
    if (!clean) {
      showToast('Enter a phone number to join or sync rewards.', 'warn');
      return;
    }
    setCurrentUser((prev) => ({ ...prev, phone: clean }));
    soundEngine.playSuccess();
    showToast(`Rewards synced for ${clean}!`, 'success');
  };

  const remainingMs = specialOffer.endsAt - nowMs;
  const isSpecialValid = specialOffer.active && remainingMs > 0;

  return (
    <div className="bg-slate-50 text-slate-900 antialiased selection:bg-havenOrange selection:text-white min-h-screen flex flex-col">
      {/* Toast Notifications */}
      <div
        className="fixed left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[92%] max-w-md pointer-events-none"
        style={{ top: 'calc(4.5rem + var(--safe-top))' }}
      >
        {toasts.map((t) => {
          const bgMap = {
            info: 'bg-royal text-white border-havenOrange',
            success: 'bg-emerald-700 text-white border-emerald-400',
            warn: 'bg-havenOrangeDark text-white border-orange-300',
          };
          return (
            <div
              key={t.id}
              className={`pointer-events-auto border-l-4 ${bgMap[t.type]} px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-bold animate-pop`}
            >
              {t.message}
            </div>
          );
        })}
      </div>

      {/* WhatsApp Order Dispatch Banner */}
      {whatsappPendingUrl && (
        <div className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center shadow-2xl border-2 border-emerald-500/30">
            <div className="w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center text-3xl mx-auto mb-3 shadow">
              <i className="fa-brands fa-whatsapp" />
            </div>
            <h3 className="text-xl font-black text-royal">Order Ready to Send via WhatsApp</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Tap below to send your order details directly to Taste Haven on WhatsApp.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={whatsappPendingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWhatsappPendingUrl(null)}
                className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black text-sm shadow flex items-center justify-center gap-2"
              >
                <i className="fa-brands fa-whatsapp text-lg" />
                <span>Send Order on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClose();
                  setWhatsappPendingUrl(null);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Interactive Welcome Screen */}
      <WelcomeScreen visible={welcomeVisible} onClose={() => setWelcomeVisible(false)} />

      {/* Logo Screen Modal */}
      <LogoScreenModal open={logoScreenOpen} onClose={() => setLogoScreenOpen(false)} />

      {/* 2. Main Website Shell */}
      <div className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-slate-900 shadow-sm border-b border-slate-200/80 safe-header pb-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            <a href="#top" className="flex items-center gap-2.5 shrink-0 group">
              <div className="bg-white rounded-xl px-2 py-1 group-hover:scale-105 transition">
                <TasteHavenLogo className="h-8 sm:h-10 w-auto object-contain" />
              </div>
            </a>

            <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-700">
              <a href="#menu-section" className="hover:text-royal transition">
                Menu
              </a>
              <a href="#manager-office" className="hover:text-royal transition">
                About
              </a>
              <a href="#contact-section" className="hover:text-royal transition">
                Contact
              </a>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setFreeMealModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-havenOrange hover:bg-havenOrangeDark text-white text-xs sm:text-sm font-extrabold px-3 py-2 rounded-xl shadow-sm active:scale-95 transition cursor-pointer"
              >
                <span>MY FREE MEAL</span>
                <span>🎁</span>
              </button>

              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundEnabled ? 'Mute website sound effects' : 'Enable website sound effects'}
                title={
                  soundEnabled
                    ? 'Sound Effects: ON (Click to mute)'
                    : 'Sound Effects: OFF (Click to unmute)'
                }
                className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold px-2.5 sm:px-3 py-2 rounded-xl border transition cursor-pointer ${
                  soundEnabled
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-500 border-slate-200'
                }`}
              >
                <i className={`fa-solid ${soundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}`} />
                <span className="hidden lg:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
              </button>

              <select
                aria-label="Select Language"
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                className="bg-slate-100 hover:bg-slate-200 text-royal text-xs sm:text-sm font-bold px-2.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-royal cursor-pointer"
              >
                <option value="en">EN</option>
                <option value="so">SO</option>
                <option value="am">አማ</option>
                <option value="ar">العربية</option>
              </select>

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-royal border border-royal/20 text-xs sm:text-sm font-extrabold px-3 py-2 rounded-xl transition cursor-pointer"
              >
                <i className="fa-solid fa-right-to-bracket text-havenOrange" />
                <span>
                  {currentUser.loggedIn ? currentUser.name.split(' ')[0] : pack.login}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdminOpen(true);
                  setTimeout(() => adminRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
                }}
                className="inline-flex items-center gap-1.5 bg-royal hover:bg-royalDark text-white text-xs sm:text-sm font-semibold px-2.5 sm:px-3 py-2 rounded-xl transition cursor-pointer"
                title="Admin Dashboard"
              >
                <i className="fa-solid fa-shield-halved" />
                <span className="hidden md:inline">Admin</span>
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative inline-flex items-center gap-1.5 bg-royal text-white hover:bg-royalDark font-extrabold text-xs sm:text-sm px-3 py-2 rounded-xl shadow transition cursor-pointer"
              >
                <i className="fa-solid fa-bag-shopping text-havenOrangeLight" />
                <span>Cart</span>
                <span className="bg-havenOrange text-white text-xs font-black px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {totalCartQty}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Sub-Nav */}
          <div className="flex md:hidden items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-100 text-xs font-semibold overflow-x-auto no-scrollbar">
            <a
              href="#menu-section"
              className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-100 text-royal hover:bg-havenOrange hover:text-white transition"
            >
              Menu
            </a>
            <a
              href="#manager-office"
              className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-100 text-royal hover:bg-havenOrange hover:text-white transition"
            >
              About
            </a>
            <a
              href="#contact-section"
              className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-100 text-royal hover:bg-havenOrange hover:text-white transition"
            >
              Contact
            </a>
            <a
              href="#specials"
              className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-100 text-royal hover:bg-havenOrange hover:text-white transition"
            >
              🔥 Special
            </a>
            <a
              href="#tracking-section"
              className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-100 text-royal hover:bg-havenOrange hover:text-white transition"
            >
              🚴 Track
            </a>
            <select
              aria-label="Select Language Mobile"
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
              className="whitespace-nowrap px-2 py-1 rounded-lg bg-slate-100 text-royal font-bold border border-slate-200"
            >
              <option value="en">EN</option>
              <option value="so">SO</option>
              <option value="am">አማ</option>
              <option value="ar">العربية</option>
            </select>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-havenOrange text-white transition cursor-pointer"
            >
              🔐 Login
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <section
          id="top"
          className="relative min-h-[520px] sm:min-h-[580px] flex items-center justify-center text-white overflow-hidden bg-[#0b0e14]"
        >
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1600&q=85"
            alt="Taste Haven Burger & Pizza Showcase"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
            onError={(e) => {
              e.currentTarget.src =
                'https://placehold.co/1600x700/0b0e14/FFFFFF?text=Taste+Haven';
            }}
          />
          <div className="relative z-10 max-w-5xl mx-auto w-full px-4 sm:px-6 py-12 text-center flex flex-col items-center justify-between min-h-[500px] sm:min-h-[560px]">
            <div className="my-auto flex flex-col items-center space-y-4 w-full mx-auto">
              <div className="bg-white/95 px-5 py-2.5 rounded-2xl shadow-lg border-2 border-havenOrange/40">
                <TasteHavenLogo className="h-12 sm:h-14 w-auto object-contain mx-auto" />
              </div>

              <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] sm:whitespace-nowrap">
                <span className="block text-havenOrangeLight text-base sm:text-xl font-extrabold uppercase tracking-wider mb-1">
                  {pack.heroBadge}
                </span>
                <span className="inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-4">
                  <span className="text-royalLight drop-shadow-[0_2px_6px_rgba(255,255,255,0.35)] border-[#3c1ed4]">
                    {pack.heroTitle1}
                  </span>
                  <span className="text-havenOrange">{pack.heroTitle2}</span>
                </span>
              </h2>

              <p className="text-slate-100 text-sm sm:text-lg max-w-xl mx-auto leading-relaxed font-medium drop-shadow">
                {pack.heroDesc}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleAddQuickItem('burger-1');
                    setCartOpen(true);
                  }}
                  className="px-6 py-3 rounded-lg bg-havenOrange hover:bg-havenOrangeDark text-white font-bold text-sm shadow-lg active:scale-95 transition cursor-pointer"
                >
                  {pack.orderNow}
                </button>
                <a
                  href="#menu-section"
                  className="px-6 py-3 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm shadow-lg active:scale-95 transition"
                >
                  {pack.viewMenu}
                </a>
                <button
                  type="button"
                  onClick={() => setFreeMealModalOpen(true)}
                  className="px-5 py-3 rounded-lg bg-royal hover:bg-royalDark text-white font-bold text-sm shadow-lg active:scale-95 transition cursor-pointer"
                >
                  MY FREE MEAL 🎁
                </button>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setWelcomeVisible(true)}
                  className="text-slate-200/90 hover:text-havenOrangeLight underline underline-offset-4 cursor-pointer"
                >
                  😂 Replay Funny Welcome Screen
                </button>
                <span className="text-white/40">•</span>
                <button
                  type="button"
                  onClick={() => setLogoScreenOpen(true)}
                  className="text-havenOrangeLight hover:text-white underline underline-offset-4 cursor-pointer font-bold"
                >
                  🖼️ Open Logo Screen
                </button>
              </div>
            </div>

            <div className="w-full max-w-2xl pt-6 mt-4 border-t border-white/15 grid grid-cols-3 gap-3 sm:gap-6 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-havenOrange text-white flex items-center justify-center shadow-md">
                  <i className="fa-solid fa-motorcycle text-sm" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-white">Fast Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-havenOrange text-white flex items-center justify-center shadow-md">
                  <i className="fa-solid fa-utensils text-sm" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-white">Fresh Ingredients</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-havenOrange text-white flex items-center justify-center shadow-md">
                  <i className="fa-solid fa-star text-sm" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-white">Top Rated</span>
              </div>
            </div>
          </div>
        </section>

        {/* Today's Special */}
        <section id="specials" className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-10">
          <div className="bg-gradient-to-r from-havenOrange via-havenOrangeDark to-royal text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            {!isSpecialValid ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-block text-xs font-black uppercase tracking-widest bg-white/15 px-3 py-1 rounded-full">
                    Specials
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black mt-2">
                    No Active Flash Special Right Now
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100 mt-1">
                    Expired offers are automatically deactivated. Check out our full menu below!
                  </p>
                </div>
                <a
                  href="#menu-section"
                  className="px-5 py-3 rounded-2xl bg-white text-royal font-black text-xs sm:text-sm self-start sm:self-auto"
                >
                  Browse Menu
                </a>
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest bg-white text-havenOrangeDark px-3.5 py-1 rounded-full shadow">
                    {specialOffer.badge}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                    {specialOffer.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <span className="text-2xl font-black text-havenOrangeLight">
                      {specialOffer.discountedPrice} ETB
                    </span>
                    <span className="text-sm line-through text-blue-200">
                      {specialOffer.originalPrice} ETB
                    </span>
                    <span className="text-xs font-bold bg-white/15 px-3 py-1 rounded-full">
                      Ends in: <strong>{formatRemaining(remainingMs)}</strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddSpecialToCart}
                  className="px-6 py-4 rounded-2xl bg-white hover:bg-slate-100 text-royal font-black text-sm shadow-lg active:scale-95 transition cursor-pointer shrink-0"
                >
                  Add Special to Cart — {specialOffer.discountedPrice} ETB
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Menu + Customizer + Smart Pairings */}
        <MenuSection
          menu={menu}
          reviews={reviews}
          cart={cart}
          selectedCategory={selectedCategory}
          menuTitle={pack.menuTitle}
          onSelectCategory={setSelectedCategory}
          onAddQuick={handleAddQuickItem}
          onOpenCustomizer={setCustomizingItem}
        />

        {/* Loyalty + Live Order Tracking */}
        <LoyaltyAndTracking
          loyalty={loyalty}
          currentUser={currentUser}
          orders={orders}
          trackedOrderId={trackedOrderId}
          redemptionFeedback={redemptionFeedback}
          onSyncPhone={handleSyncPhone}
          onOpenFreeMealModal={() => setFreeMealModalOpen(true)}
          onRedeemDiscount={handleRedeemDiscount}
          onTrackOrder={setTrackedOrderId}
        />

        {/* Manager's Office + Customer Reviews */}
        <ManagerAndReviews
          managerTitle={pack.managerTitle}
          contactManagerLabel={pack.contactManager}
          reviews={reviews}
          menu={menu}
          currentUser={currentUser}
          onAddReview={(rev) => {
            setReviews((prev) => [
              { ...rev, id: `REV-${Date.now()}`, hidden: false },
              ...prev,
            ]);
            soundEngine.playSuccess();
            showToast('Thank you! Your review has been published ❤️', 'success');
          }}
          onWarnToast={(msg) => showToast(msg, 'warn')}
        />

        {/* Admin Dashboard */}
        <div ref={adminRef}>
          <AdminDashboard
            open={adminOpen}
            orders={orders}
            loyalty={loyalty}
            specialOffer={specialOffer}
            reviews={reviews}
            onClose={() => {
              soundEngine.playClose();
              setAdminOpen(false);
            }}
            onUpdateOrderStage={(index, stageIndex) => {
              setOrders((prev) => {
                const updated = [...prev];
                updated[index] = { ...updated[index], stageIndex };
                return updated;
              });
              setTrackedOrderId(orders[index]?.id || trackedOrderId);
              showToast(`Order ${orders[index]?.id} updated`, 'info');
            }}
            onSaveLoyalty={(enabled, count) => {
              setLoyalty((prev) => ({
                ...prev,
                enabled,
                qualifyingOrdersCount: count,
              }));
              soundEngine.playSuccess();
              showToast('10-Meal Loyalty settings updated!', 'success');
            }}
            onSaveSpecial={(title, originalPrice, discountedPrice, active) => {
              setSpecialOffer((prev) => ({
                ...prev,
                title: title.trim() || prev.title,
                originalPrice: originalPrice || prev.originalPrice,
                discountedPrice: discountedPrice || prev.discountedPrice,
                active,
                endsAt: Date.now() + 6 * 3600 * 1000,
              }));
              soundEngine.playSuccess();
              showToast('Today’s Special updated!', 'success');
            }}
            onToggleReviewVisibility={(idx) => {
              setReviews((prev) =>
                prev.map((r, i) => (i === idx ? { ...r, hidden: !r.hidden } : r))
              );
            }}
            onCopySuccess={(msg) => {
              soundEngine.playSuccess();
              showToast(msg, 'success');
            }}
          />
        </div>

        {/* Footer */}
        <footer id="contact-section" className="bg-royal text-white safe-bottom-pad mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="bg-white inline-block rounded-2xl px-3 py-2 mb-3">
                <TasteHavenLogo className="h-10 w-auto object-contain" />
              </div>
              <p className="text-sm text-blue-100 leading-relaxed">
                Where Every Bite Feels Special. Led by Founder & General Manager{' '}
                <strong>Khaliil Muhumed Abdulahi</strong>.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-havenOrangeLight mb-3">
                Direct Contact & Socials
              </h3>
              <p className="text-sm text-blue-100 mb-3">
                WhatsApp & Phone: <strong className="text-white">0915049444</strong>
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition"
                >
                  <i className="fa-brands fa-whatsapp text-base" />
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#1565D8] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition"
                >
                  <i className="fa-brands fa-facebook-f" />
                  <span>Taste Haven Facebook</span>
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-havenOrangeLight mb-3">
                Quick Links
              </h3>
              <ul className="space-y-2 text-sm text-blue-100">
                <li>
                  <a href="#menu-section" className="hover:text-white">
                    Menu & Customizer
                  </a>
                </li>
                <li>
                  <a href="#rewards-section" className="hover:text-white">
                    Buy 10 Meals, Get 1 FREE!
                  </a>
                </li>
                <li>
                  <a href="#tracking-section" className="hover:text-white">
                    Live Order Tracking
                  </a>
                </li>
                <li>
                  <a href="#manager-office" className="hover:text-white">
                    Manager’s Office
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 text-center text-xs text-blue-200 py-4 px-4">
            © {new Date().getFullYear()} Taste Haven. All rights reserved.
          </div>
        </footer>
      </div>

      {/* Modals & Floating Widgets */}
      <CustomizerModal
        item={customizingItem}
        onClose={() => {
          soundEngine.playClose();
          setCustomizingItem(null);
        }}
        onConfirmAdd={(item) => {
          addOrIncrementCartItem(item);
          setCustomizingItem(null);
          soundEngine.playAddCart();
          showToast(`Added customized ${item.name} to cart!`, 'success');
        }}
      />

      <CartModal
        open={cartOpen}
        cart={cart}
        appliedVoucherETB={appliedVoucherETB}
        freeMealClaimedItem={freeMealClaimedItem}
        onClose={() => {
          soundEngine.playClose();
          setCartOpen(false);
        }}
        onRemoveItem={(index) => {
          soundEngine.playClose();
          setCart((prev) => prev.filter((_, i) => i !== index));
        }}
        onPlaceOrder={handlePlaceOrder}
        onWarnToast={(msg) => showToast(msg, 'warn')}
      />

      <FreeMealModal
        open={freeMealModalOpen}
        loyalty={loyalty}
        menu={menu}
        onClose={() => {
          soundEngine.playClose();
          setFreeMealModalOpen(false);
        }}
        onClaimFreeMeal={(chosen) => {
          setFreeMealClaimedItem(chosen);
          addOrIncrementCartItem({
            id: chosen.id,
            name: chosen.name,
            basePrice: chosen.price,
            unitPrice: chosen.price,
            qty: 1,
            customization: 'FREE Meal Reward 🎁',
          });
          setFreeMealModalOpen(false);
          setCartOpen(true);
          soundEngine.playCelebration();
          showToast(`FREE Meal "${chosen.name}" applied to your cart! 🎉`, 'success');
        }}
      />

      <AuthModal
        open={authModalOpen}
        currentUser={currentUser}
        onClose={() => {
          soundEngine.playClose();
          setAuthModalOpen(false);
        }}
        onSave={(name, phone) => {
          setCurrentUser({ name, phone, loggedIn: true });
          setAuthModalOpen(false);
          soundEngine.playSuccess();
          showToast(`Welcome back, ${name}!`, 'success');
        }}
      />

      <FloatingWidgets qualifyingOrdersCount={loyalty.qualifyingOrdersCount} />
    </div>
  );
}
