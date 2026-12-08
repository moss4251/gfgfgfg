import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ASSETS } from '../constants/assets';
import { playClickSound, playCorrectSound, playWrongSound } from '../utils/sound';
import { getChant, speakChantWithClearOnset } from '../utils/chants';

export default function ComprehensiveQuiz({ onPrevPage, onGoHome }) {
  const [totalQuestions, setTotalQuestions] = useState(10); // 10 | 20 | 30
  const [inputMode, setInputMode] = useState('choice'); // 'choice' | 'keypad'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [keypadInput, setKeypadInput] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [wrongItems, setWrongItems] = useState([]);
  const [characterAction, setCharacterAction] = useState('idle');

  // Generate either multiplication or division question
  const generateQuestion = useCallback(() => {
    const isMult = Math.random() > 0.5;
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    const prod = a * b;
    const chant = getChant(a, b);

    if (isMult) {
      const qType = Math.floor(Math.random() * 3);
      let displayStr = '';
      let target = prod;
      if (qType === 0) {
        displayStr = `${a} × ${b} = ?`;
        target = prod;
      } else if (qType === 1) {
        displayStr = `? × ${b} = ${prod}`;
        target = a;
      } else {
        displayStr = `${a} × ? = ${prod}`;
        target = b;
      }

      const choicesSet = new Set([target]);
      while (choicesSet.size < 4) {
        let fake = target + (Math.floor(Math.random() * 7) - 3) * (qType === 0 ? a : 1);
        if (fake <= 0 || fake === target || fake > 81) {
          fake = Math.floor(Math.random() * (qType === 0 ? 81 : 9)) + 1;
        }
        choicesSet.add(fake);
      }
      return {
        isMult: true,
        a,
        b,
        prod,
        displayStr,
        target,
        fullStr: `${a} × ${b} = ${prod}`,
        choices: Array.from(choicesSet).sort(() => Math.random() - 0.5),
        chant,
      };
    } else {
      const qType = Math.floor(Math.random() * 3);
      let displayStr = '';
      let target = b;
      if (qType === 0) {
        displayStr = `${prod} ÷ ${a} = ?`;
        target = b;
      } else if (qType === 1) {
        displayStr = `${prod} ÷ ? = ${b}`;
        target = a;
      } else {
        displayStr = `? ÷ ${a} = ${b}`;
        target = prod;
      }

      const choicesSet = new Set([target]);
      while (choicesSet.size < 4) {
        let fake;
        if (qType === 2) {
          fake = (Math.floor(Math.random() * 9) + 1) * a;
        } else {
          fake = Math.floor(Math.random() * 9) + 1;
        }
        if (fake > 0 && fake <= 81 && fake !== target) {
          choicesSet.add(fake);
        }
      }
      return {
        isMult: false,
        a,
        b,
        prod,
        displayStr,
        target,
        fullStr: `${prod} ÷ ${a} = ${b}`,
        choices: Array.from(choicesSet).sort(() => Math.random() - 0.5),
        chant,
      };
    }
  }, []);

  const [currentQ, setCurrentQ] = useState(generateQuestion);

  const restartQuiz = (newTotal = totalQuestions) => {
    playClickSound();
    setTotalQuestions(newTotal);
    setCurrentIndex(0);
    setScore(0);
    setWrongItems([]);
    setIsFinished(false);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setKeypadInput('');
    setCurrentQ(generateQuestion());
    setCharacterAction('idle');
  };

  const handleAnswer = (val) => {
    if (isAnswered || isFinished) return;
    setIsAnswered(true);
    setSelectedAnswer(val);

    const correct = Number(val) === currentQ.target;
    setIsCorrect(correct);

    if (correct) {
      playCorrectSound();
      setScore((s) => s + 1);
      setCharacterAction('happy');
    } else {
      playWrongSound();
      setCharacterAction('wrong');
      setWrongItems((prev) => [...prev, currentQ]);
    }
  };

  const handleNext = () => {
    playClickSound();
    if (currentIndex + 1 >= totalQuestions) {
      setIsFinished(true);
      setCharacterAction('happy');
      return;
    }

    setCurrentIndex((i) => i + 1);
    setCurrentQ(generateQuestion());
    setIsAnswered(false);
    setSelectedAnswer(null);
    setKeypadInput('');
    setCharacterAction('idle');
  };

  const handleKeypadPress = (key) => {
    playClickSound();
    if (isAnswered || isFinished) return;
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
      {/* Top Filter & Count Bar - Mobile Responsive */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 backdrop-blur-md p-2.5 sm:p-3.5 rounded-2xl shadow-xs border border-purple-100">
        <div className="flex items-center gap-1 sm:gap-1.5">
          {[10, 20, 30].map((num) => (
            <button
              key={num}
              onClick={() => restartQuiz(num)}
              className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 min-h-[32px] sm:min-h-[36px] flex items-center justify-center ${
                totalQuestions === num && !isFinished
                  ? 'bg-purple-600 text-white shadow-xs scale-105'
                  : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
              }`}
            >
              {num}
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
            className="px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold bg-purple-100 text-purple-900 hover:bg-purple-200 transition-colors min-h-[32px] flex items-center justify-center"
          >
            {inputMode === 'choice' ? '填空' : '选择'}
          </button>
          <button
            onClick={() => restartQuiz(totalQuestions)}
            className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors min-h-[32px] flex items-center justify-center"
          >
            重置
          </button>
        </div>
      </div>

      {!isFinished ? (
        /* Main In-Progress Quiz */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-stretch">
          {/* Left Characters (Desktop) */}
          <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-around p-3 bg-white/80 rounded-3xl border border-purple-100 shadow-xs">
            <motion.div
              animate={
                characterAction === 'happy'
                  ? { y: [0, -20, 0] }
                  : characterAction === 'wrong'
                  ? { x: [-6, 6, 0] }
                  : { y: [0, -3, 0] }
              }
              transition={{ duration: 0.5 }}
            >
              <img
                src={ASSETS.BOY_2}
                alt=""
                referrerPolicy="no-referrer"
                className="h-28 object-contain filter drop-shadow-sm"
              />
            </motion.div>
            <motion.div
              animate={
                characterAction === 'happy'
                  ? { y: [0, -20, 0] }
                  : characterAction === 'wrong'
                  ? { x: [-6, 6, 0] }
                  : { y: [0, -3, 0] }
              }
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <img
                src={ASSETS.BOY_STAND}
                alt=""
                referrerPolicy="no-referrer"
                className="h-28 object-contain filter drop-shadow-sm"
              />
            </motion.div>
          </div>

          {/* Center Card */}
          <div className="lg:col-span-8 flex flex-col gap-3 sm:gap-4 bg-white/95 backdrop-blur-md p-4 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm border border-purple-100">
            {/* Progress & Indicators & Mobile Mascots */}
            <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-purple-100 text-xs sm:text-sm font-bold text-purple-900">
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-lg sm:rounded-xl">
                  {currentIndex + 1} / {totalQuestions}
                </span>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg sm:rounded-xl">
                  {score} / {currentIndex + (isAnswered ? 1 : 0)}
                </span>
              </div>

              {/* Progress bar on mobile / dots on tablet+ */}
              <div className="flex items-center gap-1">
                <div className="w-20 sm:w-28 h-2 bg-purple-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full transition-all duration-300"
                    style={{
                      width: `${((currentIndex + (isAnswered ? 1 : 0)) / totalQuestions) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Question Display */}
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
                      ({currentQ.fullStr})
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Choices or Keypad */}
            {inputMode === 'choice' ? (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 mt-1 sm:mt-2">
                {currentQ.choices.map((choice) => {
                  const isSelected = selectedAnswer === choice;
                  let btnStyle =
                    'bg-purple-50/70 hover:bg-purple-100 text-slate-800 border-purple-200 hover:border-purple-400';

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
              <div className="flex flex-col items-center gap-2 sm:gap-3">
                <div className="w-40 sm:w-48 h-12 sm:h-14 bg-purple-50/80 rounded-xl sm:rounded-2xl border-2 border-purple-300 flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-slate-800 font-mono tracking-widest shadow-inner">
                  {keypadInput || (isAnswered ? selectedAnswer : '_')}
                </div>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full max-w-[280px] sm:max-w-xs">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '提交'].map((key) => (
                    <button
                      key={key}
                      disabled={isAnswered && key === '提交'}
                      onClick={() => handleKeypadPress(key)}
                      className={`py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-extrabold text-lg sm:text-xl font-mono transition-all min-h-[44px] flex items-center justify-center ${
                        key === '提交'
                          ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'
                          : key === '⌫'
                          ? 'bg-rose-100 hover:bg-rose-200 text-rose-800'
                          : 'bg-purple-50 hover:bg-purple-100 text-slate-800 border border-purple-200'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Next Button */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 flex justify-center"
              >
                <button
                  onClick={handleNext}
                  className="px-7 py-2.5 sm:px-8 sm:py-3 rounded-xl sm:rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-base sm:text-lg shadow-md shadow-purple-300 hover:scale-105 active:scale-95 transition-all min-h-[46px]"
                >
                  {currentIndex + 1 >= totalQuestions ? '结算' : '下一题'}
                </button>
              </motion.div>
            )}
          </div>

          {/* Right Characters (Desktop) */}
          <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-around p-3 bg-white/80 rounded-3xl border border-purple-100 shadow-xs">
            <motion.div
              animate={
                characterAction === 'happy'
                  ? { y: [0, -20, 0] }
                  : characterAction === 'wrong'
                  ? { x: [-6, 6, 0] }
                  : { y: [0, -3, 0] }
              }
              transition={{ duration: 0.5, delay: 0.05 }}
            >
              <img
                src={ASSETS.GIRL_2}
                alt=""
                referrerPolicy="no-referrer"
                className="h-28 object-contain filter drop-shadow-sm"
              />
            </motion.div>
            <motion.div
              animate={
                characterAction === 'happy'
                  ? { y: [0, -20, 0] }
                  : characterAction === 'wrong'
                  ? { x: [-6, 6, 0] }
                  : { y: [0, -3, 0] }
              }
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <img
                src={ASSETS.GIRL_STAND}
                alt=""
                referrerPolicy="no-referrer"
                className="h-28 object-contain filter drop-shadow-sm"
              />
            </motion.div>
          </div>
        </div>
      ) : (
        /* Finished Results View - Mobile Optimized */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/95 backdrop-blur-md p-5 sm:p-10 rounded-2xl sm:rounded-3xl shadow-lg border border-purple-100 flex flex-col items-center gap-4 sm:gap-6 w-full"
        >
          {/* 智慧老人 and companions celebration */}
          <div className="flex items-center justify-center">
            <img
              src={ASSETS.OLD}
              alt=""
              referrerPolicy="no-referrer"
              className="h-24 sm:h-32 object-contain filter drop-shadow-md"
            />
          </div>

          {/* Score numbers */}
          <div className="flex flex-col items-center gap-1 sm:gap-2">
            <div className="text-4xl sm:text-6xl font-extrabold text-purple-900 font-mono">
              {score} / {totalQuestions}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-amber-500">
              {score === totalQuestions
                ? '★★★'
                : score >= totalQuestions * 0.8
                ? '★★☆'
                : '★☆☆'}
            </div>
          </div>

          {/* Wrong items review buttons */}
          {wrongItems.length > 0 && (
            <div className="w-full max-w-lg flex flex-col gap-2 mt-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {wrongItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      playClickSound();
                      speakChantWithClearOnset(item.chant);
                    }}
                    className="p-2 sm:p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold text-xs sm:text-sm flex flex-col items-center gap-0.5 cursor-pointer transition-colors"
                  >
                    <span className="text-[11px] sm:text-xs font-sans text-rose-600">🗣️ {item.chant}</span>
                    <span className="font-mono text-xs sm:text-sm">{item.fullStr}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-2 sm:mt-4">
            <button
              onClick={() => restartQuiz(totalQuestions)}
              className="px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl sm:rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm sm:text-base shadow-md shadow-purple-300 hover:scale-105 active:scale-95 transition-all min-h-[44px]"
            >
              重测
            </button>
            <button
              onClick={onGoHome}
              className="px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl sm:rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm sm:text-base shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all min-h-[44px]"
            >
              九九乘法表
            </button>
          </div>
        </motion.div>
      )}

      {/* Page Navigation Buttons */}
      <div className="flex items-center justify-between pt-1 sm:pt-2">
        <button
          onClick={onPrevPage}
          className="px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm bg-purple-100 hover:bg-purple-200 text-purple-900 transition-colors min-h-[44px]"
        >
          上一页
        </button>
        <button
          onClick={onGoHome}
          className="px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all min-h-[44px]"
        >
          九九乘法表
        </button>
      </div>
    </div>
  );
}
