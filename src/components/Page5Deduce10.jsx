import React, { useState } from 'react';
import { motion } from 'motion/react';
import DotArraySplit from './DotArraySplit';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

export default function Page5Deduce10() {
  // Preset splits for 10: [7, 3], [5, 5], [6, 4], [8, 2], [9, 1]
  const [splitAt, setSplitAt] = useState(7);
  const [showSteps, setShowSteps] = useState(false);

  const topRows = splitAt;
  const botRows = 10 - splitAt;

  const topProd = 9 * topRows;
  const botProd = 9 * botRows;
  const total = topProd + botProd; // 90

  const handleSelectSplit = (val) => {
    setSplitAt(val);
    setShowSteps(false);
    sound.playChime();
  };

  const handleToggleSteps = () => {
    setShowSteps(!showSteps);
    sound.playChime();
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 py-2 px-2 md:px-6">
      {/* Top Split Presets Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2">
          {[
            { top: 7, bot: 3, label: '7+3' },
            { top: 5, bot: 5, label: '5+5' },
            { top: 6, bot: 4, label: '6+4' },
            { top: 8, bot: 2, label: '8+2' },
            { top: 9, bot: 1, label: '9+1' }
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => handleSelectSplit(item.top)}
              className={`
                px-3.5 py-1.5 rounded-xl font-mono text-base font-bold transition-transform active:scale-95
                ${splitAt === item.top
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
                }
              `}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleToggleSteps}
          className={`
            px-4 py-1.5 rounded-lg font-bold text-sm transition-all
            ${showSteps ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'}
          `}
        >
          {showSteps ? '收起' : '计算'}
        </button>
      </div>

      {/* Main Deduction Stage */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-8 min-h-[480px]">
        
        {/* Left: Dot Array with Split */}
        <div className="flex items-center justify-center">
          <DotArraySplit
            totalRows={10}
            cols={9}
            splitAt={splitAt}
            onSplitChange={handleSelectSplit}
          />
        </div>

        {/* Right: Bracket, Formula, and Character (奇思) */}
        <div className="flex-1 flex flex-col items-center gap-6 w-full lg:max-w-md">
          
          <SpeechBubble
            text={`还可以拆成${topRows}个9和${botRows}个9。`}
            variant="cyan"
            tail="bottom"
            className="text-center"
          />

          {/* Formula directly matching textbook */}
          <div className="flex flex-col items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 w-full shadow-inner font-mono">
            
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>9×10=</span>
              <span>9×</span>
              <span className="inline-block px-2.5 py-0.5 rounded-lg border-2 border-red-500 bg-red-50 text-red-600">
                {topRows}
              </span>
              <span>+</span>
              <span>9×</span>
              <span className="inline-block px-2.5 py-0.5 rounded-lg border-2 border-purple-500 bg-purple-50 text-purple-700">
                {botRows}
              </span>
            </div>

            {showSteps && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-1.5 pt-2 border-t border-slate-200 w-full"
              >
                <div className="text-xl md:text-2xl font-bold text-slate-700 flex items-center gap-2">
                  <span>=</span>
                  <span className="text-red-600 font-extrabold">{topProd}</span>
                  <span>+</span>
                  <span className="text-purple-700 font-extrabold">{botProd}</span>
                </div>
                <div className="text-2xl md:text-3xl font-extrabold text-blue-700">
                  = {total}
                </div>
              </motion.div>
            )}
          </div>

          {/* Character 奇思 (boy-2.png) */}
          <motion.img
            layoutId="character-qisi"
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            src={ASSETS.QISI}
            alt=""
            className="w-24 h-40 object-contain drop-shadow-sm pointer-events-none"
          />

        </div>

      </div>
    </div>
  );
}
