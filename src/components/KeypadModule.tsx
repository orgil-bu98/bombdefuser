import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { playTick, playSolvedSound } from '../utils/audio';

interface KeypadModuleProps {
  symbols: string[]; // Exactly 4 symbols
  onSolve: () => void;
  onStrike: () => void;
  isSolved: boolean;
}

export default function KeypadModule({ symbols, onSolve, onStrike, isSolved }: KeypadModuleProps) {
  const masterOrder = ['★', 'Ω', 'Ψ', '⚡', '❄', '☀', '✿', '▲', '◆', '●'];
  
  // Find correct sequence based on the master list
  const getCorrectSequence = () => {
    return [...symbols].sort((a, b) => masterOrder.indexOf(a) - masterOrder.indexOf(b));
  };

  const [correctSeq, setCorrectSeq] = useState<string[]>([]);
  const [pressedIndex, setPressedIndex] = useState<number>(0);
  const [buttonStates, setButtonStates] = useState<Record<string, 'idle' | 'pressed' | 'error'>>({});

  useEffect(() => {
    if (symbols.length > 0) {
      setCorrectSeq(getCorrectSequence());
      setPressedIndex(0);
      const initialStates: Record<string, 'idle' | 'pressed' | 'error'> = {};
      symbols.forEach(sym => {
        initialStates[sym] = 'idle';
      });
      setButtonStates(initialStates);
    }
  }, [symbols]);

  const handlePress = (sym: string) => {
    if (isSolved || buttonStates[sym] === 'pressed') return;

    const expectedSym = correctSeq[pressedIndex];

    if (sym === expectedSym) {
      // Correct button pressed
      playTick(1000, 0.1); // High pitch tick
      setButtonStates(prev => ({ ...prev, [sym]: 'pressed' }));
      
      const nextIndex = pressedIndex + 1;
      setPressedIndex(nextIndex);

      if (nextIndex === symbols.length) {
        // Solved!
        onSolve();
      }
    } else {
      // Wrong button pressed
      playTick(200, 0.3); // Low buzzer sound
      setButtonStates(prev => ({ ...prev, [sym]: 'error' }));
      onStrike();
      
      // Reset after brief delay
      setTimeout(() => {
        setPressedIndex(0);
        const resetStates: Record<string, 'idle' | 'pressed' | 'error'> = {};
        symbols.forEach(s => {
          resetStates[s] = 'idle';
        });
        setButtonStates(resetStates);
      }, 600);
    }
  };

  return (
    <div className="bg-[#0c0c0c] border border-white/10 p-4 flex flex-col justify-between h-full relative overflow-hidden font-mono">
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
      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
        <span className="text-[9px] font-mono font-bold tracking-widest text-gray-500 uppercase">MOD-02 // KEYPAD</span>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 ${isSolved ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse' : 'bg-red-500/20'}`} />
          <span className="text-[8px] font-mono text-gray-500">STATUS</span>
        </div>
      </div>

      {/* Indicator LED row */}
      <div className="flex justify-center gap-3 mb-4 bg-black/40 p-2 border border-white/5">
        {symbols.map((sym, i) => {
          const isPressed = pressedIndex > i;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className={`w-3.5 h-1 transition-all duration-300 ${
                isPressed 
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' 
                  : buttonStates[sym] === 'error'
                  ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                  : 'bg-zinc-800'
              }`} />
              <span className="text-[7px] font-mono text-gray-500">LED-{i+1}</span>
            </div>
          );
        })}
      </div>

      {/* Grid of buttons */}
      <div className="grid grid-cols-2 gap-3 mb-2 flex-grow items-center">
        {symbols.map((sym, index) => {
          const state = buttonStates[sym] || 'idle';
          
          let btnClass = "bg-zinc-900/40 border border-white/10 text-gray-300 hover:border-red-500/50 hover:text-red-500 active:bg-black/60";
          if (state === 'pressed') {
            btnClass = "bg-emerald-950/20 border-emerald-500/30 text-emerald-400 cursor-default shadow-[0_0_10px_rgba(16,185,129,0.1)]";
          } else if (state === 'error') {
            btnClass = "bg-red-950/35 border-red-500/40 text-red-500 animate-shake";
          }

          return (
            <button
              key={index}
              onClick={() => handlePress(sym)}
              disabled={isSolved || state === 'pressed'}
              className={`h-16 text-2xl font-bold flex items-center justify-center transition-all duration-200 ${btnClass}`}
            >
              <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">{sym}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 text-center">
        <p className="text-[9px] text-gray-500 font-mono tracking-wide">
          {isSolved ? 'ТЭМДЭГТҮҮД ЗӨВ ДАРАГДСАН' : 'ДАРААЛЛААР НЬ ДАР'}
        </p>
      </div>
    </div>
  );
}
