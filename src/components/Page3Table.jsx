import React, { useState } from 'react';
import { motion } from 'motion/react';
import TenGridStrip from './TenGridStrip';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

export default function Page3Table() {
  const [selectedRow, setSelectedRow] = useState(3);
  const [highlightMode, setHighlightMode] = useState('all'); // 'all' | 'tens' | 'minus' | 'result'

  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const handleRowClick = (num) => {
    setSelectedRow(num);
    sound.playChime();
  };

  const handleModeChange = (mode) => {
    setHighlightMode(mode);
    sound.playChime();
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 py-2 px-2 md:px-6">
      {/* Top Filter Buttons */}
      <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleModeChange('all')}
            className={`px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${
              highlightMode === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            全部
          </button>
          <button
            onClick={() => handleModeChange('tens')}
            className={`px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${
              highlightMode === 'tens'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
            }`}
          >
            整十数
          </button>
          <button
            onClick={() => handleModeChange('minus')}
            className={`px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${
              highlightMode === 'minus'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
            }`}
          >
            少几
          </button>
          <button
            onClick={() => handleModeChange('result')}
            className={`px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${
              highlightMode === 'result'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'
            }`}
          >
            积
          </button>
          <button
            onClick={() => handleModeChange('summary')}
            className={`px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${
              highlightMode === 'summary'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
            }`}
          >
            总结
          </button>
        </div>

        <div className="font-mono text-base font-bold text-slate-500">
          9 × n = 10n - n
        </div>
      </div>

      {/* Main Table Layout */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-6 flex flex-col lg:flex-row items-center justify-between gap-6 min-h-[480px]">
        
        {/* Left: 9 rows table */}
        <div className="flex-1 w-full flex flex-col gap-1.5">
          {rows.map((n) => {
            const isSelected = selectedRow === n;
            const tens = n * 10;
            const minus = n;
            const result = n * 9;

            return (
              <div
                key={n}
                onClick={() => handleRowClick(n)}
                className={`
                  flex items-center justify-between px-4 py-2 rounded-xl cursor-pointer font-mono text-base md:text-xl font-bold transition-all
                  ${isSelected
                    ? 'bg-blue-50 border-2 border-blue-500 shadow-xs scale-[1.01]'
                    : 'bg-slate-50 hover:bg-slate-100 border border-slate-200'
                  }
                `}
              >
                <div className="flex items-center gap-2 text-slate-800">
                  <span className="w-6 text-center text-slate-400 font-sans text-sm">{n}</span>
                  <span>9×{n}</span>
                  <span>=</span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`transition-colors ${
                      highlightMode === 'tens' || highlightMode === 'all'
                        ? 'text-red-600 font-extrabold text-lg md:text-2xl'
                        : 'text-slate-800'
                    }`}
                  >
                    {tens}
                  </span>
                  <span>-</span>
                  <span
                    className={`transition-colors ${
                      highlightMode === 'minus'
                        ? 'text-amber-600 font-extrabold text-lg md:text-2xl'
                        : 'text-slate-800'
                    }`}
                  >
                    {minus}
                  </span>
                  <span>=</span>
                  <span
                    className={`transition-colors ${
                      highlightMode === 'result'
                        ? 'text-blue-700 font-extrabold text-lg md:text-2xl'
                        : 'text-slate-900 font-extrabold'
                    }`}
                  >
                    {result}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected row inspection & Character */}
        <div className="w-full lg:w-80 flex flex-col items-center gap-4 shrink-0 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
          <SpeechBubble
            text={
              highlightMode === 'summary'
                ? '9乘几或几乘9，结果就是几十减几。'
                : `${selectedRow}个9比${selectedRow * 10}少${selectedRow}。`
            }
            variant={highlightMode === 'summary' ? 'yellow' : 'cyan'}
            tail="bottom"
            className="text-center font-bold"
          />

          {/* Mini Ten Grid for selectedRow */}
          <div className="flex flex-col gap-0.5 max-h-48 overflow-y-auto w-full items-center p-1 bg-white rounded-xl border border-slate-200 shadow-2xs">
            {Array.from({ length: selectedRow }).map((_, idx) => (
              <TenGridStrip
                key={idx}
                highlightMissing={true}
                cellSize="w-5 h-5 sm:w-6 sm:h-6"
                tokenSize="w-3.5 h-3.5 sm:w-4 sm:h-4"
                rowIndex={idx}
              />
            ))}
          </div>

          <div className="font-mono text-2xl font-extrabold text-slate-800 text-center">
            <span>9×{selectedRow} = </span>
            <span className="text-red-600">{selectedRow * 10}</span>
            <span>-{selectedRow} = </span>
            <span className="text-blue-700">{selectedRow * 9}</span>
          </div>

          <motion.img
            layoutId="character-old"
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            src={ASSETS.OLD}
            alt=""
            className="w-24 h-36 object-contain pointer-events-none drop-shadow-sm"
          />
        </div>

      </div>
    </div>
  );
}
