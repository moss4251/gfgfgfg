import React, { useState } from 'react';
import { motion } from 'motion/react';
import TenGridStrip from './TenGridStrip';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

export default function Page1Intro() {
  const [answered, setAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleSelect = (val) => {
    setSelectedOption(val);
    if (val === 3) {
      setAnswered(true);
      sound.playChime();
    }
  };

  const toggleComplete = () => {
    setIsCompleted(!isCompleted);
  };

  const resetAll = () => {
    setAnswered(false);
    setSelectedOption(null);
    setIsCompleted(false);
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 py-2 px-2 md:px-6">
      {/* Action controls */}
      <div className="flex items-center justify-end gap-3">
        <button
          onClick={toggleComplete}
          className={`
            px-4 py-1.5 rounded-lg font-bold text-sm transition-all
            ${isCompleted ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'}
          `}
        >
          {isCompleted ? '还原' : '补全'}
        </button>
        <button
          onClick={resetAll}
          className="px-4 py-1.5 rounded-lg font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-all"
        >
          重置
        </button>
      </div>

      {/* Main Scene matching the textbook image */}
      <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-8 flex flex-col gap-8 md:gap-10 min-h-[480px]">
        
        {/* ROW 1: 9 x 1 */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-8 shrink-0">
            <TenGridStrip isCompleted={isCompleted} highlightMissing={true} rowIndex={0} />
            <div className="font-mono text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>9×1=</span>
              <span className="text-red-600">10</span>
              <span>-1</span>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end lg:self-center">
            <SpeechBubble text="1个9比10少1。" variant="cyan" tail="right" />
            <motion.img
              layoutId="character-taoqi"
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              src={ASSETS.TAOQI}
              alt=""
              className="w-16 h-28 md:w-20 md:h-36 object-contain pointer-events-none drop-shadow-sm"
            />
          </div>
        </div>

        {/* ROW 2: 9 x 2 */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-8 shrink-0">
            <div className="flex flex-col gap-0.5">
              <TenGridStrip isCompleted={isCompleted} highlightMissing={true} rowIndex={1} />
              <TenGridStrip isCompleted={isCompleted} highlightMissing={true} rowIndex={2} />
            </div>
            <div className="font-mono text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>9×2=</span>
              <span className="text-red-600">20</span>
              <span>-2</span>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end lg:self-center">
            <SpeechBubble text="2个9比20少2。" variant="white" tail="right" />
            <motion.img
              layoutId="character-xiaoxiao"
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              src={ASSETS.XIAOXIAO}
              alt=""
              className="w-16 h-28 md:w-20 md:h-36 object-contain pointer-events-none drop-shadow-sm"
            />
          </div>
        </div>

        {/* ROW 3: 9 x 3 */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-8 shrink-0">
            <div className="flex flex-col gap-0.5">
              <TenGridStrip isCompleted={isCompleted} highlightMissing={true} rowIndex={3} />
              <TenGridStrip isCompleted={isCompleted} highlightMissing={true} rowIndex={4} />
              <TenGridStrip isCompleted={isCompleted} highlightMissing={true} rowIndex={5} />
            </div>

            {answered ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="font-mono text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2"
              >
                <span>9×3=</span>
                <span className="text-red-600">30</span>
                <span>-3</span>
              </motion.div>
            ) : (
              <div className="font-bold text-xl md:text-2xl flex items-center gap-1">
                <span className="text-blue-700">3个9比</span>
                <span className="text-red-600 font-extrabold">30</span>
                <span className="text-red-600">少几呢？</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 self-end lg:self-center">
            {answered ? (
              <SpeechBubble text="3个9比30少3。" variant="cyan" tail="right" />
            ) : (
              <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleSelect(num)}
                    className={`
                      w-9 h-9 md:w-11 md:h-11 rounded-lg font-bold text-lg transition-transform active:scale-95
                      ${selectedOption === num
                        ? (num === 3 ? 'bg-emerald-500 text-white shadow-sm' : 'bg-red-400 text-white')
                        : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs'
                      }
                    `}
                  >
                    {num}
                  </button>
                ))}
              </div>
            )}
            <motion.img
              layoutId="character-qisi"
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              src={ASSETS.QISI}
              alt=""
              className="w-16 h-28 md:w-20 md:h-36 object-contain pointer-events-none drop-shadow-sm"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
