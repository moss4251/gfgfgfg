import React, { useState } from 'react';
import { motion } from 'motion/react';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

export default function PageQuestionIntro({ onGoToPage }) {
  const [activeTarget, setActiveTarget] = useState(10); // 10 | 11
  const [guess10, setGuess10] = useState(null);
  const [guess11, setGuess11] = useState(null);

  const handleGuess10 = (val) => {
    setGuess10(val);
    if (val === 90) {
      sound.playChime();
    } else {
      sound.playWrong();
    }
  };

  const handleGuess11 = (val) => {
    setGuess11(val);
    if (val === 99) {
      sound.playChime();
    } else {
      sound.playWrong();
    }
  };

  const handleSelectTarget = (num) => {
    setActiveTarget(num);
    sound.playTick();
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 py-2 px-2 md:px-6">
      {/* Top interactive switcher */}
      <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSelectTarget(10)}
            className={`
              px-4 py-1.5 rounded-xl font-mono text-base font-bold transition-all active:scale-95 cursor-pointer
              ${activeTarget === 10
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
              }
            `}
          >
            9×10
          </button>
          <button
            onClick={() => handleSelectTarget(11)}
            className={`
              px-4 py-1.5 rounded-xl font-mono text-base font-bold transition-all active:scale-95 cursor-pointer
              ${activeTarget === 11
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
              }
            `}
          >
            9×11
          </button>
        </div>

        <button
          onClick={() => {
            setGuess10(null);
            setGuess11(null);
          }}
          className="px-4 py-1.5 rounded-lg font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-all cursor-pointer"
        >
          重置
        </button>
      </div>

      {/* Main Stage */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 md:p-8 flex flex-col gap-6 min-h-[480px] justify-between">
        
        {/* Top Dialogue Header with 智慧老人 */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6">
          <motion.img
            layoutId="character-old"
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            src={ASSETS.OLD}
            alt=""
            className="w-20 h-32 md:w-24 md:h-36 object-contain pointer-events-none drop-shadow-sm shrink-0"
          />
          <SpeechBubble
            text="你能根据学过的口诀推算出9×10、9×11的结果吗？和同伴交流你的想法。"
            variant="yellow"
            tail="left"
            className="max-w-xl leading-relaxed"
          />
        </div>

        {/* Center Interactive Preview Cards & Dot Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          
          {/* Card 1: 9 x 10 */}
          <div
            onClick={() => setActiveTarget(10)}
            className={`
              rounded-2xl p-5 flex flex-col items-center justify-between gap-4 border-2 transition-all cursor-pointer
              ${activeTarget === 10
                ? 'border-blue-500 bg-blue-50/40 shadow-xs'
                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
              }
            `}
          >
            {/* Dot preview (10 rows x 9 dots) */}
            <div className="flex flex-col gap-1 p-2 bg-white rounded-xl border border-slate-200">
              {Array.from({ length: 10 }).map((_, rIdx) => (
                <div key={rIdx} className="flex gap-1">
                  {Array.from({ length: 9 }).map((__, cIdx) => (
                    <span
                      key={cIdx}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        rIdx < 9 ? 'bg-[#00a8e8] border border-[#0077b6]' : 'bg-amber-400 border border-amber-600'
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="font-mono text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>9×10 =</span>
              <span
                className={`min-w-14 px-2 py-0.5 rounded-lg border-2 text-center ${
                  guess10 === 90
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : guess10 !== null
                      ? 'border-red-400 bg-red-50 text-red-600'
                      : 'border-dashed border-blue-400 bg-white text-blue-400'
                }`}
              >
                {guess10 !== null ? guess10 : '?'}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-center">
              {[81, 90, 99, 100].map((val) => (
                <button
                  key={val}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGuess10(val);
                  }}
                  className={`
                    px-3 py-1.5 rounded-lg font-mono font-bold text-base transition-all active:scale-95 cursor-pointer
                    ${guess10 === val
                      ? (val === 90 ? 'bg-emerald-600 text-white' : 'bg-red-500 text-white')
                      : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
                    }
                  `}
                >
                  {val}
                </button>
              ))}
              {onGoToPage && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onGoToPage(6);
                  }}
                  className="px-3.5 py-1.5 rounded-lg font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  去推算
                </button>
              )}
            </div>
          </div>

          {/* Card 2: 9 x 11 */}
          <div
            onClick={() => setActiveTarget(11)}
            className={`
              rounded-2xl p-5 flex flex-col items-center justify-between gap-4 border-2 transition-all cursor-pointer
              ${activeTarget === 11
                ? 'border-blue-500 bg-blue-50/40 shadow-xs'
                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
              }
            `}
          >
            {/* Dot preview (11 rows x 9 dots) */}
            <div className="flex flex-col gap-1 p-2 bg-white rounded-xl border border-slate-200">
              {Array.from({ length: 11 }).map((_, rIdx) => (
                <div key={rIdx} className="flex gap-1">
                  {Array.from({ length: 9 }).map((__, cIdx) => (
                    <span
                      key={cIdx}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        rIdx < 9 ? 'bg-[#00a8e8] border border-[#0077b6]' : 'bg-purple-400 border border-purple-600'
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="font-mono text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>9×11 =</span>
              <span
                className={`min-w-14 px-2 py-0.5 rounded-lg border-2 text-center ${
                  guess11 === 99
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : guess11 !== null
                      ? 'border-red-400 bg-red-50 text-red-600'
                      : 'border-dashed border-blue-400 bg-white text-blue-400'
                }`}
              >
                {guess11 !== null ? guess11 : '?'}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-center">
              {[89, 99, 100, 108].map((val) => (
                <button
                  key={val}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGuess11(val);
                  }}
                  className={`
                    px-3 py-1.5 rounded-lg font-mono font-bold text-base transition-all active:scale-95 cursor-pointer
                    ${guess11 === val
                      ? (val === 99 ? 'bg-emerald-600 text-white' : 'bg-red-500 text-white')
                      : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
                    }
                  `}
                >
                  {val}
                </button>
              ))}
              {onGoToPage && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onGoToPage(7);
                  }}
                  className="px-3.5 py-1.5 rounded-lg font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  去推算
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
