import React, { useState } from "react";
import { 
  Flame, 
  Plus, 
  History, 
  Award, 
  TrendingDown, 
  AlertTriangle, 
  Send 
} from "lucide-react";
import { CheckInLog } from "../types";

interface HistoryProps {
  streak: number;
  logs: CheckInLog[];
  onSubmitReflection: (text: string) => void;
  isAnalyzing: boolean;
}

export const CheckInHistory: React.FC<HistoryProps> = ({
  streak,
  logs,
  onSubmitReflection,
  isAnalyzing
}) => {
  const [reflection, setReflection] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflection.trim() || isAnalyzing) return;
    onSubmitReflection(reflection.trim());
    setReflection("");
  };

  return (
    <div className="font-sans text-[#1a2e35] flex flex-col gap-6">
      {/* Streak Fire Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center relative animate-pulse">
            <Flame className="w-7 h-7 text-amber-100 fill-current" />
          </div>
          <div>
            <div className="text-xs text-orange-100 uppercase tracking-wider font-semibold">
              Racha de Acompañamiento
            </div>
            <div className="font-display text-2xl font-extrabold mt-0.5 flex items-baseline gap-1">
              {streak} {streak === 1 ? "Día" : "Días"} 🔥
            </div>
          </div>
        </div>
        <div className="text-right text-xs bg-white/15 px-3 py-1.5 rounded-lg border border-white/10 max-w-[150px]">
          ¡Cada día que entrás a revisar tu plan es un paso ganado!
        </div>
      </div>

      {/* Manual Reflection Form */}
      <div className="p-5 rounded-2xl bg-[#fdfbfc] border border-[#e8e4df] shadow-sm">
        <h4 className="font-display text-base font-bold mb-1.5 flex items-center gap-1.5">
          <Award className="w-5 h-5 text-amber-500" />
          ¿Cómo te fue hoy?
        </h4>
        <p className="text-xs text-gray-500 mb-3.5 leading-relaxed">
          Escribí tu logro, lo que te costó, o simplemente contale a Clara lo que querés registrar. Ella te va a responder y aconsejar de inmediato.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            disabled={isAnalyzing}
            placeholder="Ej: Hoy logré llamar al banco para renegociar el préstamo..."
            className="w-full min-h-[70px] p-3 text-sm rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 resize-none bg-white placeholder-gray-400"
            rows={2}
          />
          <button
            type="submit"
            disabled={!reflection.trim() || isAnalyzing}
            className={`w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer ${
              !reflection.trim() || isAnalyzing
                ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                : "bg-amber-600 hover:bg-amber-700 text-white"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Contarle a Clara
          </button>
        </form>
      </div>

      {/* Historical Logs List */}
      <div className="p-5 rounded-2xl bg-white border border-[#eaeaea] shadow-sm flex-1 flex flex-col min-h-[220px]">
        <h4 className="font-display text-base font-bold mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-[#8c7a6e]" />
          Bitácora de Logros y Cambios
        </h4>

        {logs.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-[#fcfbfa] rounded-xl border border-dashed border-gray-100">
            <Award className="w-10 h-10 text-gray-300 mb-2" />
            <p className="text-xs text-gray-400 font-medium">Historial vacío</p>
            <p className="text-[11px] text-gray-300 mt-0.5">
              Los cambios en tu ClearMap y tus confesiones a Clara se guardarán acá.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 overflow-y-auto max-h-[300px] pr-1">
            {logs.map((log) => {
              // Icon representation by type
              let IconComp = Award;
              let bg = "bg-amber-50 border-amber-100 text-amber-700";
              
              if (log.type === "leak_closed") {
                IconComp = TrendingDown;
                bg = "bg-blue-50 border-blue-100 text-blue-700";
              } else if (log.type === "struggle") {
                IconComp = AlertTriangle;
                bg = "bg-orange-50 border-[#fed7aa] text-orange-700";
              }

              return (
                <div 
                  key={log.id} 
                  className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-colors ${bg}`}
                >
                  <div className="p-1.5 rounded-lg bg-white shrink-0 mt-0.5 shadow-sm">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider block">
                        {log.type === "leak_closed" ? "Canilla Cerrada" : log.type === "struggle" ? "Dificultad" : "Logro"}
                      </span>
                      <span className="text-[9px] text-gray-400 block font-mono shrink-0">
                        {log.date}
                      </span>
                    </div>
                    <p className="text-xs font-medium leading-relaxed mt-1 text-gray-800">
                      {log.text}
                    </p>
                    {log.valueText && (
                      <span className="inline-block px-2 py-0.5 text-[9px] font-bold rounded-md bg-white border mt-1 shadow-sm font-mono">
                        {log.valueText}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
