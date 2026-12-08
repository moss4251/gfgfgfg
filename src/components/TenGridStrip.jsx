import React from 'react';
import { motion } from 'motion/react';

/**
 * TenGridStrip: renders a single 10-cell bar.
 * In 9's multiplication: 9 cells have yellow tokens, the 10th is empty (representing -1 from 10).
 */
export default function TenGridStrip({
  isCompleted = false,
  highlightMissing = false,
  interactive = false,
  onToggleMissing,
  cellSize = 'w-8 h-8 md:w-10 md:h-10',
  tokenSize = 'w-6 h-6 md:w-8 md:h-8',
  rowIndex = 0
}) {
  return (
    <div className="flex border-2 border-[#3b8dbd] bg-[#89ceee] rounded-xs shadow-xs overflow-hidden">
      {Array.from({ length: 10 }).map((_, colIndex) => {
        const isNinth = colIndex < 9;
        const isTenth = colIndex === 9;
        const showToken = isNinth || isCompleted;

        return (
          <div
            key={colIndex}
            onClick={() => {
              if (isTenth && interactive && onToggleMissing) {
                onToggleMissing(rowIndex);
              }
            }}
            className={`
              ${cellSize} flex items-center justify-center
              border-r last:border-r-0 border-[#3b8dbd]
              relative transition-colors duration-200
              ${isTenth ? (highlightMissing ? 'bg-amber-100/40 cursor-pointer' : 'bg-[#80caec]') : 'bg-[#89ceee]'}
            `}
          >
            {showToken ? (
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25, delay: colIndex * 0.02 }}
                className={`
                  ${tokenSize} rounded-full
                  ${isTenth && isCompleted ? 'bg-amber-200 border-2 border-dashed border-amber-600' : 'bg-[#fff04d] border border-[#d49a12] shadow-inner'}
                  flex items-center justify-center font-bold text-xs text-[#a16207]
                `}
              >
                {isTenth && isCompleted && (
                  <span className="text-[10px] text-amber-700 font-bold">+1</span>
                )}
              </motion.div>
            ) : isTenth && highlightMissing ? (
              <motion.div
                animate={{ scale: [0.85, 1, 0.85], opacity: [0.6, 1, 0.6] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-4 h-4 rounded-full border-2 border-dashed border-red-500/80 flex items-center justify-center"
              >
                <span className="text-[10px] text-red-600 font-bold leading-none">-1</span>
              </motion.div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
