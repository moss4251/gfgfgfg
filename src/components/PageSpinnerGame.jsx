import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'motion/react';
import SpeechBubble from './SpeechBubble';
import { ASSETS } from '../constants/assets';
import { sound } from '../utils/sound';

const OUTER_NUMS = [3, 4, 5, 6, 7, 8, 9, 1, 2];
const INNER_BASE_NUMS = [9, 1, 2, 3, 4, 5, 6, 7, 8];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function createSectorPath(cx, cy, rInner, rOuter, startAngle, endAngle) {
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y}`,
    'Z'
  ].join(' ');
}

function generateOptions(a, b) {
  const correct = a * b;
  const candidates = new Set([correct]);
  const offsets = [-9, -3, -2, -1, 1, 2, 3, 9, 10, -10];
  let safety = 0;
  while (candidates.size < 4 && safety < 50) {
    safety++;
    const delta = offsets[Math.floor(Math.random() * offsets.length)];
    const val = correct + delta;
    if (val > 0 && val <= 81 && val !== correct) {
      candidates.add(val);
    }
  }
  while (candidates.size < 4) {
    const val = Math.floor(Math.random() * 81) + 1;
    if (val !== correct) candidates.add(val);
  }
  return Array.from(candidates).sort((x, y) => x - y);
}

export default function PageSpinnerGame() {
  // Wheel visual rotation degrees (cumulative so it always spins forward smoothly)
  const [innerSteps, setInnerSteps] = useState(0); // cumulative steps of 40deg
  const [pointerSteps, setPointerSteps] = useState(8); // starts at sector 8 (2 x 8 = 16)
  const [isSpinning, setIsSpinning] = useState(false);

  // Game state
  const [gameMode, setGameMode] = useState('free'); // 'free' | 'challenge'
  const [timeLeft, setTimeLeft] = useState(30);
  const [isChallengeActive, setIsChallengeActive] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  // Question state
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showNineTrick, setShowNineTrick] = useState(false);

  // Collected equations (seeded initially matching textbook picture)
  const [history, setHistory] = useState([
    '2×5=10',
    '3×6=18',
    '4×7=28',
    '5×8=40',
    '6×9=54',
    '1×7=7'
  ]);

  const spinTimeoutRef = useRef(null);
  const nextAutoRef = useRef(null);
  const tickIntervalRef = useRef(null);

  const activeSector = ((pointerSteps % 9) + 9) % 9;
  const innerRotationSteps = ((innerSteps % 9) + 9) % 9;
  // When inner wheel rotates clockwise by `innerRotationSteps`, the item that was at `(s - innerRotationSteps)` lands at sector `s`
  const innerIdx = ((activeSector - innerRotationSteps) % 9 + 9) % 9;

  const outerVal = OUTER_NUMS[activeSector];
  const innerVal = INNER_BASE_NUMS[innerIdx];
  const correctProduct = outerVal * innerVal;
  const hasNine = outerVal === 9 || innerVal === 9;
  const otherOfNine = outerVal === 9 ? innerVal : outerVal;

  const options = useMemo(
    () => generateOptions(outerVal, innerVal),
    [outerVal, innerVal]
  );

  // Countdown timer for challenge mode
  useEffect(() => {
    if (!isChallengeActive) return;
    if (timeLeft <= 0) {
      setIsChallengeActive(false);
      sound.playChime();
      return;
    }
    const id = setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isChallengeActive, timeLeft]);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
      if (nextAutoRef.current) clearTimeout(nextAutoRef.current);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    };
  }, []);

  const triggerSpin = (onlyPointer = false) => {
    if (isSpinning) return;
    setIsSpinning(true);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowNineTrick(false);

    const deltaPointer = 9 + Math.floor(Math.random() * 9) + 1;
    const deltaInner = onlyPointer ? 0 : 9 + Math.floor(Math.random() * 9);

    setPointerSteps((p) => p + deltaPointer);
    if (!onlyPointer) {
      setInnerSteps((s) => s + deltaInner);
    }

    // Play subtle mechanical ticks while spinning
    let tickCount = 0;
    if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    tickIntervalRef.current = setInterval(() => {
      tickCount++;
      sound.playTick();
      if (tickCount >= 7) {
        clearInterval(tickIntervalRef.current);
      }
    }, 110);

    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    spinTimeoutRef.current = setTimeout(() => {
      setIsSpinning(false);
    }, 900);
  };

  const handleTwistInner = () => {
    if (isSpinning) return;
    sound.playTick();
    setInnerSteps((s) => s + 1);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowNineTrick(false);
  };

  const handleSectorClick = (sectorIndex) => {
    if (isSpinning) return;
    sound.playTick();
    const currentMod = ((pointerSteps % 9) + 9) % 9;
    let diff = sectorIndex - currentMod;
    if (diff < 0) diff += 9;
    setPointerSteps((p) => p + diff);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowNineTrick(false);
  };

  const handleSelectAnswer = (val) => {
    if (isSpinning) return;
    if (gameMode === 'challenge' && !isChallengeActive) return;
    setSelectedAnswer(val);

    if (val === correctProduct) {
      setIsCorrect(true);
      sound.playChime();
      setScore((s) => s + 1);
      setStreak((st) => st + 1);

      const eqStr = `${outerVal}×${innerVal}=${correctProduct}`;
      setHistory((prev) => {
        const filtered = prev.filter((item) => item !== eqStr);
        return [eqStr, ...filtered].slice(0, 8);
      });

      if (gameMode === 'challenge' && isChallengeActive) {
        if (nextAutoRef.current) clearTimeout(nextAutoRef.current);
        nextAutoRef.current = setTimeout(() => {
          triggerSpin(false);
        }, 420);
      }
    } else {
      setIsCorrect(false);
      setStreak(0);
      sound.playWrong();
    }
  };

  const startChallenge = () => {
    setGameMode('challenge');
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setIsChallengeActive(true);
    triggerSpin(false);
  };

  const switchToFree = () => {
    setGameMode('free');
    setIsChallengeActive(false);
    setTimeLeft(30);
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  // Speech bubble text based on interactive state
  let bubbleText = '和同桌交流一下做法，再比比谁算得对又快。';
  let bubbleVariant = 'white';
  if (gameMode === 'challenge' && !isChallengeActive && timeLeft === 0) {
    bubbleText = `时间到！答对 ${score} 题！`;
    bubbleVariant = 'yellow';
  } else if (isCorrect === true) {
    bubbleText = streak >= 3 ? `连对 ${streak} 题！${outerVal}×${innerVal}=${correctProduct}` : `答对了！${outerVal}×${innerVal}=${correctProduct}`;
    bubbleVariant = 'cyan';
  } else if (isCorrect === false) {
    bubbleText = '再算一算！';
    bubbleVariant = 'yellow';
  }

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 py-2 px-2 md:px-6">
      {/* Top Game Mode & Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={switchToFree}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              gameMode === 'free'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            自由转
          </button>
          <button
            onClick={startChallenge}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              gameMode === 'challenge'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
            }`}
          >
            {gameMode === 'challenge' && !isChallengeActive ? '再来一局' : '限时抢答'}
          </button>
        </div>

        {/* Live Game Stats */}
        <div className="flex items-center gap-4 font-mono text-base font-extrabold tabular-nums">
          {gameMode === 'challenge' && (
            <span className={`px-2.5 py-1 rounded-lg ${timeLeft <= 5 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-800'}`}>
              ⏱ {timeLeft}s
            </span>
          )}
          <span className="text-emerald-700">✓ {score}</span>
          {streak >= 2 && (
            <span className="text-amber-600">🔥 {streak}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTwistInner}
            disabled={isSpinning}
            className="px-3.5 py-1.5 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 border border-slate-300 transition-all active:scale-95 cursor-pointer"
          >
            拨内圈
          </button>
          <button
            onClick={() => triggerSpin(false)}
            disabled={isSpinning}
            className="px-4 py-1.5 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            转一转
          </button>
        </div>
      </div>

      {/* Main Interactive Game Stage */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-6 flex flex-col lg:flex-row items-center justify-between gap-6 min-h-[480px]">
        
        {/* Left: Concentric Dual-Ring Spinner + Current Equation */}
        <div className="flex flex-col items-center gap-4 shrink-0">
          
          {/* Highlighted Current Equation Display */}
          <div className="flex items-center gap-2 font-mono text-3xl md:text-4xl font-extrabold text-red-600 bg-red-50/70 px-6 py-2.5 rounded-2xl border-2 border-red-200 shadow-2xs">
            <span>{outerVal}</span>
            <span>×</span>
            <span>{innerVal}</span>
            <span>=</span>
            <span className={`min-w-12 text-center ${isCorrect ? 'text-emerald-600' : 'text-red-600'}`}>
              {isCorrect ? correctProduct : '?'}
            </span>
            {hasNine && (
              <button
                onClick={() => setShowNineTrick(!showNineTrick)}
                className="ml-2 px-2.5 py-1 rounded-lg text-xs font-sans font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 transition-all cursor-pointer"
              >
                巧算
              </button>
            )}
          </div>

          {hasNine && showNineTrick && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-base font-bold text-amber-800 bg-amber-50 px-4 py-1 rounded-xl border border-amber-200"
            >
              {otherOfNine * 10} - {otherOfNine} = {otherOfNine * 9}
            </motion.div>
          )}

          {/* Concentric SVG Spinner Wheel */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 select-none">
            <svg viewBox="0 0 320 320" className="w-full h-full drop-shadow-sm overflow-visible">
              {/* Outer Green Ring (Fixed Sectors) */}
              <g>
                {OUTER_NUMS.map((num, idx) => {
                  const startAngle = idx * 40 - 20;
                  const endAngle = idx * 40 + 20;
                  const midAngle = idx * 40;
                  const isActive = idx === activeSector;
                  const textPos = polarToCartesian(160, 160, 118, midAngle);

                  return (
                    <g
                      key={`outer-${idx}`}
                      onClick={() => handleSectorClick(idx)}
                      className="cursor-pointer"
                    >
                      <path
                        d={createSectorPath(160, 160, 88, 148, startAngle, endAngle)}
                        fill={isActive ? '#86b981' : '#a6c9a2'}
                        stroke="#1e293b"
                        strokeWidth="2"
                        className="transition-colors duration-200 hover:fill-[#95c48f]"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="font-mono text-2xl font-extrabold fill-slate-900 pointer-events-none"
                      >
                        {num}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Inner Blue Ring (Rotates smoothly by innerSteps * 40deg) */}
              <g
                style={{
                  transform: `rotate(${innerSteps * 40}deg)`,
                  transformOrigin: '160px 160px',
                  transition: 'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
              >
                {INNER_BASE_NUMS.map((num, idx) => {
                  const startAngle = idx * 40 - 20;
                  const endAngle = idx * 40 + 20;
                  const midAngle = idx * 40;
                  const textPos = polarToCartesian(160, 160, 62, midAngle);

                  return (
                    <g key={`inner-${idx}`}>
                      <path
                        d={createSectorPath(160, 160, 36, 88, startAngle, endAngle)}
                        fill="#a6c6da"
                        stroke="#1e293b"
                        strokeWidth="2"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        transform={`rotate(${-innerSteps * 40}, ${textPos.x}, ${textPos.y})`}
                        className="font-mono text-xl font-extrabold fill-slate-900 pointer-events-none"
                      >
                        {num}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* White Center Ring */}
              <circle cx="160" cy="160" r="36" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />

              {/* Secondary subtle arrows for all 9 directions */}
              {OUTER_NUMS.map((_, idx) => {
                const end = polarToCartesian(160, 160, 96, idx * 40);
                const isActive = idx === activeSector;
                if (isActive) return null;
                return (
                  <line
                    key={`ray-${idx}`}
                    x1="160"
                    y1="160"
                    x2={end.x}
                    y2={end.y}
                    stroke="#ef4444"
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                    className="pointer-events-none"
                  />
                );
              })}

              {/* Highlighted Active Red Arrow Pointer (Rotates smoothly by pointerSteps * 40deg) */}
              <g
                style={{
                  transform: `rotate(${pointerSteps * 40}deg)`,
                  transformOrigin: '160px 160px',
                  transition: 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                className="pointer-events-none"
              >
                <line x1="160" y1="160" x2="160" y2="54" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
                <polygon points="160,40 153,58 167,58" fill="#dc2626" />
              </g>

              {/* Interactive Center Red Hub Button */}
              <g
                onClick={() => triggerSpin(false)}
                className="cursor-pointer"
              >
                <circle cx="160" cy="160" r="14" fill="#dc2626" className="hover:fill-red-700 transition-colors" />
                <circle cx="160" cy="160" r="5" fill="#ffffff" />
              </g>
            </svg>
          </div>
        </div>

        {/* Center/Right: Answer Selection Pad + Equation Wall + Character 笑笑 */}
        <div className="flex-1 w-full flex flex-col items-center justify-between gap-5">
          
          {/* Answer Buttons */}
          <div className="w-full max-w-md bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center gap-3">
            <div className="grid grid-cols-4 gap-2.5 w-full">
              {options.map((opt) => {
                const isPicked = selectedAnswer === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleSelectAnswer(opt)}
                    disabled={isSpinning || (gameMode === 'challenge' && !isChallengeActive)}
                    className={`
                      py-3 rounded-xl font-mono text-2xl font-extrabold transition-all active:scale-95 cursor-pointer disabled:opacity-40
                      ${isPicked
                        ? (opt === correctProduct
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-red-500 text-white')
                        : 'bg-white hover:bg-blue-50 text-slate-800 border-2 border-slate-300 hover:border-blue-400 shadow-2xs'
                      }
                    `}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Solved Equation Wall matching textbook red equations */}
          <div className="w-full max-w-md grid grid-cols-2 gap-x-4 gap-y-2.5 px-4 py-3 bg-slate-50/70 rounded-2xl border border-slate-200">
            {history.slice(0, 6).map((eq, i) => (
              <motion.div
                key={eq + i}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="font-mono text-xl md:text-2xl font-extrabold text-red-600 text-center"
              >
                {eq}
              </motion.div>
            ))}
          </div>

          {/* Character 笑笑 & Speech Bubble */}
          <div className="flex items-center justify-end gap-3 w-full max-w-md">
            <SpeechBubble
              text={bubbleText}
              variant={bubbleVariant}
              tail="right"
              className="flex-1 text-sm md:text-base leading-snug"
            />
            <motion.img
              layoutId="character-xiaoxiao"
              transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
              src={ASSETS.XIAOXIAO}
              alt=""
              className="w-20 h-32 md:w-24 md:h-36 object-contain pointer-events-none drop-shadow-sm shrink-0"
            />
          </div>

        </div>

      </div>
    </div>
  );
}
