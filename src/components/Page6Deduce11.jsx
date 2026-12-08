import React, { useState } from 'react';
import { motion } from 'motion/react';
import DotArraySplit from './DotArraySplit';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

export default function Page6Deduce11() {
  // Preset splits for 11: [9, 2], [8, 3], [7, 4], [6, 5], [10, 1]
  const [splitAt, setSplitAt] = useState(9);
  const [showSteps, setShowSteps] = useState(false);
  const [method, setMethod] = useState('split'); // 'split' | 'tensMinus'

  const topRows = splitAt;
  const botRows = 11 - splitAt;

  const topProd = 9 * topRows;
  const botProd = 9 * botRows;
  const total = topProd + botProd; // 99

  const handleSelectSplit = (val) => {
    setSplitAt(val);
    setShowSteps(false);
    setMethod('split');
    sound.playChime();
  };

  const handleToggleSteps = () => {
    setShowSteps(!showSteps);
    sound.playChime();
  };

  const handleToggleMethod = (m) => {
    setMethod(m);
    sound.playChime();
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 py-2 px-2 md:px-6">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2">
          {[
            { top: 9, bot: 2, label: '9+2' },
            { top: 8, bot: 3, label: '8+3' },
            { top: 7, bot: 4, label: '7+4' },
            { top: 6, bot: 5, label: '6+5' },
            { top: 10, bot: 1, label: '10+1' }
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => handleSelectSplit(item.top)}
              className={`
                px-3.5 py-1.5 rounded-xl font-mono text-base font-bold transition-transform active:scale-95
                ${method === 'split' && splitAt === item.top
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
                }
              `}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleToggleMethod(method === 'split' ? 'tensMinus' : 'split')}
            className={`
              px-3.5 py-1.5 rounded-lg font-bold text-sm transition-all
              ${method === 'tensMinus'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
              }
            `}
          >
            {method === 'tensMinus' ? '口诀拆数' : '几十减几'}
          </button>

          {method === 'split' && (
            <button
              onClick={handleToggleSteps}
              className={`
                px-3.5 py-1.5 rounded-lg font-bold text-sm transition-all
                ${showSteps ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'}
              `}
            >
              {showSteps ? '收起' : '计算'}
            </button>
          )}
        </div>
      </div>

      {/* Main Deduction Stage */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-6 flex flex-col lg:flex-row items-center justify-between gap-6 min-h-[480px]">
        
        {/* Left: Dot Array for 11 Rows */}
        <div className="flex items-center justify-center">
          <DotArraySplit
            totalRows={11}
            cols={9}
            splitAt={splitAt}
            onSplitChange={handleSelectSplit}
          />
        </div>

        {/* Right: Formulas & Character (妙想) */}
        <div className="flex-1 flex flex-col items-center gap-5 w-full lg:max-w-md">
          
          {method === 'split' ? (
            <>
              <SpeechBubble
                text={`还可以拆成${topRows}个9和${botRows}个9。`}
                variant="cyan"
                tail="bottom"
                className="text-center"
              />

              <div className="flex flex-col items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 w-full shadow-inner font-mono">
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
                  <span>9×11=</span>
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
            </>
          ) : (
            <>
              <SpeechBubble
                text="11个9比110少11。"
                variant="yellow"
                tail="bottom"
                className="text-center"
              />

              <div className="flex flex-col items-center gap-3 p-5 bg-amber-50/50 rounded-2xl border border-amber-200 w-full shadow-inner font-mono text-center">
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900">
                  <span>9×11 = </span>
                  <span className="text-red-600">110</span>
                  <span> - </span>
                  <span className="text-amber-600">11</span>
                </div>
                <div className="text-2xl md:text-3xl font-extrabold text-blue-700">
                  = 99
                </div>
              </div>
            </>
          )}

          {/* Character 妙想 (girl-2.png) or 智慧老人 */}
          <motion.img
            layoutId="character-miaoxiang"
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            src={method === 'tensMinus' ? ASSETS.OLD : ASSETS.MIAOXIANG}
            alt=""
            className="w-24 h-40 object-contain drop-shadow-sm pointer-events-none"
          />

        </div>

      </div>
    </div>
  );
}
