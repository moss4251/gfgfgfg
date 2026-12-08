import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Page1Intro from './components/Page1Intro';
import Page2Explorer from './components/Page2Explorer';
import Page3Table from './components/Page3Table';
import Page4Practice from './components/Page4Practice';
import PageQuestionIntro from './components/PageQuestionIntro';
import Page5Deduce10 from './components/Page5Deduce10';
import Page6Deduce11 from './components/Page6Deduce11';
import PageSpinnerGame from './components/PageSpinnerGame';
import { sound } from './utils/sound';

export default function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 8;

  const goToPage = (page) => {
    if (page === currentPage || page < 1 || page > totalPages) return;
    // Play turn sound with priority, zero lag
    sound.playTurn();
    setCurrentPage(page);
  };

  const handlePrev = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col justify-between p-2 md:p-6 select-none">
      
      {/* Main Page Content Area with 2s fade & shared element transitions */}
      <main className="flex-1 flex items-center justify-center w-full relative overflow-hidden py-2">
        <AnimatePresence mode="wait">
          {currentPage === 1 && (
            <motion.div
              key="page-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <Page1Intro />
            </motion.div>
          )}

          {currentPage === 2 && (
            <motion.div
              key="page-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <Page2Explorer />
            </motion.div>
          )}

          {currentPage === 3 && (
            <motion.div
              key="page-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <Page3Table />
            </motion.div>
          )}

          {currentPage === 4 && (
            <motion.div
              key="page-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <Page4Practice />
            </motion.div>
          )}

          {currentPage === 5 && (
            <motion.div
              key="page-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <PageQuestionIntro onGoToPage={goToPage} />
            </motion.div>
          )}

          {currentPage === 6 && (
            <motion.div
              key="page-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <Page5Deduce10 />
            </motion.div>
          )}

          {currentPage === 7 && (
            <motion.div
              key="page-7"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <Page6Deduce11 />
            </motion.div>
          )}

          {currentPage === 8 && (
            <motion.div
              key="page-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
            >
              <PageSpinnerGame />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Persistent Bottom Navigation Dock */}
      <footer className="w-full max-w-2xl mx-auto py-2 px-4 flex items-center justify-between gap-2 bg-white rounded-2xl border border-slate-200 shadow-sm mt-2">
        <button
          onClick={handlePrev}
          disabled={currentPage === 1}
          className="px-4 py-2 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-slate-100 text-slate-700 border border-slate-300 transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          上一页
        </button>

        <div className="flex items-center gap-1 md:gap-1.5 flex-wrap justify-center">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
            <button
              key={p}
              onClick={() => goToPage(p)}
              className={`
                w-8 h-8 md:w-9 md:h-9 rounded-xl font-bold text-sm transition-all active:scale-95 cursor-pointer
                ${currentPage === p
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }
              `}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="px-4 py-2 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-30 disabled:hover:bg-blue-600 text-white shadow-xs transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          下一页
        </button>
      </footer>

    </div>
  );
}
