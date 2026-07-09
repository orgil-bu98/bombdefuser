import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Delete, CornerDownLeft } from 'lucide-react';
import { playTick } from '../utils/audio';

interface CipherModuleProps {
  question: string;
  correctAnswer: string;
  onSolve: () => void;
  onStrike: () => void;
  isSolved: boolean;
}

export default function CipherModule({ question, correctAnswer, onSolve, onStrike, isSolved }: CipherModuleProps) {
  const [inputValue, setInputValue] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'error'>('idle');

  const handleKeyPress = (num: string) => {
    if (isSolved || inputValue.length >= 6) return;
    playTick(900, 0.08);
    setInputValue(prev => prev + num);
  };

  const handleClear = () => {
    if (isSolved) return;
    playTick(600, 0.08);
    setInputValue('');
    setStatus('idle');
  };

  const handleSubmit = () => {
    if (isSolved) return;

    if (inputValue === correctAnswer) {
      // Correct!
      playTick(1200, 0.15);
      onSolve();
    } else {
      // Wrong!
      playTick(150, 0.4);
      onStrike();
      setStatus('error');
      setTimeout(() => {
        setInputValue('');
        setStatus('idle');
      }, 1000);
    }
  };

  return (
    <div className="bg-[#0c0c0c] border border-white/10 p-4 flex flex-col justify-between h-full relative overflow-hidden font-mono text-gray-100">
      {/* Solved Overlay */}
      {isSolved && (
        <div className="absolute inset-0 bg-black/95 z-10 flex flex-col items-center justify-center gap-2 backdrop-blur-sm transition-all duration-500 border border-emerald-500/20">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="p-3 bg-emerald-950/20 border border-emerald-500/30 text-emerald-400"
          >
            <ShieldCheck className="w-6 h-6" />
          </motion.div>
          <span className="text-emerald-400 font-bold tracking-[0.2em] text-[10px] uppercase font-mono">СААРМАГЖУУЛСАН</span>
        </div>
      )}

      {/* Module Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
        <span className="text-[9px] font-mono font-bold tracking-widest text-gray-500 uppercase">MOD-04 // CIPHER</span>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 ${isSolved ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse' : 'bg-red-500/20'}`} />
          <span className="text-[8px] font-mono text-gray-500">STATUS</span>
        </div>
      </div>

      {/* Liquid Crystal Display (LCD) for formula */}
      <div className="bg-black/40 border border-white/5 p-2 text-center mb-3 flex flex-col justify-center min-h-[52px]">
        <span className="text-[7px] font-mono text-gray-500 uppercase mb-0.5 tracking-wider">ТОМЬЁО // FORMULA</span>
        <span className="text-xs font-mono font-bold text-red-400 tracking-wide select-none">
          {question}
        </span>
      </div>

      {/* Input Display screen */}
      <div className={`bg-black/40 border ${status === 'error' ? 'border-red-500/50 bg-red-950/10 animate-shake' : 'border-white/5'} p-2 flex justify-between items-center mb-3 min-h-[42px]`}>
        <span className="text-[8px] font-mono text-gray-500 font-bold">ИНДЭКС // INDEX</span>
        <span className={`text-lg font-mono font-bold tracking-widest ${status === 'error' ? 'text-red-500' : 'text-emerald-400'}`}>
          {inputValue || (status === 'error' ? 'АЛДАА // ERR' : '____')}
        </span>
      </div>

      {/* Numeric Keypad Grid */}
      <div className="grid grid-cols-3 gap-2 flex-grow">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handleKeyPress(num.toString())}
            disabled={isSolved}
            className="py-2 bg-zinc-900/40 hover:border-red-500/50 hover:text-red-500 border border-white/10 text-sm font-mono font-bold text-gray-300 transition-all active:bg-black/60"
          >
            {num}
          </button>
        ))}
        {/* Clear Button */}
        <button
          onClick={handleClear}
          disabled={isSolved}
          className="py-2 bg-red-950/20 hover:border-red-500 border border-red-500/30 text-red-400 text-xs font-bold transition-all active:bg-red-950/40 flex items-center justify-center gap-1"
        >
          <Delete className="w-4.5 h-4.5" /> CLR
        </button>
        
        {/* Zero Button */}
        <button
          onClick={() => handleKeyPress('0')}
          disabled={isSolved}
          className="py-2 bg-zinc-900/40 hover:border-red-500/50 hover:text-red-500 border border-white/10 text-sm font-mono font-bold text-gray-300 transition-all active:bg-black/60"
        >
          0
        </button>

        {/* Enter/Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={isSolved || !inputValue}
          className="py-2 bg-emerald-950/20 hover:border-emerald-500 border border-emerald-500/30 text-emerald-400 text-xs font-bold transition-all active:bg-emerald-950/40 flex items-center justify-center gap-1 disabled:opacity-30"
        >
          <CornerDownLeft className="w-4.5 h-4.5" /> ENT
        </button>
      </div>

      <div className="mt-2 text-center">
        <p className="text-[9px] text-gray-500 font-mono tracking-wide">
          {isSolved ? 'БҮРЭН АЮУЛГҮЙ БОЛСОН' : 'ХАРИУГ БОДОЖ ОРУУЛ'}
        </p>
      </div>
    </div>
  );
}
