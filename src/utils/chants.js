// Chinese traditional 9x9 multiplication chant mapping (九九口诀)
export const CHANT_MAP = {
  '1x1': '一一得一', '1x2': '一二得二', '1x3': '一三得三', '1x4': '一四得四',
  '1x5': '一五得五', '1x6': '一六得六', '1x7': '一七得七', '1x8': '一八得八', '1x9': '一九得九',

  '2x2': '二二得四', '2x3': '二三得六', '2x4': '二四得八', '2x5': '二五一十',
  '2x6': '二六十二', '2x7': '二七十四', '2x8': '二八十六', '2x9': '二九十八',

  '3x3': '三三得九', '3x4': '三四十二', '3x5': '三五十五', '3x6': '三六十八',
  '3x7': '三七二十一', '3x8': '三八二十四', '3x9': '三九二十七',

  '4x4': '四四十六', '4x5': '四五二十', '4x6': '四六二十四', '4x7': '四七二十八',
  '4x8': '四八三十二', '4x9': '四九三十六',

  '5x5': '五五二十五', '5x6': '五六三十', '5x7': '五七三十五', '5x8': '五八四十', '5x9': '五九四十五',

  '6x6': '六六三十六', '6x7': '六七四十二', '6x8': '六八四十八', '6x9': '六九五十四',

  '7x7': '七七四十九', '7x8': '七八五十六', '7x9': '七九六十三',

  '8x8': '八八六十四', '8x9': '八九七十二',

  '9x9': '九九八十一'
};

export function getChant(a, b) {
  const min = Math.min(Number(a), Number(b));
  const max = Math.max(Number(a), Number(b));
  return CHANT_MAP[`${min}x${max}`] || `${min}×${max}=${min * max}`;
}

// Format chant with rhythmic elementary pacing (e.g. "七八，五十六")
export function formatRhythmicChant(chant) {
  if (!chant || chant.length < 4) return chant;
  // First two characters are factors (e.g. 七八), remainder is product (e.g. 五十六)
  return `${chant.slice(0, 2)}，${chant.slice(2)}`;
}

// Pre-warm audio hardware to prevent first syllable clipping
function warmUpAudioHardware() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.value = 0.001; // Inaudible warm-up pulse
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    }
  } catch (e) {}
}

// Speak chant with steady onset and clear first syllable
export function speakChantWithClearOnset(chant) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    warmUpAudioHardware();
    window.speechSynthesis.cancel();

    // Natural rhythmic formula for clear pronunciation
    const rhythmicText = formatRhythmicChant(chant);

    // Give browser audio pipeline 100ms to open channel cleanly
    setTimeout(() => {
      const utter = new SpeechSynthesisUtterance(rhythmicText);
      utter.lang = 'zh-CN';
      // Relaxed steady rate for clear, unhurried articulation
      utter.rate = 0.76;
      utter.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice = voices.find(
        (v) =>
          v.lang &&
          (v.lang === 'zh-CN' ||
            v.lang.startsWith('zh') ||
            v.lang.includes('CN') ||
            v.name.includes('Chinese') ||
            v.name.includes('Mandarin'))
      );
      if (zhVoice) {
        utter.voice = zhVoice;
      }

      window.speechSynthesis.speak(utter);
    }, 100);
  } catch (e) {}
}
