import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bomb, 
  Clock, 
  ShieldAlert, 
  RotateCcw, 
  Play, 
  BookOpen, 
  Volume2, 
  CheckCircle2, 
  Skull,
  HelpCircle,
  Eye,
  EyeOff
} from 'lucide-react';

import { GameStatus, GameDifficulty, ModuleType, WireState } from './types';
import { 
  playTick, 
  playSuccessSound, 
  playExplosionSound, 
  playStrikeSound, 
  playSolvedSound 
} from './utils/audio';

import Manual from './components/Manual';
import WireModule from './components/WireModule';
import KeypadModule from './components/KeypadModule';
import SimonModule from './components/SimonModule';
import CipherModule from './components/CipherModule';

export default function App() {
  // Game states
  const [status, setStatus] = useState<GameStatus>(GameStatus.START);
  const [difficulty, setDifficulty] = useState<GameDifficulty>('MEDIUM');
  const [timer, setTimer] = useState<number>(180); // in seconds
  const [strikes, setStrikes] = useState<number>(0);
  const [causeOfExplosion, setCauseOfExplosion] = useState<string>('');
  
  // Bomb configuration
  const [serialNumber, setSerialNumber] = useState<string>('');
  const [batteries, setBatteries] = useState<number>(2);
  const [hasFRK, setHasFRK] = useState<boolean>(false);
  const [hasCAR, setHasCAR] = useState<boolean>(false);
  const [hasSND, setHasSND] = useState<boolean>(false);

  // Module state variables
  const [wires, setWires] = useState<WireState[]>([]);
  const [correctWireIndex, setCorrectWireIndex] = useState<number>(-1);
  const [keypadSymbols, setKeypadSymbols] = useState<string[]>([]);
  const [cipherQuestion, setCipherQuestion] = useState<string>('');
  const [cipherAnswer, setCipherAnswer] = useState<string>('');
  
  // Solved tracking
  const [solvedModules, setSolvedModules] = useState<Record<ModuleType, boolean>>({
    [ModuleType.WIRES]: false,
    [ModuleType.KEYPAD]: false,
    [ModuleType.SIMON]: false,
    [ModuleType.CIPHER]: false,
  });

  // UI state
  const [showManual, setShowManual] = useState<boolean>(true);
  const [shakeBomb, setShakeBomb] = useState<boolean>(false);

  // Start ticking context helper
  const activateAudio = () => {
    playTick(1000, 0.05);
  };

  // Generate a random bomb setup
  const generateNewBomb = (diff: GameDifficulty) => {
    // 1. Setup metadata
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const nums = '0123456789';
    const p1 = chars[Math.floor(Math.random() * chars.length)] + nums[Math.floor(Math.random() * nums.length)];
    const p2 = nums[Math.floor(Math.random() * nums.length)] + chars[Math.floor(Math.random() * chars.length)];
    const p3 = nums[Math.floor(Math.random() * nums.length)]; // Last char is always a digit!
    const sNum = `${p1}-${p2}-${p3}`;
    setSerialNumber(sNum);

    const bat = Math.floor(Math.random() * 3) + 1; // 1 to 3 batteries
    setBatteries(bat);

    const frk = Math.random() > 0.5;
    const car = Math.random() > 0.5;
    const snd = Math.random() > 0.6;
    setHasFRK(frk);
    setHasCAR(car);
    setHasSND(snd);

    const isLastOdd = Number(p3) % 2 !== 0;

    // 2. Setup Timer based on difficulty
    let gameTime = 180; // MEDIUM
    if (diff === 'EASY') gameTime = 240;
    if (diff === 'HARD') gameTime = 150;
    setTimer(gameTime);
    setStrikes(0);
    setCauseOfExplosion('');

    // 3. Reset solved states
    const initialSolved: Record<ModuleType, boolean> = {
      [ModuleType.WIRES]: false,
      [ModuleType.KEYPAD]: false,
      [ModuleType.SIMON]: false,
      [ModuleType.CIPHER]: false,
    };
    // If EASY, auto-solve Simon and Cipher so we don't need them
    if (diff === 'EASY') {
      initialSolved[ModuleType.SIMON] = true;
      initialSolved[ModuleType.CIPHER] = true;
    }
    // If MEDIUM, auto-solve Cipher so we don't need it
    if (diff === 'MEDIUM') {
      initialSolved[ModuleType.CIPHER] = true;
    }
    setSolvedModules(initialSolved);

    // 4. Setup Wires
    const wireColors: ('red' | 'blue' | 'yellow' | 'black' | 'white')[] = ['red', 'blue', 'yellow', 'black', 'white'];
    const generatedWires: WireState[] = [];
    for (let i = 0; i < 5; i++) {
      const color = wireColors[Math.floor(Math.random() * wireColors.length)];
      generatedWires.push({
        id: i + 1,
        color,
        isCut: false
      });
    }
    setWires(generatedWires);

    // Calculate correct wire
    const hasRed = generatedWires.some(w => w.color === 'red');
    const hasYellow = generatedWires.some(w => w.color === 'yellow');
    const blueCount = generatedWires.filter(w => w.color === 'blue').length;
    const hasBlack = generatedWires.some(w => w.color === 'black');

    let correctIdx = 4; // Default to last wire
    if (isLastOdd && hasRed) {
      correctIdx = 2; // 3rd wire
    } else if (!hasYellow && blueCount === 2) {
      // Last blue wire
      for (let i = generatedWires.length - 1; i >= 0; i--) {
        if (generatedWires[i].color === 'blue') {
          correctIdx = i;
          break;
        }
      }
    } else if (hasBlack) {
      correctIdx = generatedWires.findIndex(w => w.color === 'black');
    }
    setCorrectWireIndex(correctIdx);

    // 5. Setup Keypad
    const allSymbols = ['★', 'Ω', 'Ψ', '⚡', '❄', '☀', '✿', '▲', '◆', '●'];
    // pick 4 unique random symbols
    const selectedSymbols: string[] = [];
    while (selectedSymbols.length < 4) {
      const sym = allSymbols[Math.floor(Math.random() * allSymbols.length)];
      if (!selectedSymbols.includes(sym)) {
        selectedSymbols.push(sym);
      }
    }
    setKeypadSymbols(selectedSymbols);

    // 6. Setup Cipher
    const firstDigitMatch = sNum.match(/\d/);
    const firstDigit = firstDigitMatch ? Number(firstDigitMatch[0]) : 3;
    const lastDigit = Number(p3);

    const cipherOptions = [
      {
        question: `BATTERIES * 125 + LAST_DIGIT`,
        answer: (bat * 125 + lastDigit).toString()
      },
      {
        question: `FIRST_DIGIT * 200 - BATTERIES * 5`,
        answer: (firstDigit * 200 - bat * 5).toString()
      },
      {
        question: `BATTERIES * 50 + 640`,
        answer: (bat * 50 + 640).toString()
      }
    ];
    const chosenCipher = cipherOptions[Math.floor(Math.random() * cipherOptions.length)];
    setCipherQuestion(chosenCipher.question);
    setCipherAnswer(chosenCipher.answer);
  };

  // Start Game handler
  const startGame = () => {
    activateAudio();
    generateNewBomb(difficulty);
    setStatus(GameStatus.PLAYING);
  };

  // Restart handler
  const restartGame = () => {
    activateAudio();
    setStatus(GameStatus.START);
  };

  // Check victory condition
  useEffect(() => {
    if (status !== GameStatus.PLAYING) return;
    
    // Check if all active modules are solved
    const activeAndUnsolved = Object.entries(solvedModules).filter(([key, val]) => {
      if (difficulty === 'EASY' && (key === ModuleType.SIMON || key === ModuleType.CIPHER)) {
        return false;
      }
      if (difficulty === 'MEDIUM' && key === ModuleType.CIPHER) {
        return false;
      }
      return !val;
    });

    if (activeAndUnsolved.length === 0) {
      setStatus(GameStatus.WON);
      playSuccessSound();
    }
  }, [solvedModules, status, difficulty]);

  // Countdown timer clock
  useEffect(() => {
    if (status !== GameStatus.PLAYING) return;

    const timerInterval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setCauseOfExplosion("УУЧЛААРАЙ, ХУГАЦАА ДУУСЛАА!");
          setStatus(GameStatus.EXPLODED);
          playExplosionSound();
          clearInterval(timerInterval);
          return 0;
        }

        // Ticking sounds that accelerate
        const total = difficulty === 'EASY' ? 240 : difficulty === 'MEDIUM' ? 180 : 150;
        const ratio = prev / total;
        if (ratio < 0.2) {
          // Extremely fast and high pitch ticks
          playTick(1200, 0.06);
        } else if (ratio < 0.5) {
          playTick(1000, 0.05);
        } else {
          playTick(800, 0.04);
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [status, difficulty]);

  // Handle a strike event
  const registerStrike = (reason?: string) => {
    playStrikeSound();
    setShakeBomb(true);
    setTimeout(() => setShakeBomb(false), 500);

    setStrikes((prev) => {
      const nextStrikes = prev + 1;
      if (nextStrikes >= 3) {
        setCauseOfExplosion(reason || "АЛДААНЫ ХЯЗГААРТ ХҮРЛЭЭ!");
        setStatus(GameStatus.EXPLODED);
        playExplosionSound();
        return 3;
      }
      return nextStrikes;
    });
  };

  // Wires module cuts
  const handleWireCut = (wireId: number) => {
    if (solvedModules[ModuleType.WIRES]) return;

    // Play snip audio
    playTick(1500, 0.1);

    const wireIndex = wires.findIndex(w => w.id === wireId);
    
    // Set wire to cut
    const nextWires = wires.map(w => w.id === wireId ? { ...w, isCut: true } : w);
    setWires(nextWires);

    if (wireIndex === correctWireIndex) {
      // Solved wires!
      playSolvedSound();
      setSolvedModules(prev => ({ ...prev, [ModuleType.WIRES]: true }));
    } else {
      // Wrong wire cut! Boom or strike?
      registerStrike("БУРУУ УТАС ТАЙРЛАА!");
    }
  };

  const handleKeypadSolve = () => {
    playSolvedSound();
    setSolvedModules(prev => ({ ...prev, [ModuleType.KEYPAD]: true }));
  };

  const handleSimonSolve = () => {
    playSolvedSound();
    setSolvedModules(prev => ({ ...prev, [ModuleType.SIMON]: true }));
  };

  const handleCipherSolve = () => {
    playSolvedSound();
    setSolvedModules(prev => ({ ...prev, [ModuleType.CIPHER]: true }));
  };

  // Convert timer seconds to MM:SS
  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`min-h-screen bg-[#0a0a0a] flex flex-col justify-between text-gray-100 selection:bg-red-500/30 selection:text-white overflow-x-hidden transition-all duration-700 font-mono ${status === GameStatus.EXPLODED ? 'animate-flash-red' : ''}`}>
      {/* Top Navbar */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-md px-6 py-4 flex items-center justify-between shadow-md z-30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-950/40 border border-red-500/30 rounded-md text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.1)]">
            <Bomb className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-[0.2em] text-white uppercase font-mono">BOMB DEFUSE</h1>
            <p className="text-[9px] text-gray-500 tracking-widest">ТЭСРЭХ БӨМБӨГ СААРМАГЖУУЛАХ СИСТЕM // VER 4.1</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              activateAudio();
              setShowManual(prev => !prev);
            }}
            className="flex items-center gap-1.5 text-xs bg-white/5 border border-white/10 hover:border-red-500/50 hover:text-red-500 text-gray-300 px-3 py-1.5 transition duration-200"
          >
            {showManual ? <EyeOff className="w-3.5 h-3.5 text-red-400" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
            <span className="tracking-wider">Заавар {showManual ? 'нуух' : 'харах'}</span>
          </button>
          
          <div className="text-[9px] text-gray-500 bg-white/5 px-2.5 py-1 rounded-sm border border-white/5">
            SYS: 2026-07-09
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow flex p-6 gap-6 items-start max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {/* 1. START SCREEN */}
          {status === GameStatus.START && (
            <motion.div 
              key="start"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-6"
            >
              <div className="md:col-span-7 flex flex-col justify-center">
                <span className="text-red-500 font-bold tracking-[0.3em] text-xs uppercase mb-3 block">ХАСУУРТ ХАМГААЛАЛТЫН ТАСАГ</span>
                <h2 className="text-3xl md:text-4xl font-light tracking-[0.12em] text-white mb-5 uppercase leading-tight">
                  МЭРГЭЖЛИЙН БӨМБӨГ АЮУЛГҮЙ БОЛГОГЧ
                </h2>
                <p className="text-gray-400 text-xs leading-relaxed mb-8 max-w-xl font-mono">
                  Та утас тайрах, нууц тэмдэгт тайлах, гэрлийн алгоритм давтах зэрэг өндөр нарийвчлалтай логик модулиудыг ашиглан бөмбөгийг аюулгүй болгох хэрэгтэй. 
                  Буруу даралт бүр бөмбөгийг дэлбэрэхэд ойртуулна. Зааварчилгааг маш сайн уншаарай!
                </p>

                {/* Difficulty Selectors */}
                <div className="mb-8">
                  <span className="text-[10px] text-gray-500 block mb-3 uppercase tracking-widest">ТОГЛООМЫН ХҮНДРЭЛ СӨНГОХ:</span>
                  <div className="flex gap-3">
                    {[
                      { id: 'EASY', label: 'ХЯЛБАР', desc: '2 Модуль (Wires, Keypad) // 4 минут', color: 'border-white/10 text-gray-400 bg-white/5 hover:bg-white/10' },
                      { id: 'MEDIUM', label: 'ДУНДАЖ', desc: '3 Модуль (+ Simon Says) // 3 минут', color: 'border-white/10 text-gray-400 bg-white/5 hover:bg-white/10' },
                      { id: 'HARD', label: 'ХЭЦҮҮ', desc: '4 Модуль (Бүх Модуль) // 2.5 минут', color: 'border-white/10 text-gray-400 bg-white/5 hover:bg-white/10' }
                    ].map((diffOption) => (
                      <button
                        key={diffOption.id}
                        onClick={() => {
                          activateAudio();
                          setDifficulty(diffOption.id as GameDifficulty);
                        }}
                        className={`flex-1 text-left p-4 border transition-all duration-300 ${
                          difficulty === diffOption.id 
                            ? 'border-red-500 bg-red-950/10 text-red-500 scale-[1.02] shadow-[0_0_15px_rgba(239,68,68,0.15)]' 
                            : diffOption.color
                        }`}
                      >
                        <span className="block font-bold text-xs tracking-wider uppercase">{diffOption.label}</span>
                        <span className="block text-[9px] text-gray-500 mt-1.5 font-mono">{diffOption.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Start Button */}
                <button
                  onClick={startGame}
                  className="flex items-center justify-center gap-2 bg-transparent hover:bg-red-950/20 text-red-500 hover:text-red-400 border border-red-500/40 hover:border-red-500 font-bold text-sm py-4 px-8 tracking-[0.2em] transition duration-300 uppercase select-none active:scale-98"
                >
                  <Play className="w-4 h-4 fill-current" /> АЮУЛГҮЙ БОЛГОЛТЫГ ЭХЛҮҮЛЭХ
                </button>
              </div>

              {/* Simple Manual preview panel on the right of start screen */}
              <div className="md:col-span-5">
                <Manual />
              </div>
            </motion.div>
          )}

          {/* 2. PLAYING AND RESULTS SCREEN */}
          {(status === GameStatus.PLAYING || status === GameStatus.WON || status === GameStatus.EXPLODED) && (
            <motion.div 
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Column - The Bomb & Modules */}
              <div className={`${showManual ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col gap-6`}>
                
                {/* The Bomb Chassis */}
                <div className={`bg-[#0d0d0d] border border-white/10 p-5 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative ${shakeBomb ? 'animate-shake' : ''}`}>
                  
                  {/* Metal Rivets in corners for realism */}
                  <div className="absolute top-2 left-2 w-1.5 h-1.5 bg-white/10" />
                  <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-white/10" />
                  <div className="absolute bottom-2 left-2 w-1.5 h-1.5 bg-white/10" />
                  <div className="absolute bottom-2 right-2 w-1.5 h-1.5 bg-white/10" />

                  {/* Status dashboard bar inside the bomb */}
                  <div className="bg-black border border-white/5 p-4 mb-6 grid grid-cols-1 md:grid-cols-3 items-center gap-4">
                    
                    {/* Led Countdown Timer */}
                    <div className="flex flex-col items-center justify-center bg-[#090909] border border-white/5 p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Clock className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">ҮЛДЭХ ХУГАЦАА</span>
                      </div>
                      <span className={`text-4xl font-mono font-light tracking-widest ${timer < 30 ? 'text-red-500 animate-pulse drop-shadow-[0_0_12px_rgba(239,68,68,0.7)]' : 'text-red-600 drop-shadow-[0_0_8px_rgba(220,38,38,0.4)]'} select-none`}>
                        {formatTime(timer)}
                      </span>
                    </div>

                    {/* Mistakes/Strikes indicator */}
                    <div className="flex flex-col items-center justify-center bg-[#090909] border border-white/5 p-3">
                      <div className="flex items-center gap-1.5 mb-2">
                        <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">АЛДАА // ALERTS</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {[1, 2, 3].map((sIndex) => {
                          const isLit = strikes >= sIndex;
                          return (
                            <div key={sIndex} className="flex flex-col items-center gap-1">
                              <div className={`w-4 h-4 border transition-all duration-300 flex items-center justify-center ${
                                isLit 
                                  ? 'bg-red-600 border-red-500 shadow-[0_0_12px_rgba(220,38,38,0.8)] animate-pulse' 
                                  : 'bg-zinc-900 border-white/5'
                              }`}>
                                {isLit && <span className="text-[8px] font-bold text-white">X</span>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Metadata indicators (Serial, batteries, labels) */}
                    <div className="bg-[#090909] border border-white/5 p-3 text-[11px] space-y-2">
                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                        <span className="text-gray-500 text-[9px] tracking-wider">СЕРИЙН №</span>
                        <span className="text-white font-bold bg-white/5 border border-white/10 px-1.5 py-0.2">{serialNumber}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                        <span className="text-gray-500 text-[9px] tracking-wider">БАТЕРЕЙ</span>
                        <span className="text-white font-bold">🔋 x{batteries}</span>
                      </div>
                      <div className="flex justify-between items-center text-[8px] text-gray-500">
                        <span className="tracking-wider">ЛАБЕЛ:</span>
                        <div className="flex gap-1">
                          {hasFRK && <span className="bg-red-950/40 text-red-400 border border-red-900/30 px-1 font-bold">FRK</span>}
                          {hasCAR && <span className="bg-zinc-800 text-zinc-300 border border-white/10 px-1 font-bold">CAR</span>}
                          {hasSND && <span className="bg-zinc-800 text-zinc-300 border border-white/10 px-1 font-bold">SND</span>}
                          {!hasFRK && !hasCAR && !hasSND && <span>ХООСОН</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* The actual Module grid layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Wires Module */}
                    <div className="h-64">
                      <WireModule 
                        wires={wires} 
                        onCut={handleWireCut} 
                        isSolved={solvedModules[ModuleType.WIRES]} 
                      />
                    </div>

                    {/* Keypad Module */}
                    <div className="h-64">
                      <KeypadModule 
                        symbols={keypadSymbols} 
                        onSolve={handleKeypadSolve} 
                        onStrike={() => registerStrike("ТЭМДЭГТИЙН ДАРААЛАЛ АЛДАГДЛАА!")} 
                        isSolved={solvedModules[ModuleType.KEYPAD]} 
                      />
                    </div>

                    {/* Simon Says Module - Active if MEDIUM or HARD */}
                    {(difficulty === 'MEDIUM' || difficulty === 'HARD') && (
                      <div className="h-64">
                        <SimonModule 
                          strikes={strikes} 
                          onSolve={handleSimonSolve} 
                          onStrike={() => registerStrike("СИМОН ХЭЛЖ БАЙНА ШАЛГАЛТАД АЛДЛАА!")} 
                          isSolved={solvedModules[ModuleType.SIMON]} 
                        />
                      </div>
                    )}

                    {/* Cipher Module - Active if HARD */}
                    {difficulty === 'HARD' && (
                      <div className="h-64">
                        <CipherModule 
                          question={cipherQuestion} 
                          correctAnswer={cipherAnswer} 
                          onSolve={handleCipherSolve} 
                          onStrike={() => registerStrike("КОДЫН ТОГТООЛТ БУРУУ БАЙНА!")} 
                          isSolved={solvedModules[ModuleType.CIPHER]} 
                        />
                      </div>
                    )}
                  </div>

                </div>

              </div>

              {/* Right Column - Instruction Manual */}
              {showManual && (
                <div className="lg:col-span-5 flex flex-col h-full justify-start">
                  <Manual />
                </div>
              )}

              {/* 3. RESULT OVERLAYS (Victory/Defeat) */}
              <AnimatePresence>
                {status === GameStatus.WON && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6"
                  >
                    <motion.div
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0.95 }}
                      className="bg-[#0c0c0c] border border-emerald-500/30 p-8 max-w-lg w-full text-center shadow-[0_0_50px_rgba(16,185,129,0.15)] relative"
                    >
                      <div className="absolute top-4 right-4 text-[9px] font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-950/10 px-2.5 py-0.5">
                        {difficulty} ХҮНДРЭЛ
                      </div>

                      <div className="w-16 h-16 bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6 text-emerald-400">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>

                      <h3 className="text-2xl font-light tracking-[0.15em] text-emerald-400 uppercase mb-2">АМЖИЛТТАЙ АЮУЛГҮЙ БОЛЛОО!</h3>
                      <p className="text-[9px] text-gray-500 tracking-[0.1em] mb-6">BOMB DISARMED SUCCESSFULLY</p>

                      <div className="bg-black border border-white/5 p-4 mb-6 grid grid-cols-2 gap-4 text-left font-mono">
                        <div>
                          <span className="block text-[8px] text-gray-500 tracking-wider">ҮЛДЭГДЭЛ ХУГАЦАА</span>
                          <span className="block text-base font-bold text-white mt-1">{formatTime(timer)}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-gray-500 tracking-wider">АЛДААНЫ ТОО</span>
                          <span className="block text-base font-bold text-white mt-1">{strikes} / 3</span>
                        </div>
                      </div>

                      <p className="text-gray-400 text-xs leading-relaxed mb-8">
                        Мэргэжилтэн минь, таны мэргэжлийн хурд, логик чадвар болон гайхалтай анхаарал бөмбөгийг амжилттай унтрааж чадлаа! Сүйтгэгчдийн заль мэх танд ялагдлаа.
                      </p>

                      <button
                        onClick={restartGame}
                        className="w-full flex items-center justify-center gap-2 bg-transparent hover:bg-emerald-950/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/40 py-3.5 transition duration-300 tracking-[0.2em] font-bold uppercase"
                      >
                        <RotateCcw className="w-4 h-4" /> ДАХИН ТОГЛОХ
                      </button>
                    </motion.div>
                  </motion.div>
                )}

                {status === GameStatus.EXPLODED && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6"
                  >
                    <motion.div
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0.95 }}
                      className="bg-[#0c0c0c] border border-red-500/30 p-8 max-w-lg w-full text-center shadow-[0_0_50px_rgba(239,68,68,0.15)] relative"
                    >
                      <div className="absolute top-4 right-4 text-[9px] font-bold text-red-500 border border-red-500/20 bg-red-950/10 px-2.5 py-0.5">
                        {difficulty} ХҮНДРЭЛ
                      </div>

                      <div className="w-16 h-16 bg-red-950/20 border border-red-500/30 flex items-center justify-center mx-auto mb-6 text-red-500">
                        <Skull className="w-8 h-8" />
                      </div>

                      <h3 className="text-2xl font-light tracking-[0.15em] text-red-500 uppercase mb-2">БӨМБӨГ ДЭЛБЭРЛЭЭ!</h3>
                      <p className="text-[9px] text-gray-500 tracking-[0.1em] mb-6">DEVICE DETONATED</p>

                      <div className="bg-black border border-white/5 p-4 mb-6 text-left">
                        <span className="block text-[8px] text-gray-500 tracking-wider">ДЭЛБЭРСЭН ШАЛТГААН:</span>
                        <span className="block text-sm font-bold text-red-400 uppercase mt-1.5">
                          {causeOfExplosion || 'АЛДААНЫ ХЯЗГААРТ ХҮРЛЭЭ!'}
                        </span>
                      </div>

                      <p className="text-gray-400 text-xs leading-relaxed mb-8">
                        Харамсалтай нь дэлбэрэлтээс сэргийлж амжсангүй. Гэхдээ бууж өгөх хэрэггүй. Утасны хяналт болон Симоны дүрмийг дахин тунгааж дараагийн удаа илүү анхааралтай үзээрэй!
                      </p>

                      <button
                        onClick={restartGame}
                        className="w-full flex items-center justify-center gap-2 bg-transparent hover:bg-red-950/20 text-red-500 hover:text-red-400 border border-red-500/40 py-3.5 transition duration-300 tracking-[0.2em] font-bold uppercase"
                      >
                        <RotateCcw className="w-4 h-4" /> ДАХИН ОРОЛДОХ
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 px-6 py-4 flex flex-col md:flex-row items-center justify-between text-[10px] text-gray-500 gap-3 z-10">
        <div className="flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-red-500" />
          <span className="tracking-wide">СААРМАГЖУУЛАЛТЫН ТУСГАЙ СИМУЛЯТОР. САНАМСАРГҮЙ ЛОГИКИЙН ДАРААЛАЛ.</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="tracking-wide">САЛГАЛТ ТУТАМД ДҮРЭМ ШИНЭЧЛЭГДЭНЭ.</span>
          <span>•</span>
          <span className="tracking-wide">© 2026 BOMB DEFUSE. МОНГОЛ ХЭЛЭЭР.</span>
        </div>
      </footer>
    </div>
  );
}
