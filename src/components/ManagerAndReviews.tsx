import React, { useState } from 'react';
import { buildWhatsAppUrl } from '../data/tasteHavenData';
import { MenuItem, ReviewItem, UserProfile } from '../types';
import { TasteHavenLogo } from './TasteHavenLogo';

interface ManagerAndReviewsProps {
  managerTitle: string;
  contactManagerLabel: string;
  reviews: ReviewItem[];
  menu: MenuItem[];
  currentUser: UserProfile;
  onAddReview: (review: Omit<ReviewItem, 'id' | 'hidden'>) => void;
  onWarnToast: (msg: string) => void;
}

export const ManagerAndReviews: React.FC<ManagerAndReviewsProps> = ({
  managerTitle,
  contactManagerLabel,
  reviews,
  menu,
  currentUser,
  onAddReview,
  onWarnToast,
}) => {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [author, setAuthor] = useState('');
  const [mealName, setMealName] = useState(menu[0]?.name || 'Haven Royal Smash Burger');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  const visibleReviews = reviews.filter((r) => !r.hidden);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhoto(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!comment.trim()) {
      onWarnToast('Please write a short review before publishing.');
      return;
    }
    onAddReview({
      author: author.trim() || currentUser.name,
      mealName,
      rating,
      comment: comment.trim(),
      photo,
    });
    setAuthor('');
    setComment('');
    setPhoto(null);
    setRating(5);
    setReviewOpen(false);
  };

  return (
    <>
      {/* Manager's Office */}
      <section
        id="manager-office"
        className="bg-gradient-to-br from-slate-100 via-white to-blue-50 border-y border-slate-200 py-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest bg-royal/10 text-royal px-4 py-1.5 rounded-full">
              <i className="fa-solid fa-building-columns text-havenOrange" />
              Executive Management Office
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-royal mt-3">{managerTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Leadership dedicated to quality, hospitality, and memorable dining.
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl border border-blue-100 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative overflow-hidden">
            <div className="hidden sm:block absolute -top-20 -right-20 w-64 h-64 rounded-full bg-havenOrange/10 pointer-events-none" />
            <div className="hidden sm:block absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-royal/10 pointer-events-none" />

            <div className="lg:col-span-5 flex flex-col items-center text-center relative z-10">
              <div className="w-full max-w-sm bg-gradient-to-b from-blue-50/80 to-white border-2 border-royal/15 rounded-3xl p-4 sm:p-5 shadow-lg">
                <div className="relative rounded-2xl overflow-hidden border-4 border-havenOrange shadow-md aspect-square bg-slate-100">
                  <img
                    src="/WhatsApp Image 2026-12-17 at 10.06.30 AM (1).jpeg"
                    alt="Khaliil Muhumed Abdulahi — Founder & General Manager at Taste Haven"
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://placehold.co/400x400/123DA6/FFFFFF?text=Khaliil+Muhumed+Abdulahi';
                    }}
                  />
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-col items-center">
                  <TasteHavenLogo className="h-11 w-auto object-contain mb-2" />
                  <span className="text-xs font-bold uppercase tracking-wider text-royal">
                    Founder & General Manager
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5 relative z-10 text-center lg:text-left">
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-havenOrange">
                  MEET OUR MANAGER
                </span>
                <h3 className="text-2xl sm:text-4xl font-black text-royal mt-1">
                  Khaliil Muhumed Abdulahi
                </h3>
                <p className="text-base sm:text-lg font-bold text-slate-700 mt-0.5">
                  Founder & General Manager
                </p>
              </div>

              <blockquote className="bg-slate-50 border-l-4 border-havenOrange rounded-2xl p-5 sm:p-6 text-slate-700 text-base sm:text-lg leading-relaxed shadow-sm">
                “Welcome to Taste Haven, where every bite feels special. My mission is to provide
                delicious food, excellent service, and an unforgettable dining experience for every
                customer.”
              </blockquote>

              <div className="pt-1">
                <p className="text-sm font-semibold text-slate-500">Best Regards,</p>
                <p className="font-signature text-3xl sm:text-4xl font-bold text-royal mt-0.5">
                  Khaliil Muhumed Abdulahi
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-b from-havenOrange to-havenOrangeDark hover:from-havenOrangeLight hover:to-havenOrange text-white font-black text-sm sm:text-base tracking-wide shadow-lg shadow-orange-500/30 active:scale-95 transition"
                >
                  <i className="fa-brands fa-whatsapp text-xl" />
                  <span>{contactManagerLabel}</span>
                </a>
                <span className="text-xs text-slate-500 font-medium">
                  Direct Line: <strong className="text-royal">0915049444</strong> (+251915049444)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section id="reviews-section" className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-havenOrange">
              Verified Diners
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-royal">Customer Reviews ❤️</h2>
            <p className="text-sm text-slate-600">
              Rated 1–5 stars by customers who completed orders at Taste Haven.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMealName(menu[0]?.name || '');
              setReviewOpen(true);
            }}
            className="px-5 py-3 rounded-2xl bg-royal hover:bg-royalDark text-white font-bold text-sm shadow cursor-pointer self-start md:self-auto"
          >
            + Write a Meal Review
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-havenOrange text-sm">
                    {'★'.repeat(rev.rating)}
                    {'☆'.repeat(5 - rev.rating)}
                  </span>
                  <span className="text-[11px] font-bold bg-blue-50 text-royal px-2.5 py-0.5 rounded-full">
                    {rev.mealName}
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-3 leading-relaxed">“{rev.comment}”</p>
                {rev.photo && (
                  <img
                    src={rev.photo}
                    alt="Review meal photo"
                    className="mt-3 w-full h-36 object-cover rounded-2xl"
                  />
                )}
              </div>
              <p className="text-xs font-extrabold text-royal mt-4">— {rev.author}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Write Review Modal */}
      {reviewOpen && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-royal">Rate Your Meal ❤️</h3>
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl px-2 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
              <select
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
              >
                {menu.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Rating (1 to 5 Stars)
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                  <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                  <option value={3}>⭐⭐⭐ (3 Stars)</option>
                  <option value={2}>⭐⭐ (2 Stars)</option>
                  <option value={1}>⭐ (1 Star)</option>
                </select>
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
              />
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Food Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="w-full text-xs text-slate-500"
                />
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-3 rounded-xl bg-havenOrange hover:bg-havenOrangeDark text-white font-black cursor-pointer"
              >
                Publish Review
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
