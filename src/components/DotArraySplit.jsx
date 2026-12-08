import React from 'react';
import { motion } from 'motion/react';

export default function DotArraySplit({
  totalRows = 10,
  cols = 9,
  splitAt = 7, // top group has `splitAt` rows, bottom has `totalRows - splitAt`
  onSplitChange
}) {
  const topRows = splitAt;
  const bottomRows = totalRows - splitAt;

  return (
    <div className="flex items-center gap-4 select-none">
      {/* Dot Grid Container */}
      <div className="flex flex-col gap-2 p-1.5 bg-white rounded-xl">
        
        {/* Top Box (e.g. 7 rows of 9 dots) */}
        <div
          className="border-2 border-red-500 rounded-sm p-1.5 flex flex-col gap-1.5 transition-all duration-300 bg-red-50/20"
        >
          {Array.from({ length: topRows }).map((_, rIdx) => (
            <div key={`top-${rIdx}`} className="flex gap-1.5">
              {Array.from({ length: cols }).map((_, cIdx) => (
                <motion.div
                  key={`dot-top-${rIdx}-${cIdx}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2, delay: (rIdx * cols + cIdx) * 0.005 }}
                  className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full bg-[#00a8e8] border border-[#0077b6] shadow-xs hover:scale-110 transition-transform"
                />
              ))}
            </div>
          ))}
        </div>

        {/* Bottom Box (e.g. 3 rows of 9 dots) */}
        <div
          className="border-2 border-purple-500 rounded-sm p-1.5 flex flex-col gap-1.5 transition-all duration-300 bg-purple-50/20"
        >
          {Array.from({ length: bottomRows }).map((_, rIdx) => (
            <div key={`bottom-${rIdx}`} className="flex gap-1.5">
              {Array.from({ length: cols }).map((_, cIdx) => (
                <motion.div
                  key={`dot-bot-${rIdx}-${cIdx}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2, delay: (rIdx * cols + cIdx) * 0.005 }}
                  className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full bg-[#00a8e8] border border-[#0077b6] shadow-xs hover:scale-110 transition-transform"
                />
              ))}
            </div>
          ))}
        </div>

      </div>

      {/* Row Count Labels & Bracket Indicators */}
      <div className="flex flex-col justify-between h-full py-2 gap-4">
        {/* Top Group Label */}
        <div className="flex items-center gap-1.5">
          <span className="text-xl md:text-2xl font-extrabold text-blue-700">
            {topRows}个9
          </span>
        </div>

        {/* Split separator interactive line */}
        <div className="h-6 flex items-center">
          <span className="text-slate-300">───</span>
        </div>

        {/* Bottom Group Label */}
        <div className="flex items-center gap-1.5">
          <span className="text-xl md:text-2xl font-extrabold text-blue-700">
            {bottomRows}个9
          </span>
        </div>
      </div>
    </div>
  );
}
