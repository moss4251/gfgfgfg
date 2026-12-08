import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ASSETS } from '../constants/assets';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/sound';
import { getChant, speakChantWithClearOnset } from '../utils/chants';

export default function MultiplicationQuiz({ onPrevPage, onNextPage }) {
  const [rangeFilter, setRangeFilter] = useState('all'); // 'all' | '1-3' | '4-6' | '7-9'
  const [inputMode, setInputMode] = useState('choice'); // 'choice' | 'keypad'
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [keypadInput, setKeypadInput] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [characterAction, setCharacterAction] = useState('idle'); // 'idle' | 'happy' | 'wrong'

  // Generate question based on range
  const generateQuestion = useCallback(() => {
    let minA = 1;
    let maxA = 9;
    if (rangeFilter === '1-3') {
      minA = 1;
      maxA = 3;
    } else if (rangeFilter === '4-6') {
      minA = 4;
      maxA = 6;
    } else if (rangeFilter === '7-9') {
      minA = 7;
      maxA = 9;
    }

    const a = Math.floor(Math.random() * (maxA - minA + 1)) + minA;
    const b = Math.floor(Math.random() * 9) + 1;
    const ans = a * b;
    const chant = getChant(a, b);

    // Type of question: 0: a * b = ?, 1: ? * b = c, 2: a * ? = c
    const qType = Math.floor(Math.random() * 3);

    let displayStr = '';
    let target = ans;

    if (qType === 0) {
      displayStr = `${a} × ${b} = ?`;
      target = ans;
    } else if (qType === 1) {
      displayStr = `? × ${b} = ${ans}`;
      target = a;
    } else {
      displayStr = `${a} × ? = ${ans}`;
      target = b;
    }

    // Generate 4 distinct choices
    const choicesSet = new Set([target]);
    while (choicesSet.size < 4) {
      const delta = (Math.floor(Math.random() * 7) - 3) * (qType === 0 ? a : 1);
      let fake = target + delta;
      if (fake <= 0 || fake === target || fake > 81) {
        fake = Math.floor(Math.random() * (qType === 0 ? 81 : 9)) + 1;
      }
      choicesSet.add(fake);
    }
    const choices = Array.from(choicesSet).sort(() => Math.random() - 0.5);

    return {
      a,
      b,
      ans,
      qType,
      displayStr,
      target,
      choices,
      chant,
    };
  }, [rangeFilter]);

  const [currentQ, setCurrentQ] = useState(generateQuestion);

  // Reset when filter changes
  useEffect(() => {
    setCurrentQ(generateQuestion());
    setIsAnswered(false);
    setSelectedAnswer(null);
    setKeypadInput('');
    setCharacterAction('idle');
  }, [generateQuestion]);

  const handleAnswer = (val) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedAnswer(val);

    const correct = Number(val) === currentQ.target;
    setIsCorrect(correct);

    if (correct) {
      playCorrectSound();
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
      setCharacterAction('happy');
    } else {
      playWrongSound();
      setStreak(0);
      setCharacterAction('wrong');
    }
  };

  const handleNextQuestion = () => {
    playClickSound();
    setCurrentQ(generateQuestion());
    setIsAnswered(false);
    setSelectedAnswer(null);
    setKeypadInput('');
    setQuestionIndex((i) => i + 1);
    setCharacterAction('idle');
  };

  const handleResetQuiz = () => {
    playClickSound();
    setQuestionIndex(0);
    setScore(0);
    setStreak(0);
    setCurrentQ(generateQuestion());
    setIsAnswered(false);
    setSelectedAnswer(null);
    setKeypadInput('');
    setCharacterAction('idle');
  };

  const handleKeypadPress = (key) => {
    playClickSound();
    if (isAnswered) return;
    if (key === '⌫') {
      setKeypadInput((s) => s.slice(0, -1));
    } else if (key === '提交') {
      if (keypadInput.trim()) {
        handleAnswer(parseInt(keypadInput, 10));
      }
    } else {
      if (keypadInput.length < 3) {
        setKeypadInput((s) => s + key);
      }
    }
  };

  return (
    <div className="w-full flex flex-col gap-3 sm:gap-5 max-w-5xl mx-auto px-1 sm:px-0">
      {/* Top Filter & Mode Bar - Mobile Responsive */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 backdrop-blur-md p-2.5 sm:p-3.5 rounded-2xl shadow-xs border border-amber-100">
        <div className="flex items-center gap-1 sm:gap-1.5">
          {[
            { key: 'all', label: '全部' },
            { key: '1-3', label: '1-3' },
            { key: '4-6', label: '4-6' },
            { key: '7-9', label: '7-9' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => {
                playClickSound();
                setRangeFilter(item.key);
              }}
              className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 min-h-[32px] sm:min-h-[36px] flex items-center justify-center ${
                rangeFilter === item.key
                  ? 'bg-amber-500 text-white shadow-xs scale-105'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Input Mode & Reset */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => {
              playClickSound();
              setInputMode(inputMode === 'choice' ? 'keypad' : 'choice');
            }}
            className="px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors min-h-[32px] flex items-center justify-center"
          >
            {inputMode === 'choice' ? '填空' : '选择'}
          </button>
          <button
            onClick={handleResetQuiz}
            className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors min-h-[32px] flex items-center justify-center"
          >
            重置
          </button>
        </div>
      </div>

      {/* Main Quiz Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-stretch">
        {/* Left Character (淘气 - Desktop) */}
        <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-center p-4 bg-white/80 rounded-3xl border border-amber-100 shadow-xs">
          <motion.div
            animate={
              characterAction === 'happy'
                ? { y: [0, -25, 0, -15, 0], rotate: [0, -8, 8, 0] }
                : characterAction === 'wrong'
                ? { x: [-8, 8, -6, 6, 0] }
                : { y: [0, -4, 0] }
            }
            transition={
              characterAction === 'idle'
                ? { repeat: Infinity, duration: 3, ease: 'easeInOut' }
                : { duration: 0.6 }
            }
            className="flex flex-col items-center"
          >
            <img
              src={ASSETS.BOY_STAND}
              alt=""
              referrerPolicy="no-referrer"
              className="h-36 sm:h-44 object-contain filter drop-shadow-md"
            />
          </motion.div>
        </div>

        {/* Center Card (Questions & Interaction) */}
        <div className="lg:col-span-8 flex flex-col gap-3 sm:gap-4 bg-white/95 backdrop-blur-md p-4 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-amber-100">
          {/* Status Indicators & Mobile Characters Row */}
          <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-amber-100 text-xs sm:text-sm font-bold text-amber-900">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg sm:rounded-xl">
                #{questionIndex + 1}
              </span>
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg sm:rounded-xl">
                {score} / {questionIndex + (isAnswered ? 1 : 0)}
              </span>
              {streak > 1 && (
                <span className="px-2.5 py-1 bg-orange-100 text-orange-700 rounded-lg sm:rounded-xl">
                  ★ {streak}
                </span>
              )}
            </div>

            {/* Mobile Mascot Avatar Reaction */}
            <div className="lg:hidden flex items-center gap-1.5">
              <motion.div
                animate={
                  characterAction === 'happy'
                    ? { y: [0, -12, 0] }
                    : characterAction === 'wrong'
                    ? { x: [-4, 4, 0] }
                    : {}
                }
                transition={{ duration: 0.4 }}
                className="w-9 h-9 flex items-center justify-center"
              >
                <img
                  src={ASSETS.BOY_STAND}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="max-h-full object-contain"
                />
              </motion.div>
              <motion.div
                animate={
                  characterAction === 'happy'
                    ? { y: [0, -12, 0] }
                    : characterAction === 'wrong'
                    ? { x: [-4, 4, 0] }
                    : {}
                }
                transition={{ duration: 0.4, delay: 0.05 }}
                className="w-9 h-9 flex items-center justify-center"
              >
                <img
                  src={ASSETS.GIRL_STAND}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="max-h-full object-contain"
                />
              </motion.div>
            </div>
          </div>

          {/* Question Expression */}
          <div className="py-4 sm:py-6 flex flex-col items-center justify-center">
            <motion.div
              key={currentQ.displayStr}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-wider text-slate-800 font-mono text-center"
            >
              {currentQ.displayStr}
            </motion.div>
          </div>

          {/* Feedback Display */}
          <div className="min-h-11 sm:min-h-12 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-xl sm:rounded-2xl font-extrabold text-sm sm:text-lg flex flex-wrap items-center justify-center gap-2 shadow-xs ${
                    isCorrect
                      ? 'bg-emerald-500 text-white'
                      : 'bg-rose-500 text-white'
                  }`}
                >
                  <span>{isCorrect ? '✓ 正确' : '✕ 错误'}</span>
                  <button
                    onClick={() => {
                      playClickSound();
                      speakChantWithClearOnset(currentQ.chant);
                    }}
                    className="px-2.5 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold text-xs sm:text-base transition-colors flex items-center gap-1 cursor-pointer shadow-xs min-h-[30px]"
                  >
                    <span>🗣️</span>
                    <span>{currentQ.chant}</span>
                  </button>
                  <span className="font-mono text-xs sm:text-base opacity-95">
                    ({currentQ.a} × {currentQ.b} = {currentQ.ans})
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Interaction Area: Multiple Choice OR Numeric Keypad */}
          {inputMode === 'choice' ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 mt-1 sm:mt-2">
              {currentQ.choices.map((choice) => {
                const isSelected = selectedAnswer === choice;
                let btnStyle =
                  'bg-amber-50/80 hover:bg-amber-100 text-slate-800 border-amber-200 hover:border-amber-400';

                if (isAnswered) {
                  if (choice === currentQ.target) {
                    btnStyle =
                      'bg-emerald-500 text-white border-emerald-600 shadow-md scale-102';
                  } else if (isSelected && !isCorrect) {
                    btnStyle =
                      'bg-rose-500 text-white border-rose-600 shadow-xs';
                  } else {
                    btnStyle = 'bg-slate-100 text-slate-400 border-slate-200';
                  }
                }

                return (
                  <button
                    key={choice}
                    disabled={isAnswered}
                    onClick={() => {
                      playClickSound();
                      handleAnswer(choice);
                    }}
                    className={`py-3.5 sm:py-5 rounded-xl sm:rounded-2xl text-xl sm:text-3xl font-extrabold font-mono transition-all duration-200 border-2 flex items-center justify-center min-h-[52px] ${btnStyle}`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          ) : (
            /* Keypad Input Mode */
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              {/* Input Value Box */}
              <div className="w-40 sm:w-48 h-12 sm:h-14 bg-amber-50/80 rounded-xl sm:rounded-2xl border-2 border-amber-300 flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-slate-800 font-mono tracking-widest shadow-inner">
                {keypadInput || (isAnswered ? selectedAnswer : '_')}
              </div>

              {/* Keypad Grid - Thumb Ergonomics */}
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full max-w-[280px] sm:max-w-xs">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '提交'].map((key) => (
                  <button
                    key={key}
                    disabled={isAnswered && key === '提交'}
                    onClick={() => handleKeypadPress(key)}
                    className={`py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-extrabold text-lg sm:text-xl font-mono transition-all min-h-[44px] flex items-center justify-center ${
                      key === '提交'
                        ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                        : key === '⌫'
                        ? 'bg-rose-100 hover:bg-rose-200 text-rose-800'
                        : 'bg-amber-50 hover:bg-amber-100 text-slate-800 border border-amber-200'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Button: 下一题 */}
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 flex justify-center"
            >
              <button
                onClick={handleNextQuestion}
                className="px-7 py-2.5 sm:px-8 sm:py-3 rounded-xl sm:rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-base sm:text-lg shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all min-h-[46px]"
              >
                下一题
              </button>
            </motion.div>
          )}
        </div>

        {/* Right Character (笑笑 - Desktop) */}
        <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-center p-4 bg-white/80 rounded-3xl border border-amber-100 shadow-xs">
          <motion.div
            animate={
              characterAction === 'happy'
                ? { y: [0, -25, 0, -15, 0], rotate: [0, 8, -8, 0] }
                : characterAction === 'wrong'
                ? { x: [-8, 8, -6, 6, 0] }
                : { y: [0, -4, 0] }
            }
            transition={
              characterAction === 'idle'
                ? { repeat: Infinity, duration: 3.2, ease: 'easeInOut', delay: 0.3 }
                : { duration: 0.6 }
            }
            className="flex flex-col items-center"
          >
            <img
              src={ASSETS.GIRL_STAND}
              alt=""
              referrerPolicy="no-referrer"
              className="h-36 sm:h-44 object-contain filter drop-shadow-md"
            />
          </motion.div>
        </div>
      </div>

      {/* Page Navigation Buttons - Thumb Ergonomics */}
      <div className="flex items-center justify-between pt-1 sm:pt-2">
        <button
          onClick={onPrevPage}
          className="px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm bg-amber-100 hover:bg-amber-200 text-amber-900 transition-colors min-h-[44px]"
        >
          上一页
        </button>
        <button
          onClick={onNextPage}
          className="px-6 py-2 sm:px-7 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold text-sm sm:text-base bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all min-h-[44px]"
        >
          下一页
        </button>
      </div>
    </div>
  );
}
