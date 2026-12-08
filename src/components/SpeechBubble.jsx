import React from 'react';
import { motion } from 'motion/react';

export default function SpeechBubble({
  text,
  variant = 'cyan', // 'cyan' | 'white' | 'yellow'
  tail = 'right',
  highlight = null, // e.g. parts to color differently
  className = ''
}) {
  const isCyan = variant === 'cyan';
  const isYellow = variant === 'yellow';

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={`
        relative px-4 py-2 rounded-2xl text-base md:text-xl font-bold tracking-wide
        shadow-sm inline-flex items-center
        ${isCyan ? 'bg-[#99f3eb] text-slate-800 border-2 border-[#5ad5c7]' : ''}
        ${variant === 'white' ? 'bg-white text-slate-800 border-2 border-[#6ee7b7]' : ''}
        ${isYellow ? 'bg-amber-100 text-amber-950 border-2 border-amber-300' : ''}
        ${className}
      `}
    >
      <span>{text}</span>

      {/* Tail pointing right */}
      {tail === 'right' && (
        <span
          className={`
            absolute -right-3 top-1/2 -translate-y-1/2 w-0 h-0
            border-t-8 border-t-transparent
            border-b-8 border-b-transparent
            ${isCyan ? 'border-l-12 border-l-[#5ad5c7]' : ''}
            ${variant === 'white' ? 'border-l-12 border-l-[#6ee7b7]' : ''}
            ${isYellow ? 'border-l-12 border-l-amber-300' : ''}
          `}
        />
      )}

      {/* Tail pointing left */}
      {tail === 'left' && (
        <span
          className={`
            absolute -left-3 top-1/2 -translate-y-1/2 w-0 h-0
            border-t-8 border-t-transparent
            border-b-8 border-b-transparent
            ${isCyan ? 'border-r-12 border-r-[#5ad5c7]' : ''}
            ${variant === 'white' ? 'border-r-12 border-r-[#6ee7b7]' : ''}
            ${isYellow ? 'border-r-12 border-r-amber-300' : ''}
          `}
        />
      )}

      {/* Tail pointing bottom */}
      {tail === 'bottom' && (
        <span
          className={`
            absolute left-1/2 -bottom-3 -translate-x-1/2 w-0 h-0
            border-l-8 border-l-transparent
            border-r-8 border-r-transparent
            ${isCyan ? 'border-t-12 border-t-[#5ad5c7]' : ''}
            ${variant === 'white' ? 'border-t-12 border-t-[#6ee7b7]' : ''}
            ${isYellow ? 'border-t-12 border-t-amber-300' : ''}
          `}
        />
      )}
    </motion.div>
  );
}
