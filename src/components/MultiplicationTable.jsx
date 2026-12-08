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
    <div className="w-full flex flex-col gap-5 max-w-6xl mx-auto">
      {/* Top Filter Buttons Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 backdrop-blur-md p-3.5 rounded-2xl shadow-sm border border-amber-100">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              playClickSound();
              setFilterNum(0);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-sm transition-all duration-200 ${
              filterNum === 0
                ? 'bg-amber-500 text-white shadow-md shadow-amber-200 scale-105'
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
              className={`w-9 h-9 rounded-xl font-bold text-sm transition-all duration-200 ${
                filterNum === num
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-200 scale-105'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playClickSound();
              setViewMode(viewMode === 'stair' ? 'grid' : 'stair');
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors"
          >
            {viewMode === 'stair' ? '方阵' : '阶梯'}
          </button>
          <button
            onClick={() => {
              playClickSound();
              setShowDivision(!showDivision);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              showDivision
                ? 'bg-emerald-500 text-white shadow-sm'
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
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            重置
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Table Canvas (Cols 1-8) */}
        <div className="lg:col-span-8 bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-3xl shadow-md border border-amber-100 overflow-x-auto">
          <div className="flex flex-col gap-2 min-w-[560px]">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((row) => {
              if (filterNum !== 0 && filterNum !== row) return null;
              return (
                <div key={row} className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((col) => {
                    if (viewMode === 'stair' && col > row) {
                      return <div key={col} className="w-14 h-9" />;
                    }

                    const isSelected = selectedCell.r === row && selectedCell.c === col;
                    const isRelatedRow = selectedCell.r === row;
                    const isRelatedCol = selectedCell.c === col;
                    const p = row * col;

                    return (
                      <button
                        key={col}
                        onClick={() => handleCellClick(row, col)}
                        className={`w-14 h-9 text-xs sm:text-xs rounded-lg font-bold transition-all duration-150 flex items-center justify-center border ${
                          isSelected
                            ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-105 z-10'
                            : isRelatedRow || isRelatedCol
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-amber-50/70 text-slate-700 border-amber-100/80 hover:bg-amber-100 hover:border-amber-300'
                        }`}
                      >
                        {col}×{row}={p}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Feedback & Character Stage (Cols 9-12) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Active Formula Card with character */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 p-5 rounded-3xl border border-amber-200/80 shadow-md relative overflow-hidden">
            {/* Wisdom Old Companion */}
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-2">
                <div className="text-2xl sm:text-3xl font-extrabold text-amber-900 tracking-wider">
                  {r} × {c} = {product}
                </div>
                {r !== c && (
                  <div className="text-base font-semibold text-amber-700/80">
                    {c} × {r} = {product}
                  </div>
                )}
              </div>

              {/* Character: 智慧老人 */}
              <motion.div
                layoutId="smart-old-man"
                transition={{ duration: 2, ease: [0.42, 0, 0.58, 1] }}
                className="w-20 h-24 relative flex items-center justify-center shrink-0"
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
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={speakChant}
                className="px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-base shadow-sm hover:shadow transition-all flex items-center gap-1.5"
              >
                <span>🗣️</span>
                <span>{chant}</span>
              </button>
            </div>

            {/* Division Interactivity Feedback */}
            {showDivision && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 pt-3.5 border-t border-amber-200/80 flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-extrabold text-sm">
                    {product} ÷ {r} = {c}
                  </div>
                  {r !== c && (
                    <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-extrabold text-sm">
                      {product} ÷ {c} = {r}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Visual Dot Matrix Array (r rows × c cols) */}
            <div className="mt-4 pt-3 border-t border-amber-200/60">
              <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto p-2 bg-white/70 rounded-2xl border border-amber-100">
                {Array.from({ length: r }).map((_, rowIndex) => (
                  <div key={rowIndex} className="flex items-center gap-1.5 justify-center">
                    {Array.from({ length: c }).map((_, colIndex) => (
                      <motion.div
                        key={colIndex}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: (rowIndex * c + colIndex) * 0.008 }}
                        className="w-3.5 h-3.5 rounded-full bg-amber-400 border border-amber-500 shadow-xs"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Student Companions: 笑笑 & 淘气 */}
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-3xl border border-amber-100 flex items-center justify-around shadow-sm">
            <div className="flex flex-col items-center">
              <img
                src={ASSETS.GIRL_STAND}
                alt=""
                referrerPolicy="no-referrer"
                className="h-20 object-contain drop-shadow"
              />
            </div>
            <div className="flex flex-col items-center">
              <img
                src={ASSETS.BOY_STAND}
                alt=""
                referrerPolicy="no-referrer"
                className="h-20 object-contain drop-shadow"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Page Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          disabled
          className="px-6 py-2.5 rounded-2xl font-bold text-sm bg-slate-100 text-slate-300 cursor-not-allowed"
        >
          上一页
        </button>
        <button
          onClick={onNextPage}
          className="px-7 py-2.5 rounded-2xl font-bold text-base bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all"
        >
          下一页
        </button>
      </div>
    </div>
  );
}
