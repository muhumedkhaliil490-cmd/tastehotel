import React, { useEffect, useRef, useState } from 'react';
import { buildWhatsAppUrl } from '../data/tasteHavenData';
import { CartItem, GiftDetails, MenuItem, UserProfile } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface CartModalProps {
  open: boolean;
  cart: CartItem[];
  appliedVoucherETB: number;
  freeMealClaimedItem: MenuItem | null;
  onClose: () => void;
  onRemoveItem: (index: number) => void;
  onPlaceOrder: (isGift: boolean, giftDetails: GiftDetails | null, viaWhatsApp: boolean) => void;
  onWarnToast: (msg: string) => void;
}

export const CartModal: React.FC<CartModalProps> = ({
  open,
  cart,
  appliedVoucherETB,
  freeMealClaimedItem,
  onClose,
  onRemoveItem,
  onPlaceOrder,
  onWarnToast,
}) => {
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [senderName, setSenderName] = useState('');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');

  if (!open) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const freeMealDiscount = freeMealClaimedItem ? freeMealClaimedItem.price : 0;
  const totalDiscount = Math.min(subtotal, appliedVoucherETB + freeMealDiscount);
  const finalTotal = Math.max(0, subtotal - totalDiscount);

  const handleCheckout = (viaWhatsApp: boolean) => {
    if (!cart.length) {
      onWarnToast('Your cart is empty!');
      return;
    }
    if (isGift) {
      if (
        !recipientName.trim() ||
        !recipientPhone.trim() ||
        !senderName.trim() ||
        !address.trim()
      ) {
        onWarnToast('Please complete all required Gift Order fields.');
        return;
      }
      onPlaceOrder(
        true,
        {
          recipientName: recipientName.trim(),
          recipientPhone: recipientPhone.trim(),
          senderName: senderName.trim(),
          address: address.trim(),
          message: message.trim(),
        },
        viaWhatsApp
      );
      return;
    }
    onPlaceOrder(false, null, viaWhatsApp);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-xl sm:text-2xl font-black text-royal flex items-center gap-2">
            <i className="fa-solid fa-bag-shopping text-havenOrange" />
            <span>Your Taste Haven Cart</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="divide-y divide-slate-100 my-4">
          {!cart.length ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Your cart is currently empty. Add a meal from the menu!
            </p>
          ) : (
            cart.map((item, index) => (
              <div key={`${item.id}-${index}`} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-black text-sm text-royal">
                    {item.name} <span className="text-xs font-bold text-slate-500">x{item.qty}</span>
                  </div>
                  <div className="text-xs text-slate-500">{item.customization}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-black text-sm text-havenOrange">
                    {item.unitPrice * item.qty} ETB
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(index)}
                    className="text-xs text-rose-600 hover:underline font-bold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 my-4">
          <label className="flex items-center gap-2.5 font-extrabold text-sm text-royal cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isGift}
              onChange={(e) => setIsGift(e.target.checked)}
              className="w-4 h-4 accent-havenOrange rounded"
            />
            <span>Send This Order as a Gift 🎁</span>
          </label>

          {isGift && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs sm:text-sm">
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Recipient Name *"
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
              <input
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="Recipient Phone *"
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Sender Name *"
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery Address *"
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Gift Message (e.g. Happy Birthday! 🎉)"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
            </div>
          )}
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-bold">{subtotal} ETB</span>
          </div>
          {appliedVoucherETB > 0 && (
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Loyalty Voucher</span>
              <span>-{appliedVoucherETB} ETB</span>
            </div>
          )}
          {freeMealDiscount > 0 && freeMealClaimedItem && (
            <div className="flex justify-between text-havenOrangeDark font-bold">
              <span>FREE Meal Reward ({freeMealClaimedItem.name})</span>
              <span>-{freeMealDiscount} ETB</span>
            </div>
          )}
          <div className="flex justify-between text-base font-black text-royal pt-2 border-t border-slate-200">
            <span>Total</span>
            <span>{finalTotal} ETB</span>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => handleCheckout(false)}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-royal hover:bg-royalDark text-white font-black text-sm shadow cursor-pointer"
          >
            Place Order Now
          </button>
          <button
            type="button"
            onClick={() => handleCheckout(true)}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black text-sm shadow flex items-center justify-center gap-2 cursor-pointer"
          >
            <i className="fa-brands fa-whatsapp text-lg" />
            <span>Order via WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface AuthModalProps {
  open: boolean;
  currentUser: UserProfile;
  onClose: () => void;
  onSave: (name: string, phone: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, currentUser, onClose, onSave }) => {
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone);

  useEffect(() => {
    if (open) {
      setName(currentUser.name);
      setPhone(currentUser.phone);
    }
  }, [open, currentUser]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-black text-royal">Customer Account</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
        <p className="text-xs text-slate-600 mb-4">
          Sign in with your name & phone number to sync rewards, orders, and reviews across
          sessions.
        </p>
        <div className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number (e.g. 0915049444)"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="button"
            onClick={() => onSave(name.trim() || 'Guest Diner', phone.trim() || '0915049444')}
            className="w-full py-3 rounded-xl bg-royal hover:bg-royalDark text-white font-extrabold text-sm cursor-pointer"
          >
            Continue to Taste Haven
          </button>
        </div>
      </div>
    </div>
  );
};

interface FloatingWidgetsProps {
  qualifyingOrdersCount: number;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = ({ qualifyingOrdersCount }) => {
  const [aiOpen, setAiOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ sender: 'bot' | 'user'; text: string }[]>([
    {
      sender: 'bot',
      text: '“What are you craving today? 😋” Ask me for burgers, pizza, budget meals, combos, or loyalty info!',
    },
  ]);
  const msgEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiOpen]);

  const replyAssistant = (queryText: string): string => {
    const q = queryText.toLowerCase();
    if (q.includes('budget') || q.includes('cheap') || q.includes('under') || q.includes('450')) {
      return 'Great budget picks: Crispy Honey-Herb Chicken Burger (390 ETB), Golden French Fries & Fresh Lemonade (190 ETB), or Belgian Chocolate Lava Cake (260 ETB)!';
    }
    if (q.includes('pizza')) {
      return 'Try our Taste Haven Supreme Pizza (680 ETB) or Four Cheese & Truffle Pizza (720 ETB) — customize size, crust, and cheese right from the menu! 🍕';
    }
    if (q.includes('reward') || q.includes('free') || q.includes('10')) {
      return `With our Buy 10 Meals, Get 1 FREE! program, you currently have ${qualifyingOrdersCount}/10 qualifying meals completed.`;
    }
    if (q.includes('manager') || q.includes('whatsapp') || q.includes('contact')) {
      return 'Our Founder & General Manager is Khaliil Muhumed Abdulahi. Reach us anytime on WhatsApp at 0915049444!';
    }
    return 'I recommend the Haven Royal Smash Burger (420 ETB) paired with Golden French Fries & Fresh Lemonade (190 ETB). Want something spicy, cheesy, or under a specific budget? 😋';
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    soundEngine.playMessage();
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text },
      { sender: 'bot', text: replyAssistant(text) },
    ]);
    setInput('');
  };

  return (
    <>
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Taste Haven on WhatsApp"
        className="fixed safe-floating-wa z-50 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-2xl flex items-center justify-center text-3xl active:scale-95 transition"
      >
        <i className="fa-brands fa-whatsapp" />
      </a>

      <div
        className="fixed bottom-24 right-5 z-50"
        style={{
          bottom: 'calc(5.75rem + var(--safe-bottom))',
          right: 'calc(1.25rem + var(--safe-right))',
        }}
      >
        {aiOpen && (
          <div className="mb-3 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border-2 border-royal/20 overflow-hidden">
            <div className="bg-royal text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">🍽️</span>
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-havenOrangeLight">
                    Taste Haven Assistant
                  </div>
                  <div className="text-xs font-semibold">What are you craving today? 😋</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClose();
                  setAiOpen(false);
                }}
                className="text-white/80 hover:text-white text-lg px-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-3.5 h-60 overflow-y-auto space-y-2.5 text-xs bg-slate-50">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={
                    m.sender === 'user'
                      ? 'bg-royal text-white rounded-2xl p-3 ml-auto max-w-[85%]'
                      : 'bg-white border border-slate-200 rounded-2xl p-3 text-slate-700 shadow-sm max-w-[90%]'
                  }
                >
                  {m.text}
                </div>
              ))}
              <div ref={msgEndRef} />
            </div>
            <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder="Ask about meals, prices, combos..."
                className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-royal"
              />
              <button
                type="button"
                onClick={handleSend}
                className="px-3.5 py-2 rounded-xl bg-havenOrange hover:bg-havenOrangeDark text-white text-xs font-bold cursor-pointer"
              >
                Send
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() =>
            setAiOpen((prev) => {
              if (prev) soundEngine.playClose();
              return !prev;
            })
          }
          className="ml-auto flex items-center gap-2 bg-royal hover:bg-royalDark text-white font-extrabold text-xs px-4 py-3 rounded-full shadow-xl border-2 border-white cursor-pointer"
        >
          <span>🍽️</span>
          <span>What are you craving today? 😋</span>
        </button>
      </div>
    </>
  );
};
