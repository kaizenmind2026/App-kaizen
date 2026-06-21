import React from "react";
import { Sparkles, Heart, DollarSign, ArrowRight, ShieldCheck } from "lucide-react";

interface WelcomeProps {
  onStart: () => void;
  isStarting: boolean;
}

export const InterviewWelcome: React.FC<WelcomeProps> = ({ onStart, isStarting }) => {
  return (
    <div className="font-sans text-[#1a2e35] max-w-2xl mx-auto flex flex-col items-center text-center py-12 px-6">
      {/* Visual Avatar Representation of Clara */}
      <div className="relative mb-8 group">
        <div className="absolute inset-0 bg-amber-400/20 rounded-full blur-xl scale-95 group-hover:scale-105 transition-transform duration-300"></div>
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 border-2 border-amber-300 relative flex items-center justify-center text-amber-800 shadow-md">
          <span className="text-4xl font-display font-extrabold select-none">Cl</span>
          <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1.5 rounded-full border border-white shadow-sm">
            <Heart className="w-4 h-4 fill-current text-white animate-pulse" />
          </div>
        </div>
      </div>

      <span className="text-xs font-bold text-amber-700 uppercase tracking-widest bg-amber-50 px-3/5 py-1.5 rounded-full border border-amber-100 mb-4 inline-flex items-center gap-1">
        <Sparkles className="w-3.5 h-3.5 fill-current" />
        Coach de Metas & Finanzas de ClearMap
      </span>

      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#112420] tracking-tight leading-tight mb-4">
        Alcanzá tus sueños con un plan que cuide tu bolsillo y tu calma.
      </h1>

      <p className="text-[#3b514d] text-base leading-relaxed max-w-lg mb-8">
        Clara no es una calculadora fría ni una agenda aburrida. Es tu aliada empática. Te ayuda a diseñar tu mapa de ruta, identificar gastos fantasma ("canillas") y te acompaña día a día a sostener tu meta.
      </p>

      {/* Trust factors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mb-10 max-w-xl text-left">
        <div className="p-4 rounded-2xl bg-white border border-[#eaeaea] shadow-sm">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2.5">
            <DollarSign className="w-4.5 h-4.5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Plan Real</h4>
          <p className="text-xs text-gray-600 mt-1 leading-normal">
            Calculamos tus números de forma honesta y amigable.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#eaeaea] shadow-sm">
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-2.5">
            <Heart className="w-4.5 h-4.5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Apoyo Humano</h4>
          <p className="text-xs text-gray-600 mt-1 leading-normal">
            Te sostenemos si te desinflás y celebramos cada micro-paso.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#eaeaea] shadow-sm">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-2.5">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Privado y Seguro</h4>
          <p className="text-xs text-gray-600 mt-1 leading-normal">
            Tus datos quedan guardados de forma segura en tu navegador.
          </p>
        </div>
      </div>

      <button
        onClick={onStart}
        disabled={isStarting}
        className="px-8 py-4 rounded-2xl bg-[#1e3e3b] hover:bg-[#152c2a] text-white font-semibold text-sm flex items-center gap-2 group shadow-md hover:shadow-lg transition-all animate-bounce cursor-pointer"
        id="btn-start-welcome"
      >
        {isStarting ? "Iniciando conversación..." : "Conversar con Clara y Empezar"}
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>

      <span className="text-[11px] text-gray-400 mt-4 font-mono">
        Entrevista inicial de 10 pasos • Toma menos de 5 minutos
      </span>
    </div>
  );
};
