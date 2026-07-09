import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Flame } from 'lucide-react';
import { WireState } from '../types';

interface WireModuleProps {
  wires: WireState[];
  onCut: (wireId: number) => void;
  isSolved: boolean;
}

export default function WireModule({ wires, onCut, isSolved }: WireModuleProps) {
  // Wire color mapping to CSS classes
  const colorMap = {
    red: '#ef4444',
    blue: '#3b82f6',
    yellow: '#eab308',
    black: '#1e293b',
    white: '#f1f5f9',
  };

  const glowMap = {
    red: 'shadow-red-500/50',
    blue: 'shadow-blue-500/50',
    yellow: 'shadow-yellow-500/50',
    black: 'shadow-slate-500/50',
    white: 'shadow-slate-200/50',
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
        <span className="text-[9px] font-mono font-bold tracking-widest text-gray-500 uppercase">MOD-01 // WIRES</span>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 ${isSolved ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse' : 'bg-red-500/20'}`} />
          <span className="text-[8px] font-mono text-gray-500">STATUS</span>
        </div>
      </div>

      {/* Wires container */}
      <div className="flex justify-around items-center h-44 px-2 relative bg-black/40 border border-white/5">
        {wires.map((wire, idx) => {
          const isWireCut = wire.isCut;
          const wireColor = colorMap[wire.color];
          
          return (
            <div key={wire.id} className="relative flex flex-col items-center h-full w-12 group">
              {/* Upper Terminal */}
              <div className="w-3.5 h-2.5 bg-zinc-800 border border-white/5 z-10 flex items-center justify-center">
                <div className="w-1 h-1 bg-black" />
              </div>

              {/* Interactive wire area */}
              <div 
                className="flex-grow w-full relative flex items-center justify-center cursor-pointer"
                onClick={() => !isWireCut && onCut(wire.id)}
              >
                {!isWireCut ? (
                  // Hanging uncut wire
                  <svg className="w-full h-full absolute overflow-visible" viewBox="0 0 40 140" preserveAspectRatio="none">
                    <path
                      d="M 20 0 Q 36 70, 20 140"
                      fill="none"
                      stroke={wireColor}
                      strokeWidth="4"
                      strokeLinecap="round"
                      className="transition-all duration-300 group-hover:brightness-125"
                      style={{
                        filter: `drop-shadow(0px 2px 4px ${wireColor}30)`
                      }}
                    />
                  </svg>
                ) : (
                  // Cut wire halves
                  <div className="absolute inset-0 flex flex-col justify-between items-center py-2">
                    {/* Top half */}
                    <svg className="w-full h-20 overflow-visible" viewBox="0 0 40 80" preserveAspectRatio="none">
                      <path
                        d="M 20 0 Q 32 30, 36 45"
                        fill="none"
                        stroke={wireColor}
                        strokeWidth="4"
                        strokeLinecap="round"
                        style={{
                          filter: `drop-shadow(0px 2px 4px ${wireColor}30)`
                        }}
                      />
                    </svg>
                    
                    {/* Sparks or cut indicator */}
                    <motion.div 
                      initial={{ scale: 1, opacity: 1 }}
                      animate={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
                    >
                      <Flame className="w-4 h-4 text-red-500 animate-ping" />
                    </motion.div>

                    {/* Bottom half */}
                    <svg className="w-full h-20 overflow-visible" viewBox="0 0 40 80" preserveAspectRatio="none">
                      <path
                        d="M 32 35 Q 26 50, 20 80"
                        fill="none"
                        stroke={wireColor}
                        strokeWidth="4"
                        strokeLinecap="round"
                        style={{
                          filter: `drop-shadow(0px 2px 4px ${wireColor}30)`
                        }}
                      />
                    </svg>
                  </div>
                )}

                {/* Scissors Overlay on Hover */}
                {!isWireCut && (
                  <div className="absolute inset-0 bg-red-500/5 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-[8px] font-bold font-mono text-red-500 bg-black px-1.5 py-0.5 border border-red-500/30">ТАЙРАХ</span>
                  </div>
                )}
              </div>

              {/* Lower Terminal */}
              <div className="w-3.5 h-2.5 bg-zinc-800 border border-white/5 z-10 flex items-center justify-center">
                <div className="w-1 h-1 bg-black" />
              </div>
              
              {/* Wire Label */}
              <span className="text-[8px] font-mono text-gray-500 mt-1">{idx + 1}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-center">
        <p className="text-[9px] text-gray-500 font-mono tracking-wide">
          {isSolved ? 'БҮХ УТАС АЮУЛГҮЙ' : 'ЗӨВХӨН 1 УТСЫГ ТАЙР'}
        </p>
      </div>
    </div>
  );
}
