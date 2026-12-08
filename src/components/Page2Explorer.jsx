import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import TenGridStrip from './TenGridStrip';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

export default function Page2Explorer() {
  const [multiplier, setMultiplier] = useState(4);
  const [isCompleted, setIsCompleted] = useState(false);

  const characterList = [
    { name: '淘气', asset: ASSETS.TAOQI, layoutId: 'character-taoqi' },
    { name: '笑笑', asset: ASSETS.XIAOXIAO, layoutId: 'character-xiaoxiao' },
    { name: '奇思', asset: ASSETS.QISI, layoutId: 'character-qisi' },
    { name: '妙想', asset: ASSETS.MIAOXIANG, layoutId: 'character-miaoxiang' },
    { name: '智慧老人', asset: ASSETS.OLD, layoutId: 'character-old' }
  ];

  const currentCharacter = characterList[(multiplier - 1) % characterList.length];

  const handleSelectMultiplier = (val) => {
    setMultiplier(val);
    sound.playChime();
  };

  const handlePrev = () => {
    if (multiplier > 1) {
      setMultiplier(multiplier - 1);
      sound.playChime();
    }
  };

  const handleNext = () => {
    if (multiplier < 9) {
      setMultiplier(multiplier + 1);
      sound.playChime();
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 py-2 px-2 md:px-6">
      {/* Top bar: Multiplier selector 1 to 9 */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1.5 md:gap-2">
          <button
            onClick={handlePrev}
            disabled={multiplier === 1}
            className="w-8 h-8 rounded-lg font-bold text-base bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-slate-100 text-slate-700 border border-slate-300 flex items-center justify-center transition-all"
          >
            -
          </button>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((val) => (
            <button
              key={val}
              onClick={() => handleSelectMultiplier(val)}
              className={`
                w-8 h-8 md:w-10 md:h-10 rounded-lg font-bold text-base md:text-lg transition-transform active:scale-95
                ${multiplier === val
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300'
                }
              `}
            >
              {val}
            </button>
          ))}
          <button
            onClick={handleNext}
            disabled={multiplier === 9}
            className="w-8 h-8 rounded-lg font-bold text-base bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-slate-100 text-slate-700 border border-slate-300 flex items-center justify-center transition-all"
          >
            +
          </button>
        </div>

        <button
          onClick={() => setIsCompleted(!isCompleted)}
          className={`
            px-4 py-1.5 rounded-lg font-bold text-sm transition-all
            ${isCompleted ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'}
          `}
        >
          {isCompleted ? '还原' : '补全'}
        </button>
      </div>

      {/* Main Canvas */}
      <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-6 min-h-[480px]">
        {/* Left: 10-grid array stack */}
        <div className="flex-1 flex flex-col items-center justify-center gap-1 w-full overflow-x-auto py-2">
          {Array.from({ length: multiplier }).map((_, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
            >
              <TenGridStrip
                isCompleted={isCompleted}
                highlightMissing={true}
                cellSize="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9"
                tokenSize="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7"
                rowIndex={idx}
              />
            </motion.div>
          ))}
        </div>

        {/* Right: Character and Dynamic Formulas */}
        <div className="flex flex-col items-center gap-5 w-full md:w-80 shrink-0">
          <SpeechBubble
            text={`${multiplier}个9比${multiplier * 10}少${multiplier}。`}
            variant="cyan"
            tail="bottom"
            className="text-center"
          />

          <div className="flex flex-col items-center gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200 w-full text-center">
            <div className="font-mono text-2xl md:text-3xl font-extrabold text-slate-900">
              <span>9×{multiplier}=</span>
              <span className="text-red-600">{multiplier * 10}</span>
              <span>-{multiplier}</span>
            </div>
            <div className="font-mono text-xl md:text-2xl font-bold text-blue-700">
              ={multiplier * 9}
            </div>
          </div>

          <div className="h-40 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentCharacter.asset}
                layoutId={currentCharacter.layoutId}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                src={currentCharacter.asset}
                alt=""
                className="w-24 h-40 object-contain drop-shadow-sm pointer-events-none"
              />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
