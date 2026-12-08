import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import TenGridStrip from './TenGridStrip';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

export default function Page4Practice() {
  const [targetMultiplier, setTargetMultiplier] = useState(6);
  const [selectedTens, setSelectedTens] = useState(null);
  const [selectedMinus, setSelectedMinus] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);

  const correctTens = targetMultiplier * 10;
  const correctMinus = targetMultiplier;
  const correctResult = targetMultiplier * 9;

  const isTensCorrect = selectedTens === correctTens;
  const isMinusCorrect = selectedMinus === correctMinus;
  const isResultCorrect = selectedResult === correctResult;
  const isAllCorrect = isTensCorrect && isMinusCorrect && isResultCorrect;

  const handleSelectMultiplier = (num) => {
    setTargetMultiplier(num);
    setSelectedTens(null);
    setSelectedMinus(null);
    setSelectedResult(null);
    sound.playChime();
  };

  const handleNext = () => {
    const next = targetMultiplier < 9 ? targetMultiplier + 1 : 1;
    handleSelectMultiplier(next);
  };

  const handleTensClick = (val) => {
    setSelectedTens(val);
    if (val === correctTens) sound.playChime();
  };

  const handleMinusClick = (val) => {
    setSelectedMinus(val);
    if (val === correctMinus) sound.playChime();
  };

  const handleResultClick = (val) => {
    setSelectedResult(val);
    if (val === correctResult) sound.playChime();
  };

  const handleReset = () => {
    setSelectedTens(null);
    setSelectedMinus(null);
    setSelectedResult(null);
  };

  // Generate shuffled options
  const tensOptions = [
    (targetMultiplier - 1) * 10,
    targetMultiplier * 10,
    (targetMultiplier + 1) * 10
  ].filter(v => v > 0 && v <= 90).sort((a, b) => a - b);

  const minusOptions = [
    targetMultiplier - 1,
    targetMultiplier,
    targetMultiplier + 1
  ].filter(v => v > 0 && v <= 9).sort((a, b) => a - b);

  const resultOptions = [
    (targetMultiplier - 1) * 9,
    targetMultiplier * 9,
    (targetMultiplier + 1) * 9
  ].filter(v => v > 0 && v <= 81).sort((a, b) => a - b);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 py-2 px-2 md:px-6">
      {/* Top selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1.5 md:gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((val) => (
            <button
              key={val}
              onClick={() => handleSelectMultiplier(val)}
              className={`
                w-8 h-8 md:w-10 md:h-10 rounded-lg font-bold text-base md:text-lg transition-transform active:scale-95
                ${targetMultiplier === val
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
                }
              `}
            >
              {val}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="px-3.5 py-1.5 rounded-lg font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-all"
          >
            重置
          </button>
          <button
            onClick={handleNext}
            className="px-3.5 py-1.5 rounded-lg font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all"
          >
            下一个
          </button>
        </div>
      </div>

      {/* Main Deduction Board */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-8 min-h-[480px]">
        
        {/* Left Side: Equation and Selection Slots */}
        <div className="flex-1 w-full flex flex-col items-center gap-8">
          
          {/* Large Interactive Equation Slots */}
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 font-mono text-2xl md:text-4xl font-extrabold text-slate-800 p-4 md:p-6 bg-slate-50 rounded-2xl border border-slate-200 w-full shadow-inner">
            <span>9</span>
            <span>×</span>
            <span>{targetMultiplier}</span>
            <span>=</span>

            {/* Tens slot */}
            <div
              className={`
                min-w-16 h-14 md:h-16 px-3 rounded-xl border-2 flex items-center justify-center transition-all
                ${selectedTens === null
                  ? 'border-dashed border-red-300 bg-red-50/50 text-red-300'
                  : isTensCorrect
                    ? 'border-red-500 bg-red-50 text-red-600 font-extrabold shadow-xs'
                    : 'border-slate-400 bg-slate-100 text-slate-500 line-through'
                }
              `}
            >
              {selectedTens !== null ? selectedTens : '?'}
            </div>

            <span>-</span>

            {/* Minus slot */}
            <div
              className={`
                min-w-14 h-14 md:h-16 px-3 rounded-xl border-2 flex items-center justify-center transition-all
                ${selectedMinus === null
                  ? 'border-dashed border-amber-300 bg-amber-50/50 text-amber-300'
                  : isMinusCorrect
                    ? 'border-amber-500 bg-amber-50 text-amber-700 font-extrabold shadow-xs'
                    : 'border-slate-400 bg-slate-100 text-slate-500 line-through'
                }
              `}
            >
              {selectedMinus !== null ? selectedMinus : '?'}
            </div>

            <span>=</span>

            {/* Result slot */}
            <div
              className={`
                min-w-16 h-14 md:h-16 px-3 rounded-xl border-2 flex items-center justify-center transition-all
                ${selectedResult === null
                  ? 'border-dashed border-blue-300 bg-blue-50/50 text-blue-300'
                  : isResultCorrect
                    ? 'border-blue-500 bg-blue-50 text-blue-700 font-extrabold shadow-xs'
                    : 'border-slate-400 bg-slate-100 text-slate-500 line-through'
                }
              `}
            >
              {selectedResult !== null ? selectedResult : '?'}
            </div>
          </div>

          {/* Interactive Trays */}
          <div className="w-full flex flex-col gap-4">
            {/* Row 1: Tens choices */}
            <div className="flex items-center justify-center gap-3">
              {tensOptions.map((v) => (
                <button
                  key={v}
                  onClick={() => handleTensClick(v)}
                  className={`
                    px-5 py-2 rounded-xl font-mono text-xl md:text-2xl font-extrabold transition-all active:scale-95
                    ${selectedTens === v
                      ? (v === correctTens ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-300 text-slate-600')
                      : 'bg-white hover:bg-red-50 text-red-600 border-2 border-red-200 shadow-2xs'
                    }
                  `}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Row 2: Minus choices */}
            <div className="flex items-center justify-center gap-3">
              {minusOptions.map((v) => (
                <button
                  key={v}
                  onClick={() => handleMinusClick(v)}
                  className={`
                    px-5 py-2 rounded-xl font-mono text-xl md:text-2xl font-extrabold transition-all active:scale-95
                    ${selectedMinus === v
                      ? (v === correctMinus ? 'bg-amber-600 text-white shadow-xs' : 'bg-slate-300 text-slate-600')
                      : 'bg-white hover:bg-amber-50 text-amber-800 border-2 border-amber-200 shadow-2xs'
                    }
                  `}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Row 3: Result choices */}
            <div className="flex items-center justify-center gap-3">
              {resultOptions.map((v) => (
                <button
                  key={v}
                  onClick={() => handleResultClick(v)}
                  className={`
                    px-5 py-2 rounded-xl font-mono text-xl md:text-2xl font-extrabold transition-all active:scale-95
                    ${selectedResult === v
                      ? (v === correctResult ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-300 text-slate-600')
                      : 'bg-white hover:bg-blue-50 text-blue-700 border-2 border-blue-200 shadow-2xs'
                    }
                  `}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Ten-grid visual confirmation & Character */}
        <div className="w-full lg:w-80 flex flex-col items-center gap-4 shrink-0 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
          <SpeechBubble
            text={`${targetMultiplier}个9比${targetMultiplier * 10}少${targetMultiplier}。`}
            variant="cyan"
            tail="bottom"
            className="text-center"
          />

          {/* Ten-Grid Visual confirmation */}
          <div className="flex flex-col gap-0.5 max-h-48 overflow-y-auto w-full items-center p-1 bg-white rounded-xl border border-slate-200 shadow-2xs">
            {Array.from({ length: targetMultiplier }).map((_, idx) => (
              <TenGridStrip
                key={idx}
                highlightMissing={true}
                cellSize="w-5 h-5 sm:w-6 sm:h-6"
                tokenSize="w-3.5 h-3.5 sm:w-4 sm:h-4"
                rowIndex={idx}
              />
            ))}
          </div>

          <motion.img
            layoutId="character-miaoxiang"
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            src={ASSETS.MIAOXIANG}
            alt=""
            className="w-24 h-36 object-contain pointer-events-none drop-shadow-sm"
          />
        </div>

      </div>
    </div>
  );
}
