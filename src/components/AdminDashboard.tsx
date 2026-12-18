import React, { useEffect, useState } from 'react';
import { ORDER_STAGES, RECOMMENDATION_RULES } from '../data/tasteHavenData';
import { AdminTab, LoyaltyState, OrderRecord, ReviewItem, SpecialOffer } from '../types';

interface AdminDashboardProps {
  open: boolean;
  orders: OrderRecord[];
  loyalty: LoyaltyState;
  specialOffer: SpecialOffer;
  reviews: ReviewItem[];
  onClose: () => void;
  onUpdateOrderStage: (index: number, stageIndex: number) => void;
  onSaveLoyalty: (enabled: boolean, count: number) => void;
  onSaveSpecial: (title: string, orig: number, disc: number, active: boolean) => void;
  onToggleReviewVisibility: (index: number) => void;
  onCopySuccess: (msg: string) => void;
}

const TABS: { key: AdminTab; label: string }[] = [
  { key: 'orders', label: '🚴 Live Orders' },
  { key: 'loyalty', label: '🎁 10-Meal Loyalty' },
  { key: 'specials', label: '🔥 Today’s Special' },
  { key: 'gifts', label: '🎁 Gift Orders' },
  { key: 'reviews', label: '❤️ Reviews' },
  { key: 'recs', label: '🤖 Recommendations' },
  { key: 'supabase', label: '🗄️ Supabase Schema & RLS' },
  { key: 'export', label: '📦 Export for Cursor / Antigravity' },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  open,
  orders,
  loyalty,
  specialOffer,
  reviews,
  onClose,
  onUpdateOrderStage,
  onSaveLoyalty,
  onSaveSpecial,
  onToggleReviewVisibility,
  onCopySuccess,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [loyaltyEnabled, setLoyaltyEnabled] = useState(loyalty.enabled);
  const [loyaltyCount, setLoyaltyCount] = useState(loyalty.qualifyingOrdersCount);

  const [specTitle, setSpecTitle] = useState(specialOffer.title);
  const [specOrig, setSpecOrig] = useState(specialOffer.originalPrice);
  const [specDisc, setSpecDisc] = useState(specialOffer.discountedPrice);
  const [specActive, setSpecActive] = useState(specialOffer.active);
  const [fullCodeText, setFullCodeText] = useState('');

  useEffect(() => {
    if (open && activeTab === 'export' && !fullCodeText) {
      fetch('/taste-haven-text.html')
        .then((res) => (res.ok ? res.text() : ''))
        .then((txt) => {
          if (txt && !txt.includes('<div id="root"></div>')) {
            setFullCodeText(txt);
          }
        })
        .catch(() => {});
    }
  }, [open, activeTab, fullCodeText]);

  if (!open) return null;

  const giftOrders = orders.filter((o) => o.isGift && o.giftDetails);

  const fixedCssSnippet = `/* Safe-area variables for iPhone Notch, Dynamic Island, and Home Indicator */
:root {
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
}

html, body {
  max-width: 100vw;
  overflow-x: hidden;
  font-family: 'Inter', system-ui, sans-serif;
  -webkit-tap-highlight-color: transparent;
}
/* Note: Unwrapped from accidental body { ... } block so :root & @keyframes work properly */`;

  const copySnippet = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onCopySuccess(`${label} copied to clipboard!`);
    } catch {
      onCopySuccess('Select and copy the code block manually.');
    }
  };

  return (
    <section id="admin-dashboard" className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-14">
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-havenOrange/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-havenOrangeLight">
              Restaurant Operations
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">Taste Haven Admin Dashboard</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Manage orders, 10-meal loyalty rules, gift orders, daily specials, reviews,
              recommendations & export-ready code.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer self-start sm:self-auto"
          >
            Hide Dashboard ✕
          </button>
        </div>

        <div className="flex flex-wrap gap-2 my-6">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={
                activeTab === t.key
                  ? 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-havenOrange text-white cursor-pointer'
                  : 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer'
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-white/5 rounded-2xl p-4 sm:p-6 border border-white/10">
          {activeTab === 'orders' && (
            <>
              <h3 className="font-black text-lg mb-3">Live Orders & Stage Controls</h3>
              <div className="space-y-3">
                {orders.map((ord, idx) => (
                  <div
                    key={ord.id}
                    className="bg-slate-800/80 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-xs font-black text-havenOrangeLight">{ord.id}</span> •{' '}
                      <span className="font-bold">{ord.customer}</span> ({ord.total} ETB)
                      <p className="text-xs text-slate-300 mt-0.5">{ord.items}</p>
                    </div>
                    <select
                      value={ord.stageIndex}
                      onChange={(e) => onUpdateOrderStage(idx, Number(e.target.value))}
                      className="bg-slate-900 border border-slate-600 text-xs font-bold rounded-xl px-3 py-2"
                    >
                      {ORDER_STAGES.map((st, sIdx) => (
                        <option key={st} value={sIdx}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'loyalty' && (
            <>
              <h3 className="font-black text-lg mb-3">10-Meal Loyalty Program Controls</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-slate-800/80 p-4 rounded-2xl space-y-3">
                  <label className="flex items-center gap-2 font-bold">
                    <input
                      type="checkbox"
                      checked={loyaltyEnabled}
                      onChange={(e) => setLoyaltyEnabled(e.target.checked)}
                      className="w-4 h-4 accent-havenOrange"
                    />
                    <span>Rewards Program Active</span>
                  </label>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Current Qualifying Meals Count (0–10)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={loyaltyCount}
                      onChange={(e) =>
                        setLoyaltyCount(Math.min(10, Math.max(0, Number(e.target.value || 0))))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onSaveLoyalty(loyaltyEnabled, loyaltyCount)}
                    className="px-4 py-2.5 rounded-xl bg-havenOrange font-bold text-xs cursor-pointer"
                  >
                    Save Loyalty Settings
                  </button>
                </div>
                <div className="bg-slate-800/80 p-4 rounded-2xl">
                  <h4 className="font-bold text-xs uppercase text-slate-300 mb-2">
                    Redemption History ({loyalty.redemptions.length})
                  </h4>
                  <ul className="space-y-1.5 text-xs">
                    {loyalty.redemptions.map((r) => (
                      <li key={r.id}>
                        • {r.date}: {r.reward} ({r.pointsUsed} pts)
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}

          {activeTab === 'specials' && (
            <>
              <h3 className="font-black text-lg mb-3">Manage Today’s Special Offer</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <input
                  type="text"
                  value={specTitle}
                  onChange={(e) => setSpecTitle(e.target.value)}
                  className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-600"
                />
                <input
                  type="number"
                  value={specOrig}
                  onChange={(e) => setSpecOrig(Number(e.target.value))}
                  placeholder="Original Price"
                  className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-600"
                />
                <input
                  type="number"
                  value={specDisc}
                  onChange={(e) => setSpecDisc(Number(e.target.value))}
                  placeholder="Discounted Price"
                  className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-600"
                />
                <label className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={specActive}
                    onChange={(e) => setSpecActive(e.target.checked)}
                    className="w-4 h-4 accent-havenOrange"
                  />{' '}
                  Active Offer
                </label>
              </div>
              <button
                type="button"
                onClick={() => onSaveSpecial(specTitle, specOrig, specDisc, specActive)}
                className="mt-4 px-5 py-2.5 rounded-xl bg-havenOrange font-bold text-xs cursor-pointer"
              >
                Update Special & Extend 6h Timer
              </button>
            </>
          )}

          {activeTab === 'gifts' && (
            <>
              <h3 className="font-black text-lg mb-3">Gift Orders ({giftOrders.length})</h3>
              {giftOrders.length === 0 ? (
                <p className="text-xs text-slate-300">No gift orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {giftOrders.map(
                    (g) =>
                      g.giftDetails && (
                        <div key={g.id} className="bg-slate-800/80 p-4 rounded-2xl text-xs space-y-1">
                          <div className="font-black text-havenOrangeLight">
                            {g.id} • To: {g.giftDetails.recipientName} ({g.giftDetails.recipientPhone})
                          </div>
                          <div>
                            From: <strong>{g.giftDetails.senderName}</strong> • Address:{' '}
                            {g.giftDetails.address}
                          </div>
                          <div className="italic text-slate-300">
                            “{g.giftDetails.message || 'No gift note'}”
                          </div>
                        </div>
                      )
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === 'reviews' && (
            <>
              <h3 className="font-black text-lg mb-3">Moderate Customer Reviews</h3>
              <div className="space-y-2.5">
                {reviews.map((r, i) => (
                  <div
                    key={r.id}
                    className="bg-slate-800/80 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-bold">{r.author}</span> ({r.rating}★ on {r.mealName}): “
                      {r.comment}”
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleReviewVisibility(i)}
                      className={`px-3 py-1.5 rounded-lg ${
                        r.hidden ? 'bg-emerald-600' : 'bg-rose-600'
                      } font-bold cursor-pointer shrink-0`}
                    >
                      {r.hidden ? 'Unhide' : 'Hide'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'recs' && (
            <>
              <h3 className="font-black text-lg mb-2">Smart Recommendation Rules</h3>
              <p className="text-xs text-slate-300 mb-3">
                Burger pairings currently suggest fries/lemonade, desserts, and pizza combinations
                dynamically in “Complete Your Meal 😋”.
              </p>
              <div className="text-xs bg-slate-800/80 p-4 rounded-2xl">
                Burger Rule IDs:{' '}
                <code className="text-havenOrangeLight">
                  {RECOMMENDATION_RULES.burger.join(', ')}
                </code>
              </div>
            </>
          )}

          {activeTab === 'supabase' && (
            <>
              <h3 className="font-black text-lg mb-2">
                Supabase Database Tables & Row Level Security (RLS)
              </h3>
              <p className="text-xs text-slate-300 mb-3">
                Required tables:{' '}
                <code className="text-havenOrangeLight">
                  loyalty_accounts, loyalty_transactions, loyalty_rewards, reward_redemptions,
                  gift_orders, meal_customizations, meal_reviews, special_offers,
                  recommendation_rules
                </code>
                .
              </p>
              <pre className="bg-slate-950 text-emerald-300 p-4 rounded-2xl text-[11px] overflow-x-auto leading-relaxed">
{`-- Enable RLS & enforce server-side order/reward validation
ALTER TABLE public.loyalty_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers read own loyalty account"
ON public.loyalty_accounts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admin full access to restaurant tables"
ON public.special_offers FOR ALL
USING (auth.jwt() ->> 'role' = 'admin');`}
              </pre>
            </>
          )}

          {activeTab === 'export' && (
            <div className="space-y-4">
              <h3 className="font-black text-lg">Ready for Antigravity & Cursor</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Your HTML, CSS, and JavaScript have been cleanly converted into a modular{' '}
                <strong className="text-white">React + TypeScript + Tailwind CSS</strong> project,
                and the accidental <code className="text-havenOrangeLight">body &#123; ... &#125;</code>{' '}
                CSS wrapper bug has been fixed. You can also download the standalone combined HTML
                file directly below.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    fullCodeText
                      ? copySnippet(
                          `Build and save this exact Taste Haven website without changing any features, styles, text, or images. Save this complete working code as index.html:\n\n${fullCodeText}`,
                          'Complete One-Prompt (Prompt + Full Code)'
                        )
                      : onCopySuccess('Loading full code text...')
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-royal hover:bg-royalLight text-white font-bold text-xs cursor-pointer"
                >
                  <i className="fa-solid fa-wand-magic-sparkles" />
                  <span>Copy as One Prompt (For Cursor / Antigravity)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    fullCodeText
                      ? copySnippet(fullCodeText, 'Full Website Code (HTML + CSS + JS)')
                      : onCopySuccess('Loading full code text...')
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                >
                  <i className="fa-solid fa-copy" />
                  <span>Copy All Website Code (Text)</span>
                </button>
                <a
                  href="/taste-haven-standalone.html"
                  download="taste-haven-standalone.html"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-havenOrange hover:bg-havenOrangeDark text-white font-bold text-xs cursor-pointer"
                >
                  <i className="fa-solid fa-download" />
                  <span>Download Single HTML (With Embedded Logo)</span>
                </a>
                <button
                  type="button"
                  onClick={() => copySnippet(fixedCssSnippet, 'Fixed CSS Header')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs cursor-pointer"
                >
                  <i className="fa-solid fa-copy" />
                  <span>Copy Fixed CSS Snippet</span>
                </button>
              </div>
              {fullCodeText && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Complete Combined Website Code (index.html with CSS &amp; JS):
                  </label>
                  <textarea
                    readOnly
                    value={fullCodeText}
                    onFocus={(e) => e.currentTarget.select()}
                    rows={8}
                    className="w-full bg-slate-950 text-emerald-200 font-mono text-[11px] p-3.5 rounded-2xl border border-white/10 focus:outline-none focus:border-havenOrange"
                  />
                </div>
              )}
              <pre className="bg-slate-950 text-sky-200 p-4 rounded-2xl text-[11px] overflow-x-auto leading-relaxed">
{`Project Structure (Cursor / Antigravity Ready):
├── index.html
├── src/
│   ├── index.css                     (Fixed safe-area variables, animations & Tailwind theme)
│   ├── types.ts                      (Full TypeScript types)
│   ├── data/tasteHavenData.ts        (Menu, translations EN/SO/AM/AR, loyalty & WhatsApp config)
│   ├── components/
│   │   ├── TasteHavenLogo.tsx        (Official logo + crisp SVG fallback)
│   │   ├── WelcomeScreen.tsx         (3-click tease screen + Logo Screen modal)
│   │   ├── MenuAndCustomizer.tsx     (Menu categories, Burger/Pizza builder & Smart Pairings)
│   │   ├── LoyaltyAndTracking.tsx    (Buy 10 Get 1 Free, Points Wallet & Live Tracking)
│   │   ├── ManagerAndReviews.tsx     (Khaliil Muhumed Abdulahi Office & Meal Reviews)
│   │   ├── CartAndAuthModals.tsx     (Cart, Gift Orders, Auth, WhatsApp & Assistant)
│   │   └── AdminDashboard.tsx        (Live Orders, Loyalty, Specials, Gifts, Reviews, Supabase)
│   └── App.tsx
└── public/taste-haven-standalone.html (Single-file HTML+CSS+JS combined backup)`}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
