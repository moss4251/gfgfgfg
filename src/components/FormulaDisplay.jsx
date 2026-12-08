import React from 'react';

export default function FormulaDisplay({
  n,
  showResult = false,
  tensOverride = null,
  subtrahendOverride = null,
  resultOverride = null,
  className = ''
}) {
  const tens = tensOverride !== null ? tensOverride : n * 10;
  const subtrahend = subtrahendOverride !== null ? subtrahendOverride : n;
  const result = resultOverride !== null ? resultOverride : n * 9;

  return (
    <div className={`inline-flex items-center gap-1.5 text-2xl md:text-3xl font-bold font-mono tracking-tight text-slate-800 ${className}`}>
      <span>9</span>
      <span>×</span>
      <span>{n}</span>
      <span>=</span>
      <span className="text-red-600 font-extrabold">{tens}</span>
      <span>-</span>
      <span>{subtrahend}</span>
      {showResult && (
        <>
          <span>=</span>
          <span className="text-blue-700 font-extrabold">{result}</span>
        </>
      )}
    </div>
  );
}
