import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ASSETS } from '../constants/assets';
import { playClickSound } from '../utils/sound';
import { getChant, speakChantWithClearOnset } from '../utils/chants';

export default function MultiplicationTable({ onPrevPage, onNextPage }) {
  const [selectedCell, setSelectedCell] = useState({ r: 6, c: 7 }); // Default 6 x 7
  const [filterNum, setFilterNum] = useState(0); // 0 = all
  const [viewMode, setViewMode] = useState('stair'); // 'stair' | 'grid'
  const [showDivision, setShowDivision] = useState(true);

  const r = selectedCell.r;
  const c = selectedCell.c;
  const product = r * c;
  const chant = getChant(r, c);

  const speakChant = () => {
    playClickSound();
    speakChantWithClearOnset(chant);
  };

  const handleCellClick = (row, col) => {
    playClickSound();
    setSelectedCell({ r: row, c: col });
  };

  return (
    <div className="w-full flex flex-col gap-3 sm:gap-5 max-w-6xl mx-auto px-1 sm:px-0">
      {/* Top Filter Buttons Bar - Mobile Optimized */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 backdrop-blur-md p-2 sm:p-3.5 rounded-2xl shadow-xs border border-amber-100">
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          <button
            onClick={() => {
              playClickSound();
              setFilterNum(0);
            }}
            className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 min-h-[32px] sm:min-h-[36px] flex items-center justify-center ${
              filterNum === 0
                ? 'bg-amber-500 text-white shadow-xs scale-105'
                : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
          >
            全部
          </button>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => {
                playClickSound();
                setFilterNum(num);
                setSelectedCell({ r: num, c: num });
              }}
              className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center ${
                filterNum === num
                  ? 'bg-amber-500 text-white shadow-xs scale-105'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => {
              playClickSound();
              setViewMode(viewMode === 'stair' ? 'grid' : 'stair');
            }}
            className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors min-h-[32px] flex items-center justify-center"
          >
            {viewMode === 'stair' ? '方阵' : '阶梯'}
          </button>
          <button
            onClick={() => {
              playClickSound();
              setShowDivision(!showDivision);
            }}
            className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-colors min-h-[32px] flex items-center justify-center ${
              showDivision
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
            }`}
          >
            ÷
          </button>
          <button
            onClick={() => {
              playClickSound();
              setSelectedCell({ r: 1, c: 1 });
              setFilterNum(0);
            }}
            className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors min-h-[32px] flex items-center justify-center"
          >
            重置
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">
        {/* Table Canvas (Cols 1-8) - Mobile full width fit */}
        <div className="lg:col-span-8 bg-white/95 backdrop-blur-md p-2 sm:p-5 rounded-2xl sm:rounded-3xl shadow-sm border border-amber-100 overflow-x-auto no-scrollbar flex justify-center">
          <div className="flex flex-col gap-1 sm:gap-2 mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((row) => {
              if (filterNum !== 0 && filterNum !== row) return null;
              return (
                <div key={row} className="flex items-center gap-0.5 sm:gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((col) => {
                    if (viewMode === 'stair' && col > row) {
                      return <div key={col} className="w-[32px] h-[32px] sm:w-14 sm:h-9" />;
                    }

                    const isSelected = selectedCell.r === row && selectedCell.c === col;
                    const isRelatedRow = selectedCell.r === row;
                    const isRelatedCol = selectedCell.c === col;
                    const p = row * col;

                    return (
                      <button
                        key={col}
                        onClick={() => handleCellClick(row, col)}
                        className={`w-[32px] h-[32px] sm:w-14 sm:h-9 rounded-md sm:rounded-lg font-bold transition-all duration-150 flex items-center justify-center border ${
                          isSelected
                            ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-105 z-10'
                            : isRelatedRow || isRelatedCol
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-amber-50/70 text-slate-700 border-amber-100/80 hover:bg-amber-100 hover:border-amber-300'
                        }`}
                      >
                        {/* Desktop view */}
                        <span className="hidden sm:inline text-xs">
                          {col}×{row}={p}
                        </span>
                        {/* Mobile compact view: 2 lines that fit perfectly without text truncation */}
                        <div className="sm:hidden flex flex-col items-center justify-center leading-none">
                          <span
                            className={`text-[7px] ${
                              isSelected ? 'text-amber-100' : 'text-amber-800/70'
                            }`}
                          >
                            {col}×{row}
                          </span>
                          <span className="text-[10px] font-extrabold">{p}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Feedback & Character Stage (Cols 9-12) */}
        <div className="lg:col-span-4 flex flex-col gap-3 sm:gap-4">
          {/* Active Formula Card with character */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-amber-200/80 shadow-sm relative overflow-hidden">
            {/* Wisdom Old Companion */}
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1 sm:gap-2">
                <div className="text-xl sm:text-3xl font-extrabold text-amber-900 tracking-wider font-mono">
                  {r} × {c} = {product}
                </div>
                {r !== c && (
                  <div className="text-sm sm:text-base font-semibold text-amber-700/80 font-mono">
                    {c} × {r} = {product}
                  </div>
                )}
              </div>

              {/* Character: 智慧老人 */}
              <motion.div
                layoutId="smart-old-man"
                transition={{ duration: 2, ease: [0.42, 0, 0.58, 1] }}
                className="w-16 h-20 sm:w-20 sm:h-24 relative flex items-center justify-center shrink-0"
              >
                <img
                  src={ASSETS.OLD}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="max-h-full object-contain filter drop-shadow-md"
                />
              </motion.div>
            </div>

            {/* Traditional Oral Chant Button */}
            <div className="mt-2.5 sm:mt-3 flex items-center gap-2">
              <button
                onClick={speakChant}
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm sm:text-base shadow-xs hover:shadow transition-all flex items-center gap-1.5 min-h-[40px]"
              >
                <span>🗣️</span>
                <span>{chant}</span>
              </button>
            </div>

            {/* Division Interactivity Feedback */}
            {showDivision && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 pt-2.5 sm:mt-4 sm:pt-3.5 border-t border-amber-200/80 flex flex-col gap-1.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg sm:rounded-xl text-emerald-800 font-extrabold text-xs sm:text-sm font-mono">
                    {product} ÷ {r} = {c}
                  </div>
                  {r !== c && (
                    <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg sm:rounded-xl text-emerald-800 font-extrabold text-xs sm:text-sm font-mono">
                      {product} ÷ {c} = {r}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Visual Dot Matrix Array (r rows × c cols) */}
            <div className="mt-3 pt-2.5 border-t border-amber-200/60">
              <div className="flex flex-col gap-1 sm:gap-1.5 max-h-28 sm:max-h-36 overflow-y-auto p-1.5 sm:p-2 bg-white/70 rounded-xl sm:rounded-2xl border border-amber-100">
                {Array.from({ length: r }).map((_, rowIndex) => (
                  <div key={rowIndex} className="flex items-center gap-1 sm:gap-1.5 justify-center">
                    {Array.from({ length: c }).map((_, colIndex) => (
                      <motion.div
                        key={colIndex}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: (rowIndex * c + colIndex) * 0.008 }}
                        className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full bg-amber-400 border border-amber-500 shadow-xs"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Student Companions: 笑笑 & 淘气 */}
          <div className="bg-white/80 backdrop-blur-sm p-2 sm:p-4 rounded-2xl sm:rounded-3xl border border-amber-100 flex items-center justify-around shadow-xs">
            <div className="flex flex-col items-center">
              <img
                src={ASSETS.GIRL_STAND}
                alt=""
                referrerPolicy="no-referrer"
                className="h-16 sm:h-20 object-contain drop-shadow"
              />
            </div>
            <div className="flex flex-col items-center">
              <img
                src={ASSETS.BOY_STAND}
                alt=""
                referrerPolicy="no-referrer"
                className="h-16 sm:h-20 object-contain drop-shadow"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Page Navigation Buttons - Thumb Ergonomics */}
      <div className="flex items-center justify-between pt-1 sm:pt-2">
        <button
          disabled
          className="px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm bg-slate-100 text-slate-300 cursor-not-allowed min-h-[44px]"
        >
          上一页
        </button>
        <button
          onClick={onNextPage}
          className="px-6 py-2 sm:px-7 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold text-sm sm:text-base bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all min-h-[44px]"
        >
          下一页
        </button>
      </div>
    </div>
  );
}
