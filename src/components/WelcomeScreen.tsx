import React, { useState } from 'react';
import { soundEngine } from '../utils/soundEngine';
import { TasteHavenLogo } from './TasteHavenLogo';

interface WelcomeScreenProps {
  visible: boolean;
  onClose: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ visible, onClose }) => {
  const [clicks, setClicks] = useState(0);
  const [wiggleKey, setWiggleKey] = useState(0);
  const [closing, setClosing] = useState(false);

  if (!visible) return null;

  const triggerClose = (playCloseSound = false) => {
    if (playCloseSound) {
      soundEngine.playClose();
    }
    sessionStorage.setItem('tasteHavenWelcomeSeen', 'true');
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      setClicks(0);
      onClose();
    }, 650);
  };

  const handleLetsTaste = () => {
    const next = clicks + 1;
    soundEngine.playTease(next);
    setClicks(next);
    setWiggleKey((k) => k + 1);
    if (next >= 3) {
      setTimeout(() => triggerClose(false), 1450);
    }
  };

  let promptLabel = 'Are you ready to taste something delicious? 😋';
  let jokeText = 'Tap “LET’S TASTE 😋” below to begin! 🎉';

  if (clicks === 1) {
    jokeText = '“Ohhh! You really want to taste it? 😂”';
  } else if (clicks === 2) {
    jokeText = '“Wait a minute! Your stomach is getting impatient! 🤣🍔”';
  } else if (clicks >= 3) {
    promptLabel = 'FINAL SURPRISE 🎉';
    jokeText = '“JUST JOKING! 😁 Welcome to Taste Haven!”';
  }

  return (
    <div
      className={`fixed inset-0 z-[90] flex flex-col justify-between bg-gradient-to-br from-royal via-royalDark to-[#071847] text-white overflow-y-auto safe-top-pad safe-bottom-pad px-4 sm:px-6 transition-all duration-700 ${
        closing ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
    >
      <div className="w-full max-w-xl mx-auto flex items-center justify-between pt-2">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase bg-white/10 border border-white/15 px-3 py-1.5 rounded-full backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-havenOrange animate-ping" />
          Taste Haven Experience
        </span>
        <button
          type="button"
          onClick={() => triggerClose(true)}
          className="text-xs text-blue-200 hover:text-white underline underline-offset-4 transition py-1 px-2 rounded-lg cursor-pointer"
        >
          Skip to Menu →
        </button>
      </div>

      <div className="w-full max-w-xl mx-auto my-auto py-4">
        <div
          key={wiggleKey}
          className={`relative bg-white text-slate-900 rounded-3xl shadow-2xl border-4 border-havenOrange/30 p-6 sm:p-9 text-center overflow-hidden ${
            wiggleKey > 0 ? 'animate-tease' : ''
          }`}
        >
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-royal via-havenOrange to-royal" />

          <div className="flex justify-center mb-4">
            <div className="bg-white px-5 py-3 rounded-2xl shadow-md border-2 border-royal/20 animate-float">
              <TasteHavenLogo
                className="h-16 sm:h-20 w-auto object-contain mx-auto"
                alt="Taste Haven Official Logo — Where Every Bite Feels Special."
              />
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-royal uppercase">
            WELCOME TO TASTE HAVEN!
          </h1>
          <p className="mt-1.5 text-base sm:text-lg font-semibold text-havenOrange italic">
            “Where Every Bite Feels Special.”
          </p>

          <div className="mt-6 min-h-[110px] flex flex-col items-center justify-center rounded-2xl bg-gradient-to-r from-blue-50 via-orange-50 to-blue-50 border border-orange-200/80 p-4 transition-all duration-300">
            <p className="text-xs font-bold uppercase tracking-widest text-royal/70 mb-1">
              {promptLabel}
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-slate-800 leading-snug">
              {jokeText}
            </p>
            <div className="flex items-center gap-2 mt-3" aria-label="Tease progress">
              {[1, 2, 3].map((dot) => (
                <span
                  key={dot}
                  className={
                    dot <= clicks
                      ? 'w-3.5 h-3.5 rounded-full bg-havenOrange scale-110 transition-all duration-300'
                      : 'w-3 h-3 rounded-full bg-slate-300 transition-all duration-300'
                  }
                />
              ))}
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              disabled={clicks >= 3}
              onClick={handleLetsTaste}
              className="w-full sm:w-auto min-w-[240px] px-8 py-4 rounded-2xl bg-gradient-to-b from-havenOrange to-havenOrangeDark hover:from-havenOrangeLight hover:to-havenOrange text-white font-black text-lg sm:text-xl tracking-wide shadow-[0_10px_25px_-5px_rgba(249,115,22,0.65)] active:scale-95 transition-all duration-200 cursor-pointer select-none disabled:opacity-80"
            >
              {clicks >= 3 ? 'Opening Taste Haven... 🎉' : 'LET’S TASTE 😋'}
            </button>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3 text-xl sm:text-2xl select-none">
            <span className="hover:scale-125 transition">😂</span>
            <span className="hover:scale-125 transition">😎</span>
            <span className="hover:scale-125 transition">🎉</span>
            <span className="hover:scale-125 transition">❤️</span>
            <span className="hover:scale-125 transition">🍔</span>
            <span className="hover:scale-125 transition">🍕</span>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-blue-200/80 pb-1">
        Founder & GM: <span className="font-semibold text-white">Khaliil Muhumed Abdulahi</span> • Direct WhatsApp:{' '}
        <span className="font-semibold text-havenOrangeLight">0915049444</span>
      </div>
    </div>
  );
};

interface LogoScreenModalProps {
  open: boolean;
  onClose: () => void;
}

export const LogoScreenModal: React.FC<LogoScreenModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] bg-gradient-to-br from-royal via-royalDark to-[#071847] text-white flex flex-col items-center justify-center p-6 safe-top-pad safe-bottom-pad">
      <div className="w-full max-w-xl bg-white text-slate-900 rounded-3xl p-6 sm:p-10 text-center shadow-2xl border-4 border-havenOrange/40">
        <span className="text-xs font-black uppercase tracking-widest text-havenOrange">
          Official Brand Identity
        </span>
        <div className="mt-5 mb-6 bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-center shadow-sm">
          <TasteHavenLogo
            className="max-h-32 sm:max-h-40 w-auto object-contain animate-float"
            alt="Taste Haven Official Logo Screen"
          />
        </div>
        <h3 className="text-2xl sm:text-3xl font-black text-royal">TASTE HAVEN</h3>
        <p className="text-havenOrange font-bold italic mt-1">“Where Every Bite Feels Special.”</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClose();
              onClose();
            }}
            className="px-6 py-3 rounded-2xl bg-havenOrange hover:bg-havenOrangeDark text-white font-black text-sm cursor-pointer"
          >
            Continue to Website
          </button>
        </div>
      </div>
    </div>
  );
};
