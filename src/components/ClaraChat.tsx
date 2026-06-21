import React, { useState, useRef, useEffect } from "react";
import { Send, User, Sparkles, Heart } from "lucide-react";
import { Message } from "../types";

interface ChatProps {
  messages: Message[];
  currentQuestionIndex: number;
  onSendMessage: (text: string) => void;
  isAnalyzing: boolean;
  userName?: string;
}

export const ClaraChat: React.FC<ChatProps> = ({
  messages,
  currentQuestionIndex,
  onSendMessage,
  isAnalyzing,
  userName
}) => {
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAnalyzing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isAnalyzing) return;
    onSendMessage(inputValue.trim());
    setInputValue("");
  };

  const handleChipClick = (chipText: string) => {
    if (isAnalyzing) return;
    onSendMessage(chipText);
  };

  // Build context-rich quick recommended suggestion chips based on active question index
  const getHelperChips = (): string[] => {
    if (currentQuestionIndex === 0) {
      return ["¡Empecemos! 🚀", "Hola Clara, contame de qué se trata"];
    }
    switch (currentQuestionIndex) {
      case 1:
        return [
          "Trabajo por mi cuenta",
          "Trabajo en relación de dependencia",
          "Estoy buscando trabajo actualmente"
        ];
      case 2:
        return [
          "Menos de $400.000 al mes",
          "Entre $400.000 y $800.000 al mes",
          "Más de $800.000 al mes"
        ];
      case 3:
        return [
          "Principalmente alquiler, servicios y comida",
          "Tengo pocos gastos fijos, vivo con mis papás",
          "Alquiler + cuotas o colegios"
        ];
      case 4:
        return [
          "No tengo ninguna deuda",
          "Sí, acumulo deudas de tarjetas / préstamos",
          "Tengo deudas menores que quiero saldar"
        ];
      case 5:
        return [
          "Vivo solo/a",
          "Vivo en familia y tengo hijos",
          "Vivo con pareja / amigos"
        ];
      case 6:
        return [
          "Ahorrar para un gran viaje",
          "Comprar una herramienta de trabajo / computadora",
          "Saldar mis deudas de tarjeta y estar en cero",
          "Armar un fondo de emergencia de 3 meses"
        ];
      case 7:
        return [
          "De acá a 3 meses",
          "En unos 6 meses",
          "De acá a un año",
          "No tengo fecha concreta todavía"
        ];
      case 8:
        return [
          "Para estar más tranquilo/a financieramente",
          "Para progresar e independizarme",
          "Para poder darle lo mejor a mi familia"
        ];
      case 9:
        return [
          "No lo intenté antes",
          "Lo intenté pero me desorganicé a mitad de camino",
          "Lo intenté pero un gasto imprevisto me quemó los ahorros"
        ];
      case 10:
        return [
          "Tengo miedo a cansarme o rendirme en el medio",
          "Me asusta que las emergencias me impidan ahorrar",
          "Tengo miedo de no ser capaz de controlarme"
        ];
      default:
        // When interview is finished (Check-Ins Mode)
        return [
          "¡Cerré una canilla de gasto! blocker 🚰",
          "Hoy logré dar un avance hacia mi meta ✨",
          "Hoy fue un día difícil, me costó mucho 😔",
          "Clara, ¿cómo viene mi plan de ahorro? 📊"
        ];
    }
  };

  const getInterviewStatusMessage = () => {
    if (currentQuestionIndex === 0) return "Comenzá tu diagnóstico";
    if (currentQuestionIndex >= 1 && currentQuestionIndex <= 5) {
      return `Entrevista: Bloque 1 - Tu situación real (Paso ${currentQuestionIndex} de 10)`;
    }
    if (currentQuestionIndex >= 6 && currentQuestionIndex <= 10) {
      return `Entrevista: Bloque 2 - Tu meta y tu "Por qué" (Paso ${currentQuestionIndex} de 10)`;
    }
    return "Check-in Diario y Asesoría con Clara";
  };

  const chips = getHelperChips();

  return (
    <div className="flex flex-col h-full bg-[#fcfbfa] rounded-2xl border border-[#eceae6] shadow-sm overflow-hidden text-[#1a2e35] font-sans">
      {/* Mini state header inside Chat container */}
      <div className="px-5 py-3.5 bg-white border-b border-[#ededed] flex justify-between items-center gap-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-extrabold relative">
            Cl
            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white"></span>
          </div>
          <div>
            <div className="text-xs font-bold font-display text-gray-800">Clara</div>
            <div className="text-[10px] text-gray-400 font-medium">Asistente de metas en línea</div>
          </div>
        </div>
        <span className="text-[10px] font-bold bg-[#f1f6f4] text-emerald-800 border border-[#d6e5df] px-2.5 py-1 rounded-full uppercase tracking-wider">
          {getInterviewStatusMessage()}
        </span>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
        {messages.map((m) => {
          const isAssistant = m.role === "assistant";
          return (
            <div
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${
                isAssistant ? "self-start" : "self-end flex-row-reverse"
              }`}
            >
              {/* Profile icon bubble */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                  isAssistant
                    ? "bg-amber-100 border border-amber-200 text-amber-800"
                    : "bg-emerald-700 border border-emerald-600 text-white"
                }`}
              >
                {isAssistant ? (
                  <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                ) : (
                  <User className="w-3.5 h-3.5 text-emerald-100" />
                )}
              </div>

              <div
                className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  isAssistant
                    ? "bg-white border border-[#eaeaea] text-[#1a2e35] rounded-tl-none"
                    : "bg-[#1e3e3b] text-white rounded-tr-none"
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>
                <div
                  className={`text-[9px] mt-1 text-right font-mono ${
                    isAssistant ? "text-gray-400" : "text-white/60"
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing indicator inside the feed */}
        {isAnalyzing && (
          <div className="flex gap-3 max-w-[80%] self-start">
            <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-[#eaeaea] text-gray-500 rounded-tl-none flex items-center gap-1.5 shadow-sm text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              Clara está anotando tus finanzas...
            </div>
          </div>
        )}

        {/* Scroll helper */}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Chips block */}
      {chips.length > 0 && !isAnalyzing && (
        <div className="px-4 py-2 border-t border-dashed border-[#eaeaea] bg-white shrink-0">
          <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto py-1 justify-start">
            {chips.map((chip, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#fcf6ee] hover:bg-amber-100/70 text-amber-900 border border-[#f3e1cb] hover:border-amber-400/50 transition-all cursor-pointer whitespace-nowrap"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Submit form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 bg-white border-t border-[#ededed] flex gap-2 shrink-0 items-center justify-between"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isAnalyzing}
          placeholder={
            isAnalyzing
              ? "Por favor, esperá a que Clara responda..."
              : "Escribí tu respuesta aquí..."
          }
          className="flex-1 min-w-0 p-3 text-sm rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 bg-[#faf9f9] placeholder-gray-400 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isAnalyzing}
          className={`p-3 rounded-xl shadow-sm text-white transition-all flex items-center justify-center shrink-0 cursor-pointer ${
            !inputValue.trim() || isAnalyzing
              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
              : "bg-emerald-700 hover:bg-emerald-800"
          }`}
          id="btn-chat-send"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
