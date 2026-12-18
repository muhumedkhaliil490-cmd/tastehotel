import React, { useMemo, useState } from 'react';
import { getTenMealMessage, ORDER_STAGES } from '../data/tasteHavenData';
import { LoyaltyState, MenuItem, OrderRecord, UserProfile } from '../types';

interface LoyaltyAndTrackingProps {
  loyalty: LoyaltyState;
  currentUser: UserProfile;
  orders: OrderRecord[];
  trackedOrderId: string;
  redemptionFeedback: string;
  onSyncPhone: (phone: string) => void;
  onOpenFreeMealModal: () => void;
  onRedeemDiscount: () => void;
  onTrackOrder: (orderId: string) => void;
}

const CONFETTI_EMOJIS = ['🎉', '🍔', '🍕', '🎁', '⭐', '😋'];

export const LoyaltyAndTracking: React.FC<LoyaltyAndTrackingProps> = ({
  loyalty,
  currentUser,
  orders,
  trackedOrderId,
  redemptionFeedback,
  onSyncPhone,
  onOpenFreeMealModal,
  onRedeemDiscount,
  onTrackOrder,
}) => {
  const [phoneInput, setPhoneInput] = useState('');
  const [trackInput, setTrackInput] = useState(trackedOrderId);

  const count = loyalty.qualifyingOrdersCount;
  const tenMealMsg = getTenMealMessage(count);
  const remainder = 100 - (loyalty.points % 100);

  const trackedOrder = useMemo(() => {
    const clean = (trackedOrderId || '').trim().toUpperCase();
    return orders.find((o) => o.id.toUpperCase() === clean) || orders[0] || null;
  }, [orders, trackedOrderId]);

  const confettiPieces = useMemo(() => {
    if (count < 10) return [];
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      emoji: CONFETTI_EMOJIS[i % CONFETTI_EMOJIS.length],
      left: `${((i * 19) % 92) + 3}%`,
      delay: `${(i % 5) * 0.12}s`,
    }));
  }, [count]);

  return (
    <>
      <section id="rewards-section" className="bg-blue-50/70 border-y border-blue-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Buy 10 Meals, Get 1 FREE! Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-2 border-havenOrange/30 relative overflow-hidden">
            {count >= 10 && (
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {confettiPieces.map((p) => (
                  <span
                    key={p.id}
                    className="confetti-piece text-lg"
                    style={{ left: p.left, animationDelay: p.delay }}
                  >
                    {p.emoji}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-havenOrange">
                  Loyalty Milestone
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-royal">
                  Buy 10 Meals, Get 1 FREE! 🎁
                </h2>
                <p className="text-sm text-slate-600">
                  Enjoy your favorite meals and earn a delicious reward.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenFreeMealModal}
                className="px-4 py-2.5 rounded-2xl bg-havenOrange hover:bg-havenOrangeDark text-white font-extrabold text-xs sm:text-sm shadow cursor-pointer"
              >
                MY FREE MEAL 🎁
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs sm:text-sm">
                <span className="font-bold text-royal">Member / Guest ID:</span>
                <span className="font-semibold text-slate-700 ml-1">
                  {currentUser.loggedIn
                    ? `${currentUser.name} (${currentUser.phone})`
                    : `Guest (${currentUser.phone || '+251-91-000-0000'})`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Enter phone (e.g. 0915049444)"
                  className="text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-royal bg-white w-full sm:w-48"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSyncPhone(phoneInput);
                    if (phoneInput.trim()) setPhoneInput('');
                  }}
                  className="text-xs sm:text-sm font-bold bg-royal hover:bg-royalDark text-white px-3.5 py-2 rounded-xl whitespace-nowrap cursor-pointer"
                >
                  Join / Sync
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5 my-5">
              {Array.from({ length: 10 }, (_, idx) => {
                const step = idx + 1;
                const filled = step <= count;
                return (
                  <div key={step} className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-black text-xs sm:text-sm border-2 transition-all ${
                        filled
                          ? 'bg-havenOrange border-havenOrange text-white shadow-md scale-105'
                          : 'bg-white border-slate-300 text-slate-500'
                      }`}
                    >
                      {filled ? '✓' : step}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 mt-1">Meal {step}</span>
                  </div>
                );
              })}
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-extrabold text-royal text-sm sm:text-base">{tenMealMsg}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Only completed qualifying paid orders count (1 qualifying order = 1 step).
                </p>
              </div>
              <button
                type="button"
                disabled={count < 10}
                onClick={onOpenFreeMealModal}
                className="px-5 py-3 rounded-2xl bg-havenOrange disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-havenOrangeDark text-white font-black text-xs sm:text-sm shadow transition cursor-pointer shrink-0"
              >
                CLAIM MY FREE MEAL 🍔
              </button>
            </div>
          </div>

          {/* Taste Haven Points Wallet */}
          <div className="lg:col-span-5 bg-royal text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-havenOrangeLight">
                  Points Wallet
                </span>
                <span className="text-xs bg-white/10 px-3 py-1 rounded-full">
                  100 pts = 150 ETB Off
                </span>
              </div>
              <h3 className="text-2xl font-black mt-2">Taste Haven Rewards ⭐</h3>

              <div className="grid grid-cols-2 gap-3 my-5">
                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="text-xs text-blue-200">Total Points</div>
                  <div className="text-2xl sm:text-3xl font-black text-havenOrangeLight mt-1">
                    {loyalty.points}
                  </div>
                </div>
                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="text-xs text-blue-200">Next Reward In</div>
                  <div className="text-lg sm:text-xl font-extrabold text-white mt-2">
                    {remainder === 100 ? 'Ready!' : `${remainder} pts`}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onRedeemDiscount}
                  className="w-full py-3 px-4 rounded-2xl bg-havenOrange hover:bg-havenOrangeDark text-white font-extrabold text-sm shadow transition cursor-pointer"
                >
                  Redeem 100 Pts for 150 ETB Checkout Voucher
                </button>
                <p className="text-xs text-blue-100 text-center min-h-[16px]">
                  {redemptionFeedback}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/15">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-200 mb-2">
                Redemption History
              </h4>
              <ul className="space-y-1.5 text-xs text-blue-100 max-h-28 overflow-y-auto">
                {loyalty.redemptions.map((r) => (
                  <li
                    key={r.id}
                    className="flex justify-between bg-white/10 px-3 py-1.5 rounded-lg"
                  >
                    <span>{r.reward}</span>
                    <span className="text-blue-200">{r.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Live Order Tracking Section */}
      <section id="tracking-section" className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-lg border border-slate-200/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-havenOrange">
                Real-Time Updates
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-royal">
                Live Order Tracking 🚴
              </h2>
              <p className="text-sm text-slate-600">
                Track any order by Order ID without needing an account.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Enter Order ID (e.g. TH-1042)"
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-royal"
              />
              <button
                type="button"
                onClick={() => onTrackOrder(trackInput)}
                className="px-5 py-2.5 rounded-xl bg-royal hover:bg-royalDark text-white font-bold text-sm cursor-pointer"
              >
                Track
              </button>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
            {!trackedOrder ? (
              <p className="text-sm text-slate-600">
                No order found with ID &ldquo;{trackedOrderId}&rdquo;.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-xs font-extrabold uppercase text-havenOrange">
                      Order ID: {trackedOrder.id}
                    </span>
                    <h4 className="font-black text-base text-royal">
                      {trackedOrder.customer} — {trackedOrder.total} ETB
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">{trackedOrder.items}</p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-royal text-white">
                    {ORDER_STAGES[trackedOrder.stageIndex]}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 pt-5 overflow-x-auto pb-2">
                  {ORDER_STAGES.map((stage, idx) => {
                    const completed = idx <= trackedOrder.stageIndex;
                    const isCurrent = idx === trackedOrder.stageIndex;
                    return (
                      <div
                        key={stage}
                        className="flex flex-col items-center text-center flex-1 min-w-[100px]"
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black transition ${
                            completed
                              ? 'bg-havenOrange text-white shadow'
                              : 'bg-slate-200 text-slate-500'
                          } ${isCurrent ? 'ring-4 ring-orange-200 scale-105' : ''}`}
                        >
                          {completed ? '✓' : idx + 1}
                        </div>
                        <span
                          className={`text-xs font-bold mt-2 ${
                            completed ? 'text-royal' : 'text-slate-400'
                          }`}
                        >
                          {stage}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

interface FreeMealModalProps {
  open: boolean;
  loyalty: LoyaltyState;
  menu: MenuItem[];
  onClose: () => void;
  onClaimFreeMeal: (meal: MenuItem) => void;
}

export const FreeMealModal: React.FC<FreeMealModalProps> = ({
  open,
  loyalty,
  menu,
  onClose,
  onClaimFreeMeal,
}) => {
  const eligibleMeals = menu.filter((m) => loyalty.eligibleFreeMealIds.includes(m.id));
  const [selectedId, setSelectedId] = useState(eligibleMeals[0]?.id || '');

  if (!open) return null;

  const count = loyalty.qualifyingOrdersCount;
  const msg = getTenMealMessage(count);
  const chosenMeal = eligibleMeals.find((m) => m.id === selectedId) || eligibleMeals[0];

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl my-auto text-center">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
        <h3 className="text-2xl font-black text-royal">Buy 10 Meals, Get 1 FREE! 🎁</h3>
        <p className="text-sm text-slate-600 mt-1">
          Enjoy your favorite meals and earn a delicious reward.
        </p>

        <div className="grid grid-cols-5 gap-2.5 my-5">
          {Array.from({ length: 10 }, (_, idx) => {
            const step = idx + 1;
            const filled = step <= count;
            return (
              <div key={step} className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs border-2 ${
                    filled
                      ? 'bg-havenOrange border-havenOrange text-white shadow-md'
                      : 'bg-white border-slate-300 text-slate-500'
                  }`}
                >
                  {filled ? '✓' : step}
                </div>
                <span className="text-[10px] font-bold text-slate-600 mt-1">Meal {step}</span>
              </div>
            );
          })}
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-sm font-bold text-royal mb-4">
          {count >= 10 ? (
            <p className="text-havenOrangeDark font-black">
              “YOU DID IT! 🎉 You’ve earned a FREE meal at Taste Haven. Enjoy your favorite food on
              us!”
            </p>
          ) : (
            msg
          )}
        </div>

        {count >= 10 && eligibleMeals.length > 0 && (
          <div className="text-left bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-4">
            <label className="block text-xs font-extrabold uppercase text-royal mb-2">
              Select Your Eligible FREE Meal:
            </label>
            <select
              value={chosenMeal?.id || ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
            >
              {eligibleMeals.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.price} ETB)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => chosenMeal && onClaimFreeMeal(chosenMeal)}
              className="mt-3 w-full py-3 rounded-xl bg-havenOrange hover:bg-havenOrangeDark text-white font-black text-sm cursor-pointer"
            >
              Apply FREE Meal to Order 🍔
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
