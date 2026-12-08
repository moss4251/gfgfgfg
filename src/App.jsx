import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import MultiplicationTable from './components/MultiplicationTable';
import MultiplicationQuiz from './components/MultiplicationQuiz';
import DivisionQuiz from './components/DivisionQuiz';
import ComprehensiveQuiz from './components/ComprehensiveQuiz';
import { ASSETS } from './constants/assets';
import { playTurnSound, toggleSound, isSoundEnabled, playClickSound } from './utils/sound';

const PAGES = [
  { id: 0, title: '九九乘法表', icon: ASSETS.OLD },
  { id: 1, title: '乘法测试', icon: ASSETS.BOY_STAND },
  { id: 2, title: '除法测试', icon: ASSETS.BOY_2 },
  { id: 3, title: '综合测试', icon: ASSETS.GIRL_2 },
];

export default function App() {
  const [currentPage, setCurrentPage] = useState(0);
  const [soundOn, setSoundOn] = useState(true);

  const switchPage = (targetIndex) => {
    if (targetIndex === currentPage) return;
    // Priority: turn.mp3 plays first without noticeable latency
    playTurnSound();
    setCurrentPage(targetIndex);
  };

  const handleNextPage = () => {
    if (currentPage < PAGES.length - 1) {
      switchPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      switchPage(currentPage - 1);
    }
  };

  const handleToggleSound = () => {
    playClickSound();
    const updated = toggleSound();
    setSoundOn(updated);
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-gradient-to-b from-amber-50/70 via-orange-50/40 to-amber-100/50 flex flex-col justify-between p-2 sm:p-5 text-slate-800 antialiased selection:bg-amber-200">
      {/* Top Bar with ONLY buttons and interactive controls - Mobile Optimized */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-1.5 sm:gap-4 pb-1.5 sm:pb-2">
        {/* Navigation Mode Buttons with horizontal scroll support on narrow phones */}
        <nav className="flex items-center gap-1 sm:gap-2 p-1 sm:p-1.5 bg-white/85 backdrop-blur-md rounded-xl sm:rounded-2xl shadow-xs border border-amber-100 overflow-x-auto no-scrollbar max-w-[calc(100vw-90px)] sm:max-w-none">
          {PAGES.map((page) => {
            const isActive = currentPage === page.id;
            return (
              <button
                key={page.id}
                onClick={() => switchPage(page.id)}
                className={`relative px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-colors duration-300 z-10 shrink-0 min-h-[36px] sm:min-h-[40px] flex items-center justify-center ${
                  isActive
                    ? 'text-white'
                    : 'text-amber-900 hover:text-amber-700 hover:bg-amber-50/60'
                }`}
              >
                {/* 跨页保留：平移与缓动慢快慢 (cubic-bezier 2s) */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-indicator"
                    transition={{
                      duration: 2,
                      ease: [0.42, 0, 0.58, 1], // 慢快慢
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg sm:rounded-xl shadow-sm -z-10"
                  />
                )}
                {page.title}
              </button>
            );
          })}
        </nav>

        {/* Companion Avatar & Sound Button (跨页保留与平移动画) */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Shared Companion Avatar (跨页保留展示) */}
          <motion.div
            layoutId="cross-page-companion-badge"
            transition={{
              duration: 2,
              ease: [0.42, 0, 0.58, 1], // 慢快慢
            }}
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-white shadow-xs border border-amber-200 p-0.5 sm:p-1 flex items-center justify-center shrink-0 overflow-hidden"
          >
            <img
              src={PAGES[currentPage].icon}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </motion.div>

          {/* Sound Toggle Button */}
          <button
            onClick={handleToggleSound}
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-white/80 hover:bg-white text-amber-900 border border-amber-200 shadow-xs flex items-center justify-center text-base sm:text-lg transition-transform active:scale-95 shrink-0"
          >
            {soundOn ? '🔔' : '🔇'}
          </button>
        </div>
      </header>

      {/* Main Page Area with 2s fade in / fade out transition */}
      <main className="w-full flex-1 flex flex-col justify-center items-center py-1 sm:py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 2, // 2s时间遵循淡入淡出效果
              ease: [0.42, 0, 0.58, 1], // 慢快慢
            }}
            className="w-full flex justify-center"
          >
            {currentPage === 0 && (
              <MultiplicationTable
                onPrevPage={handlePrevPage}
                onNextPage={handleNextPage}
              />
            )}
            {currentPage === 1 && (
              <MultiplicationQuiz
                onPrevPage={handlePrevPage}
                onNextPage={handleNextPage}
              />
            )}
            {currentPage === 2 && (
              <DivisionQuiz
                onPrevPage={handlePrevPage}
                onNextPage={handleNextPage}
              />
            )}
            {currentPage === 3 && (
              <ComprehensiveQuiz
                onPrevPage={handlePrevPage}
                onGoHome={() => switchPage(0)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Page Indicator dots (Interactive Feedback) */}
      <footer className="w-full max-w-6xl mx-auto flex items-center justify-center gap-1.5 sm:gap-2 pt-1 pb-safe">
        {PAGES.map((p) => (
          <button
            key={p.id}
            onClick={() => switchPage(p.id)}
            className={`transition-all duration-300 rounded-full ${
              currentPage === p.id
                ? 'w-6 h-2 sm:w-7 sm:h-2.5 bg-amber-500'
                : 'w-2 h-2 sm:w-2.5 sm:h-2.5 bg-amber-200 hover:bg-amber-300'
            }`}
          />
        ))}
      </footer>
    </div>
  );
}
