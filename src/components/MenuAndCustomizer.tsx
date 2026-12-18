import React, { useEffect, useState } from 'react';
import { RECOMMENDATION_RULES } from '../data/tasteHavenData';
import { CartItem, MenuCategory, MenuItem, ReviewItem } from '../types';

interface MenuSectionProps {
  menu: MenuItem[];
  reviews: ReviewItem[];
  cart: CartItem[];
  selectedCategory: MenuCategory;
  menuTitle: string;
  onSelectCategory: (cat: MenuCategory) => void;
  onAddQuick: (itemId: string) => void;
  onOpenCustomizer: (item: MenuItem) => void;
}

const CATEGORIES: { key: MenuCategory; label: string }[] = [
  { key: 'All', label: 'All' },
  { key: 'Burgers', label: '🍔 Burgers' },
  { key: 'Pizza', label: '🍕 Pizza' },
  { key: 'Sides & Drinks', label: '🍟 Sides & Drinks' },
  { key: 'Desserts', label: '🍰 Desserts' },
];

export const MenuSection: React.FC<MenuSectionProps> = ({
  menu,
  reviews,
  cart,
  selectedCategory,
  menuTitle,
  onSelectCategory,
  onAddQuick,
  onOpenCustomizer,
}) => {
  const filtered =
    selectedCategory === 'All' ? menu : menu.filter((m) => m.category === selectedCategory);

  const getRating = (mealName: string) => {
    const matching = reviews.filter((r) => !r.hidden && r.mealName === mealName);
    if (!matching.length) return { avg: '4.9', count: 12 };
    const sum = matching.reduce((acc, r) => acc + Number(r.rating || 5), 0);
    return { avg: (sum / matching.length).toFixed(1), count: matching.length };
  };

  const hasBurger = cart.some((c) => c.name.toLowerCase().includes('burger'));
  const recIds = hasBurger ? RECOMMENDATION_RULES.burger : RECOMMENDATION_RULES.default;
  const recommendations = recIds
    .map((id) => menu.find((m) => m.id === id))
    .filter((m): m is MenuItem => Boolean(m));

  return (
    <section id="menu-section" className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-havenOrange">
            Freshly Prepared
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-royal mt-1">{menuTitle}</h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Tap any dish to inspect ingredients, customize meals, read reviews, or add to cart.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => onSelectCategory(cat.key)}
              className={
                selectedCategory === cat.key
                  ? 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-royal text-white shadow cursor-pointer'
                  : 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white text-slate-700 hover:bg-blue-50 border border-slate-200 cursor-pointer'
              }
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => {
          const rating = getRating(item.name);
          return (
            <div
              key={item.id}
              className="food-card bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="food-img w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://placehold.co/600x400/123DA6/FFFFFF?text=Taste+Haven';
                    }}
                  />
                  <span className="absolute top-3 left-3 bg-white/95 text-royal text-xs font-extrabold px-3 py-1 rounded-full shadow">
                    {item.category}
                  </span>
                  <span className="absolute top-3 right-3 bg-slate-900/80 text-havenOrangeLight text-xs font-extrabold px-2.5 py-1 rounded-full">
                    ★ {rating.avg} ({rating.count})
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-black text-royal leading-snug">{item.name}</h3>
                    <span className="text-base font-black text-havenOrange shrink-0">
                      {item.price} ETB
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.ingredients}</p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center gap-2.5">
                {item.customizableType && (
                  <button
                    type="button"
                    onClick={() => onOpenCustomizer(item)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-royal font-extrabold text-xs border border-royal/20 transition cursor-pointer"
                  >
                    Customize 🍕
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAddQuick(item.id)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-havenOrange hover:bg-havenOrangeDark text-white font-black text-xs shadow transition cursor-pointer"
                >
                  + Add to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Smart Food Recommendations */}
      <div className="mt-12 bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-royal flex items-center gap-2">
              <span>Complete Your Meal 😋</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {hasBurger
                ? 'Because you selected a burger: pair it with French Fries & Fresh Lemonade or Chocolate Cake!'
                : 'Popular pairings: Golden French Fries & Fresh Lemonade, Belgian Chocolate Lava Cake, and Supreme Pizza.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-50 text-royal px-3 py-1.5 rounded-full self-start sm:self-auto">
            <i className="fa-solid fa-wand-magic-sparkles text-havenOrange" /> Smart Pairing
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={rec.image}
                  alt={rec.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                  onError={(e) => {
                    e.currentTarget.src = 'https://placehold.co/120x120/123DA6/FFFFFF?text=Food';
                  }}
                />
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-black text-royal truncate">{rec.name}</h4>
                  <p className="text-xs font-bold text-havenOrange">{rec.price} ETB</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAddQuick(rec.id)}
                className="px-3 py-2 rounded-xl bg-havenOrange hover:bg-havenOrangeDark text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                + Add
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

interface CustomizerModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onConfirmAdd: (cartItem: CartItem) => void;
}

const PIZZA_TOPPINGS = [
  { label: 'Mushrooms (+50)', value: 'Mushrooms', add: 50 },
  { label: 'Black Olives (+50)', value: 'Olives', add: 50 },
  { label: 'Jalapeños (+50)', value: 'Jalapeños', add: 50 },
  { label: 'Sweet Corn (+50)', value: 'Sweet Corn', add: 50 },
];

export const CustomizerModal: React.FC<CustomizerModalProps> = ({
  item,
  onClose,
  onConfirmAdd,
}) => {
  const [protein, setProtein] = useState('Beef:0');
  const [extraCheese, setExtraCheese] = useState(false);
  const [extraSauce, setExtraSauce] = useState(false);
  const [lettuce, setLettuce] = useState(true);
  const [tomato, setTomato] = useState(true);
  const [pickles, setPickles] = useState(true);

  const [pizzaSize, setPizzaSize] = useState('Medium:0');
  const [pizzaCrust, setPizzaCrust] = useState('Classic Hand-Tossed:0');
  const [pizzaCheese, setPizzaCheese] = useState('Standard Mozzarella:0');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);

  useEffect(() => {
    setProtein('Beef:0');
    setExtraCheese(false);
    setExtraSauce(false);
    setLettuce(true);
    setTomato(true);
    setPickles(true);
    setPizzaSize('Medium:0');
    setPizzaCrust('Classic Hand-Tossed:0');
    setPizzaCheese('Standard Mozzarella:0');
    setSelectedToppings([]);
  }, [item]);

  if (!item) return null;

  let extra = 0;
  const parts: string[] = [];

  if (item.customizableType === 'burger') {
    const [prot, protAdd] = protein.split(':');
    extra += Number(protAdd || 0);
    parts.push(prot);
    if (extraCheese) {
      extra += 60;
      parts.push('Extra Cheese');
    }
    if (extraSauce) {
      extra += 30;
      parts.push('Extra Sauce');
    }
    if (lettuce) parts.push('Lettuce');
    if (tomato) parts.push('Tomato');
    if (pickles) parts.push('Pickles');
  } else {
    const [sz, szAdd] = pizzaSize.split(':');
    const [cr, crAdd] = pizzaCrust.split(':');
    const [ch, chAdd] = pizzaCheese.split(':');
    extra += Number(szAdd || 0) + Number(crAdd || 0) + Number(chAdd || 0);
    parts.push(sz, cr, ch);
    selectedToppings.forEach((top) => {
      extra += 50;
      parts.push(`+ ${top}`);
    });
  }

  const totalPrice = item.price + extra;

  const toggleTopping = (val: string) => {
    setSelectedToppings((prev) =>
      prev.includes(val) ? prev.filter((t) => t !== val) : [...prev, val]
    );
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <span className="text-xs font-extrabold uppercase text-havenOrange">
              {item.category} Customizer
            </span>
            <h3 className="text-xl font-black text-royal mt-0.5">{item.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-600 mt-3 bg-slate-50 p-3 rounded-xl">
          Ingredients: {item.ingredients}
        </p>

        <div className="mt-4 space-y-4 text-sm">
          {item.customizableType === 'burger' ? (
            <>
              <div>
                <label className="block text-xs font-extrabold uppercase text-royal mb-1.5">
                  Protein Choice
                </label>
                <select
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="Beef:0">Beef (+0 ETB)</option>
                  <option value="Chicken:0">Chicken (+0 ETB)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs font-bold text-slate-700">
                <label className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extraCheese}
                    onChange={(e) => setExtraCheese(e.target.checked)}
                    className="accent-havenOrange"
                  />
                  <span>Extra Cheese (+60 ETB)</span>
                </label>
                <label className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extraSauce}
                    onChange={(e) => setExtraSauce(e.target.checked)}
                    className="accent-havenOrange"
                  />
                  <span>Extra Sauce (+30 ETB)</span>
                </label>
                <label className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lettuce}
                    onChange={(e) => setLettuce(e.target.checked)}
                    className="accent-havenOrange"
                  />
                  <span>Lettuce</span>
                </label>
                <label className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tomato}
                    onChange={(e) => setTomato(e.target.checked)}
                    className="accent-havenOrange"
                  />
                  <span>Tomato</span>
                </label>
                <label className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer col-span-2">
                  <input
                    type="checkbox"
                    checked={pickles}
                    onChange={(e) => setPickles(e.target.checked)}
                    className="accent-havenOrange"
                  />
                  <span>Pickles</span>
                </label>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-royal mb-1">
                    Size
                  </label>
                  <select
                    value={pizzaSize}
                    onChange={(e) => setPizzaSize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="Medium:0">Medium (+0 ETB)</option>
                    <option value="Large:160">Large (+160 ETB)</option>
                    <option value="Family:280">Family (+280 ETB)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-royal mb-1">
                    Crust
                  </label>
                  <select
                    value={pizzaCrust}
                    onChange={(e) => setPizzaCrust(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="Classic Hand-Tossed:0">Classic (+0 ETB)</option>
                    <option value="Stuffed Cheese Crust:110">Cheese Stuffed (+110 ETB)</option>
                    <option value="Thin Crispy:0">Thin Crispy (+0 ETB)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-royal mb-1">
                  Cheese Selection
                </label>
                <select
                  value={pizzaCheese}
                  onChange={(e) => setPizzaCheese(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="Standard Mozzarella:0">Mozzarella (+0 ETB)</option>
                  <option value="Double Mozzarella & Cheddar:80">Double Cheese (+80 ETB)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-royal mb-1.5">
                  Extra Toppings (+50 ETB each)
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-700">
                  {PIZZA_TOPPINGS.map((top) => (
                    <label
                      key={top.value}
                      className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedToppings.includes(top.value)}
                        onChange={() => toggleTopping(top.value)}
                        className="accent-havenOrange"
                      />
                      <span>{top.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-slate-500 block">Customized Price</span>
            <span className="text-2xl font-black text-havenOrange">{totalPrice} ETB</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onConfirmAdd({
                id: `${item.id}-${Date.now()}`,
                name: item.name,
                basePrice: item.price,
                unitPrice: totalPrice,
                qty: 1,
                customization: parts.join(', '),
              })
            }
            className="px-6 py-3 rounded-2xl bg-havenOrange hover:bg-havenOrangeDark text-white font-black text-sm shadow cursor-pointer"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};
