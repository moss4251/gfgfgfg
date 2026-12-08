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
    <div className="w-full flex flex-col gap-5 max-w-5xl mx-auto">
      {/* Top Filter & Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 backdrop-blur-md p-3.5 rounded-2xl shadow-sm border border-purple-100">
        <div className="flex items-center gap-1.5">
          {[10, 20, 30].map((num) => (
            <button
              key={num}
              onClick={() => restartQuiz(num)}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-sm transition-all duration-200 ${
                totalQuestions === num && !isFinished
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-200 scale-105'
                  : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        {/* Input Mode & Reset */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playClickSound();
              setInputMode(inputMode === 'choice' ? 'keypad' : 'choice');
            }}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-purple-100 text-purple-900 hover:bg-purple-200 transition-colors"
          >
            {inputMode === 'choice' ? '填空' : '选择'}
          </button>
          <button
            onClick={() => restartQuiz(totalQuestions)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            重置
          </button>
        </div>
      </div>

      {!isFinished ? (
        /* Main In-Progress Quiz */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Characters (奇思 & 淘气) */}
          <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-around p-3 bg-white/80 rounded-3xl border border-purple-100 shadow-sm">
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
          <div className="lg:col-span-8 flex flex-col gap-4 bg-white/95 backdrop-blur-md p-6 sm:p-8 rounded-3xl shadow-md border border-purple-100">
            {/* Progress & Indicators */}
            <div className="flex items-center justify-between pb-3 border-b border-purple-100 text-sm font-bold text-purple-900">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-xl">
                  {currentIndex + 1} / {totalQuestions}
                </span>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-xl">
                  {score} / {currentIndex + (isAnswered ? 1 : 0)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: Math.min(totalQuestions, 15) }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-2.5 h-2.5 rounded-full ${
                      idx < currentIndex
                        ? 'bg-purple-600'
                        : idx === currentIndex
                        ? 'bg-purple-400 ring-2 ring-purple-300'
                        : 'bg-purple-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Question Display */}
            <div className="py-6 flex flex-col items-center justify-center">
              <motion.div
                key={currentQ.displayStr}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-wider text-slate-800 font-mono"
              >
                {currentQ.displayStr}
              </motion.div>
            </div>

            {/* Feedback Display */}
            <div className="min-h-12 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`px-5 py-2.5 rounded-2xl font-extrabold text-base sm:text-lg flex flex-wrap items-center justify-center gap-2.5 shadow-sm ${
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
                    className="px-3 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-sm sm:text-base transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>🗣️</span>
                    <span>{currentQ.chant}</span>
                  </button>
                  <span className="font-mono text-sm sm:text-base opacity-95">
                    ({currentQ.fullStr})
                  </span>
                </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Choices or Keypad */}
            {inputMode === 'choice' ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-2">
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
                        'bg-rose-500 text-white border-rose-600 shadow-sm';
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
                      className={`py-4 sm:py-5 rounded-2xl text-2xl sm:text-3xl font-extrabold font-mono transition-all duration-200 border-2 flex items-center justify-center ${btnStyle}`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-48 h-14 bg-purple-50/80 rounded-2xl border-2 border-purple-300 flex items-center justify-center text-3xl font-extrabold text-slate-800 font-mono tracking-widest shadow-inner">
                  {keypadInput || (isAnswered ? selectedAnswer : '_')}
                </div>
                <div className="grid grid-cols-3 gap-2 w-full max-w-xs">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '提交'].map((key) => (
                    <button
                      key={key}
                      disabled={isAnswered && key === '提交'}
                      onClick={() => handleKeypadPress(key)}
                      className={`py-3 rounded-xl font-extrabold text-xl font-mono transition-all ${
                        key === '提交'
                          ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-md'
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
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex justify-center"
              >
                <button
                  onClick={handleNext}
                  className="px-8 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-lg shadow-md shadow-purple-300 hover:scale-105 active:scale-95 transition-all"
                >
                  {currentIndex + 1 >= totalQuestions ? '结算' : '下一题'}
                </button>
              </motion.div>
            )}
          </div>

          {/* Right Characters (妙想 & 笑笑) */}
          <div className="hidden lg:flex lg:col-span-2 flex-col items-center justify-around p-3 bg-white/80 rounded-3xl border border-purple-100 shadow-sm">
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
        /* Finished Results View */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/95 backdrop-blur-md p-8 sm:p-10 rounded-3xl shadow-xl border border-purple-100 flex flex-col items-center gap-6"
        >
          {/* 智慧老人 and companions celebration */}
          <div className="flex items-center justify-center gap-6">
            <img
              src={ASSETS.OLD}
              alt=""
              referrerPolicy="no-referrer"
              className="h-32 object-contain filter drop-shadow-md"
            />
          </div>

          {/* Score numbers only (feedback) */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-5xl sm:text-6xl font-extrabold text-purple-900 font-mono">
              {score} / {totalQuestions}
            </div>
            <div className="text-2xl font-bold text-amber-500">
              {score === totalQuestions
                ? '★★★'
                : score >= totalQuestions * 0.8
                ? '★★☆'
                : '★☆☆'}
            </div>
          </div>

          {/* Wrong items review buttons if any */}
          {wrongItems.length > 0 && (
            <div className="w-full max-w-lg flex flex-col gap-2 mt-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {wrongItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      playClickSound();
                      speakChantWithClearOnset(item.chant);
                    }}
                    className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold text-xs sm:text-sm flex flex-col items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span className="text-xs font-sans text-rose-600">🗣️ {item.chant}</span>
                    <span className="font-mono">{item.fullStr}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
            <button
              onClick={() => restartQuiz(totalQuestions)}
              className="px-7 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-base shadow-md shadow-purple-300 hover:scale-105 active:scale-95 transition-all"
            >
              重测
            </button>
            <button
              onClick={onGoHome}
              className="px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-base shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all"
            >
              九九乘法表
            </button>
          </div>
        </motion.div>
      )}

      {/* Page Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={onPrevPage}
          className="px-6 py-2.5 rounded-2xl font-bold text-base bg-purple-100 hover:bg-purple-200 text-purple-900 transition-colors"
        >
          上一页
        </button>
        <button
          onClick={onGoHome}
          className="px-6 py-2.5 rounded-2xl font-bold text-base bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-300 hover:scale-105 active:scale-95 transition-all"
        >
          九九乘法表
        </button>
      </div>
    </div>
  );
}
