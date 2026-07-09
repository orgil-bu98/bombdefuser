import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Play } from 'lucide-react';
import { playTick } from '../utils/audio';

type Color = 'red' | 'blue' | 'yellow' | 'green';

interface SimonModuleProps {
  strikes: number;
  onSolve: () => void;
  onStrike: () => void;
  isSolved: boolean;
}

export default function SimonModule({ strikes, onSolve, onStrike, isSolved }: SimonModuleProps) {
  const colors: Color[] = ['red', 'blue', 'yellow', 'green'];
  
  // Mapping of Simon Says colors depending on the strikes
  const getCorrectMapping = (color: Color, currentStrikes: number): Color => {
    const s = Math.min(currentStrikes, 2);
    if (s === 0) {
      const mapping: Record<Color, Color> = { red: 'blue', blue: 'red', yellow: 'green', green: 'yellow' };
      return mapping[color];
    } else if (s === 1) {
      const mapping: Record<Color, Color> = { red: 'green', blue: 'yellow', yellow: 'blue', green: 'red' };
      return mapping[color];
    } else {
      const mapping: Record<Color, Color> = { red: 'yellow', blue: 'green', yellow: 'red', green: 'blue' };
      return mapping[color];
    }
  };

  const [sequence, setSequence] = useState<Color[]>([]);
  const [playerSequence, setPlayerSequence] = useState<Color[]>([]);
  const [activeFlash, setActiveFlash] = useState<Color | null>(null);
  const [isPlayingSequence, setIsPlayingSequence] = useState<boolean>(false);
  const [stage, setStage] = useState<number>(1); // 1, 2, or 3. Complete stage 3 to solve
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    generateNewSequence();
    return () => {
      isMounted.current = false;
    };
  }, []);

  const generateNewSequence = () => {
    // Generate a sequence of 3 colors for stages
    const seq: Color[] = [];
    for (let i = 0; i < 3; i++) {
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      seq.push(randomColor);
    }
    setSequence(seq);
    setStage(1);
    setPlayerSequence([]);
    // Play the sequence for stage 1
    setTimeout(() => playSequence(seq, 1), 500);
  };

  const playSequence = async (seq: Color[], currentStage: number) => {
    if (isSolved || !isMounted.current) return;
    setIsPlayingSequence(true);
    
    // Play only up to the current stage length
    const activeSeq = seq.slice(0, currentStage);
    
    for (let i = 0; i < activeSeq.length; i++) {
      if (!isMounted.current) return;
      const color = activeSeq[i];
      
      // Flash ON
      setActiveFlash(color);
      playColorSound(color);
      await new Promise(resolve => setTimeout(resolve, 400));
      
      // Flash OFF
      setActiveFlash(null);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    if (isMounted.current) {
      setIsPlayingSequence(false);
    }
  };

  const playColorSound = (color: Color) => {
    const frequencies: Record<Color, number> = {
      red: 329.63,    // E4
      blue: 392.00,   // G4
      yellow: 440.00, // A4
      green: 523.25   // C5
    };
    playTick(frequencies[color], 0.25);
  };

  const handleColorClick = (color: Color) => {
    if (isSolved || isPlayingSequence) return;

    playColorSound(color);
    
    const nextPlayerSeq = [...playerSequence, color];
    setPlayerSequence(nextPlayerSeq);

    const currentIndex = nextPlayerSeq.length - 1;
    const expectedInputColor = sequence[currentIndex];
    
    // Map expected input depending on strikes
    const correctMappedColor = getCorrectMapping(expectedInputColor, strikes);

    if (color === correctMappedColor) {
      // Correct click
      if (nextPlayerSeq.length === stage) {
        // Stage completed!
        if (stage === 3) {
          // Module Solved!
          onSolve();
        } else {
          // Go to next stage
          setStage(prev => prev + 1);
          setPlayerSequence([]);
          setIsPlayingSequence(true);
          setTimeout(() => {
            playSequence(sequence, stage + 1);
          }, 800);
        }
      }
    } else {
      // Wrong click
      onStrike();
      setPlayerSequence([]);
      setIsPlayingSequence(true);
      // Trigger a visual shake or alarm, then replay the current stage
      setTimeout(() => {
        playSequence(sequence, stage);
      }, 1000);
    }
  };

  // Class strings for Simon buttons
  const colorClasses = {
    red: {
      normal: 'bg-red-950/20 border-red-500/30 hover:bg-red-900/25 shadow-[0_0_10px_rgba(239,68,68,0.05)]',
      active: 'bg-red-500 border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.6)] scale-95 brightness-125'
    },
    blue: {
      normal: 'bg-blue-950/20 border-blue-500/30 hover:bg-blue-900/25 shadow-[0_0_10px_rgba(59,130,246,0.05)]',
      active: 'bg-blue-500 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.6)] scale-95 brightness-125'
    },
    yellow: {
      normal: 'bg-yellow-950/20 border-yellow-500/30 hover:bg-yellow-900/25 shadow-[0_0_10px_rgba(234,179,8,0.05)]',
      active: 'bg-yellow-500 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.6)] scale-95 brightness-125'
    },
    green: {
      normal: 'bg-green-950/20 border-green-500/30 hover:bg-green-900/25 shadow-[0_0_10px_rgba(34,197,94,0.05)]',
      active: 'bg-green-500 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.6)] scale-95 brightness-125'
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
        <span className="text-[9px] font-mono font-bold tracking-widest text-gray-500 uppercase">MOD-03 // SIMON</span>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 ${isSolved ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse' : 'bg-red-500/20'}`} />
          <span className="text-[8px] font-mono text-gray-500">STATUS</span>
        </div>
      </div>

      {/* Stage Indicators */}
      <div className="flex justify-between items-center mb-2 px-1">
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-mono text-gray-500">STAGE // {stage}/3</span>
          <div className="flex gap-1">
            {[1, 2, 3].map((step) => (
              <div 
                key={step} 
                className={`w-1.5 h-1.5 transition-all duration-300 ${
                  stage > step || isSolved
                    ? 'bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.8)]' 
                    : stage === step 
                    ? 'bg-red-500 animate-pulse' 
                    : 'bg-zinc-800'
                }`} 
              />
            ))}
          </div>
        </div>
        
        {/* Replay Button */}
        <button
          onClick={() => !isPlayingSequence && !isSolved && playSequence(sequence, stage)}
          disabled={isPlayingSequence || isSolved}
          className="text-[8px] font-mono bg-white/5 border border-white/10 px-2 py-1 text-gray-400 hover:text-white disabled:opacity-30 flex items-center gap-1 transition"
        >
          <Play className="w-2 h-2" /> ДАХИН ХАРАХ
        </button>
      </div>

      {/* Simon Pad Grid */}
      <div className="flex justify-center items-center flex-grow py-2">
        <div className="relative w-40 h-40 rounded-full border border-white/5 bg-black p-2 flex items-center justify-center shadow-inner overflow-hidden">
          {/* Central Plate */}
          <div className="absolute w-16 h-16 rounded-full bg-black border border-white/10 z-10 flex flex-col items-center justify-center">
            <span className="text-[8px] font-mono text-gray-500 tracking-tighter">SIMON</span>
            <span className="text-[8px] font-mono font-bold text-red-500 uppercase tracking-wider">{isPlayingSequence ? 'ХАР...' : 'ДАР'}</span>
          </div>

          {/* Quadrants Grid */}
          <div className="grid grid-cols-2 gap-2 w-full h-full rotate-45">
            {colors.map((color) => {
              const isActive = activeFlash === color;
              const classes = colorClasses[color];
              
              return (
                <button
                  key={color}
                  onClick={() => handleColorClick(color)}
                  disabled={isPlayingSequence || isSolved}
                  className={`w-full h-full rounded-tl-full border transition-all duration-150 ${
                    isActive ? classes.active : classes.normal
                  } ${isPlayingSequence ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  style={{
                    transformOrigin: 'bottom right'
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-2 text-center">
        <p className="text-[9px] text-gray-500 font-mono tracking-wide">
          {isSolved ? 'АМЖИЛТТАЙ ДАВТЛАА' : `АЛДАА: ${strikes} // ДҮРМЭЭР ХӨРВҮҮЛЭЭРЭЙ`}
        </p>
      </div>
    </div>
  );
}
