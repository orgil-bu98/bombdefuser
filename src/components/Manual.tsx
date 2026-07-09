import React from 'react';
import { BookOpen, ShieldAlert, Award, ChevronDown, ChevronUp } from 'lucide-react';

interface ManualProps {
  onClose?: () => void;
}

export default function Manual({ onClose }: ManualProps) {
  const [openSection, setOpenSection] = React.useState<string | null>('intro');

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="bg-[#0e0e0e] border border-white/10 p-6 shadow-2xl text-gray-100 max-h-[85vh] overflow-y-auto font-mono">
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-red-500" />
          <h2 className="text-sm font-bold tracking-[0.15em] text-white uppercase">ЗААВАРЧИЛГАА // MANUAL</h2>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white text-xs bg-white/5 px-3 py-1.5 border border-white/10 transition"
          >
            Хаах
          </button>
        )}
      </div>

      <p className="text-gray-400 text-[11px] mb-6 leading-relaxed">
        Баяр хүргэе, мэргэжилтэн минь! Таны урд дэлбэрэхэд бэлэн байгаа хорлон сүйтгэх бөмбөг байна. 
        Доорх зааврыг маш анхааралтай уншиж, бөмбөгийн модулиудыг нэг нэгээр нь салгана уу. 
        Жижигхэн алдаа ч бөмбөгийг дэлбэлж мэднэ!
      </p>

      <div className="space-y-4">
        {/* Intro section */}
        <div className="border border-white/5 bg-black/50 overflow-hidden">
          <button 
            onClick={() => toggleSection('intro')}
            className="w-full flex items-center justify-between p-4 font-bold text-xs text-gray-300 hover:bg-white/5 transition text-left"
          >
            <span className="flex items-center gap-2 tracking-wider">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              ҮНДЭСНЭЭСЭЭ ХОЛБООТОЙ ХАВСРАЛТУУД
            </span>
            {openSection === 'intro' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {openSection === 'intro' && (
            <div className="p-4 border-t border-white/5 text-[10px] space-y-2.5 text-gray-400 bg-[#090909] leading-relaxed">
              <p>📍 <strong className="text-white">Серийн Дугаар (Serial Number):</strong> Бөмбөгний дээд хэсэгт байрлах 6 оронтой код (жишээ нь: <code className="text-red-400 bg-black border border-white/5 px-1.5 py-0.5 rounded font-mono">5X-2A3</code>). Сүүлчийн тэмдэгт нь сондгой тоо юу эсвэл тэгш тоо юу гэдгийг анхаарна уу.</p>
              <p>📍 <strong className="text-white">Батерей (Batteries):</strong> Бөмбөгөн дээр хэдэн батерей суурилуулсныг харна уу. Энэ нь кодыг тайлахад хэрэг болно.</p>
              <p>📍 <strong className="text-white">Индикатор (Indicators):</strong> Бөмбөгөн дээр ассан улаан гэрэлтэй үсгэн тэмдэглэгээнүүд (жишээ нь: <code className="text-red-400 bg-black border border-white/5 px-1.5 py-0.5 rounded font-mono">FRK</code>, <code className="text-red-400 bg-black border border-white/5 px-1.5 py-0.5 rounded font-mono">CAR</code>). тэдгээр нь зарим дүрмүүдэд нөлөөлнө.</p>
            </div>
          )}
        </div>

        {/* Wires Module */}
        <div className="border border-white/5 bg-black/50 overflow-hidden">
          <button 
            onClick={() => toggleSection('wires')}
            className="w-full flex items-center justify-between p-4 font-bold text-xs text-gray-300 hover:bg-white/5 transition text-left"
          >
            <span className="tracking-wider">🔌 МОДУЛЬ 1: ӨНГӨТ УТАСНУУД</span>
            {openSection === 'wires' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {openSection === 'wires' && (
            <div className="p-4 border-t border-white/5 text-[10px] space-y-3 text-gray-400 bg-[#090909] leading-relaxed">
              <p>5 өнгөт утас байна. Доорх дүрмүүдийг дээрээс нь доош нь дарааллаар нь шалгаж, хамгийн түрүүнд тохирсон дүрмийн дагуу <strong className="text-red-400">зөвхөн ганц утсыг</strong> тайрна уу:</p>
              
              <ul className="list-decimal list-inside space-y-2.5 pl-2 border-l-2 border-red-500/30">
                <li>Хэрэв серийн дугаарын сүүлчийн тэмдэгт нь <strong className="text-red-400">сондгой тоо</strong> бөгөөд утаснууд дунд <strong className="text-red-400">ядаж 1 УЛААН</strong> утас байгаа бол, <strong className="text-white">3 ДАХЬ утас</strong>-ыг тайр.</li>
                <li>Үгүй бол, хэрэв утаснууд дунд <strong className="text-yellow-400">ШАР утас байхгүй</strong> бөгөөд <strong className="text-blue-400">ХӨХ утас яг 2 ширхэг</strong> байвал, <strong className="text-white">хамгийн сүүлчийн ХӨХ утас</strong>-ыг тайр.</li>
                <li>Үгүй бол, хэрэв утаснууд дунд <strong className="text-gray-300">ядаж 1 ХАР</strong> утас байвал, <strong className="text-white">ХАМГИЙН ЭХНИЙ ХАР утас</strong>-ыг тайр.</li>
                <li>Дээрх нөхцөлүүдийн аль нь ч биелэхгүй бол, хамгийн <strong className="text-white">СҮҮЛЧИЙН утас</strong>-ыг тайр.</li>
              </ul>
              <p className="text-[9px] text-red-500 italic">Буруу утас тайрвал шууд АЛДАА (Strike) тооцогдоно!</p>
            </div>
          )}
        </div>

        {/* Keypad Module */}
        <div className="border border-white/5 bg-black/50 overflow-hidden">
          <button 
            onClick={() => toggleSection('keypad')}
            className="w-full flex items-center justify-between p-4 font-bold text-xs text-gray-300 hover:bg-white/5 transition text-left"
          >
            <span className="tracking-wider">⌨️ МОДУЛЬ 2: ТЭМДЭГТИЙН ТОВЧЛУУР</span>
            {openSection === 'keypad' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {openSection === 'keypad' && (
            <div className="p-4 border-t border-white/5 text-[10px] space-y-3 text-gray-400 bg-[#090909] leading-relaxed">
              <p>Энд 4 ширхэг сонин тэмдэгт бүхий товч байна. Тэднийг доорх ерөнхий жагсаалтад орсон дарааллаар нь <strong className="text-red-500">зүүнээс баруун тийш (эхнээс нь дуустал)</strong> дарах ёстой:</p>
              
              <div className="bg-black p-3 text-center border border-white/5 flex justify-center gap-2 text-md font-bold text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.05)]">
                ★ ➔ Ω ➔ Ψ ➔ ⚡ ➔ ❄ ➔ ☀ ➔ ✿ ➔ ▲ ➔ ◆ ➔ ●
              </div>
              
              <p className="text-[9px] text-gray-500">
                Жишээлбэл, хэрэв товчлуур дээр <span className="text-white">◆, Ω, ⚡, ●</span> байвал дараалал нь <span className="text-red-400 font-bold">Ω ➔ ⚡ ➔ ◆ ➔ ●</span> байна.
              </p>
            </div>
          )}
        </div>

        {/* Simon Says Module */}
        <div className="border border-white/5 bg-black/50 overflow-hidden">
          <button 
            onClick={() => toggleSection('simon')}
            className="w-full flex items-center justify-between p-4 font-bold text-xs text-gray-300 hover:bg-white/5 transition text-left"
          >
            <span className="tracking-wider">🔴 МОДУЛЬ 3: СИМОН ХЭЛЖ БАЙНА</span>
            {openSection === 'simon' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {openSection === 'simon' && (
            <div className="p-4 border-t border-white/5 text-[10px] space-y-3 text-gray-400 bg-[#090909] leading-relaxed">
              <p>Гэрэл анивчсан өнгоний дарааллыг та зөрүүлж дарах ёстой. Гэхдээ таны авсан <strong className="text-red-500">Алдаа (Strike)</strong>-ны тооноос хамааран хөрвөх дараалал өөрчлөгдөнө:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-[9px]">
                <div className="p-2.5 bg-black border border-white/5">
                  <p className="font-bold text-red-500 mb-1.5">0 Алдаатай:</p>
                  <p>🔴 ➔ 🔵 Хөх</p>
                  <p>🔵 ➔ 🔴 Улаан</p>
                  <p>🟡 ➔ 🟢 Ногоон</p>
                  <p>🟢 ➔ 🟡 Шар</p>
                </div>

                <div className="p-2.5 bg-black border border-white/5">
                  <p className="font-bold text-red-400 mb-1.5">1 Алдаатай:</p>
                  <p>🔴 ➔ 🟢 Ногоон</p>
                  <p>🔵 ➔ 🟡 Шар</p>
                  <p>🟡 ➔ 🔵 Хөх</p>
                  <p>🟢 ➔ 🔴 Улаан</p>
                </div>

                <div className="p-2.5 bg-black border border-white/5">
                  <p className="font-bold text-red-300 mb-1.5">2 Алдаатай:</p>
                  <p>🔴 ➔ 🟡 Шар</p>
                  <p>🔵 ➔ 🟢 Ногоон</p>
                  <p>🟡 ➔ 🔴 Улаан</p>
                  <p>🟢 ➔ 🔵 Хөх</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cipher Screen */}
        <div className="border border-white/5 bg-black/50 overflow-hidden">
          <button 
            onClick={() => toggleSection('cipher')}
            className="w-full flex items-center justify-between p-4 font-bold text-xs text-gray-300 hover:bg-white/5 transition text-left"
          >
            <span className="tracking-wider">🔢 МОДУЛЬ 4: МАТЕМАТИК КОД</span>
            {openSection === 'cipher' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {openSection === 'cipher' && (
            <div className="p-4 border-t border-white/5 text-[10px] space-y-3 text-gray-400 bg-[#090909] leading-relaxed">
              <p>Дэлгэц дээр заасан томьёоны дагуу 4 оронтой кодыг бодож гаргаад, тооны машин дээр оруулаад <strong className="text-red-500">ENTER</strong> дарж баталгаажуулна уу.</p>
              
              <div className="p-3 bg-black border border-white/5 space-y-2">
                <p>💡 <strong className="text-white">Томьёо:</strong> <code className="text-red-400 font-bold font-mono">Асуултын дүрмийн тооцоолол</code></p>
                <p>Жишээ нь, дэлгэцэн дээр <code className="text-red-400">"Batteries * 125 + Last Digit"</code> гэж байвал:</p>
                <p>Бөмбөг дээр 3 батарей байгаа бөгөөд Серийн дугаарын сүүлийн тоо 7 бол:</p>
                <p className="font-mono text-red-500 text-center text-xs font-bold bg-[#090909] border border-white/5 py-1">3 * 125 + 7 = 382</p>
                <p className="text-gray-500">Хариу нь <code className="text-white">382</code> байна. Хэрэв дөрвөн оронтой биш бол урд нь орон нэмэхгүйгээр шууд <code className="text-white">382</code>-ийг шивнэ.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 p-4 bg-red-950/20 border border-red-500/30 flex items-center gap-3">
        <Award className="w-8 h-8 text-red-500 flex-shrink-0" />
        <div className="text-[10px] text-gray-400 leading-normal">
          <strong>Түншлэлийн тоглолт:</strong> Энэ тоглоомыг найзтайгаа хамтарч тогловол бүр гоё! 
          Нэг нь бөмбөгөө харж удирдаад, нөгөө нь зааврыг харж зааварлавал яг л жинхэнэ 
          бөмбөг аюулгүй болгогч баг шиг байх болно.
        </div>
      </div>
    </div>
  );
}

