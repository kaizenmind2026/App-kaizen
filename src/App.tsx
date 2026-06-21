import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Target, 
  Flame, 
  MapPin, 
  RefreshCw, 
  LineChart, 
  ClipboardCheck, 
  Database,
  Compass,
  ArrowRight,
  User,
  Heart,
  Droplets,
  HelpCircle,
  Clock
} from "lucide-react";
import { 
  Message, 
  ClearMap, 
  CheckInLog, 
  ClaraState 
} from "./types";
import { askClara } from "./api";
import { InterviewWelcome } from "./components/InterviewWelcome";
import { ClaraChat } from "./components/ClaraChat";
import { ClearMapDashboard } from "./components/ClearMapDashboard";
import { CheckInHistory } from "./components/CheckInHistory";

const LOCAL_STORAGE_KEY = "clearmap_clara_state_v1";

const WELCOME_TEXT = "Hola, soy Clara, tu coach personal en ClearMap. Estoy acá para ayudarte a cumplir esa meta que tenés en la cabeza — con un plan real, adaptado a tu vida, y con alguien que te acompañe en el camino. ¿Empezamos?";

// Helper to get fresh default welcoming message
const getInitialWelcomeMessage = (): Message => {
  const now = new Date();
  return {
    id: "welcome-base-msg",
    role: "assistant",
    content: WELCOME_TEXT,
    timestamp: now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
  };
};

export default function App() {
  // Global client-side states with local storage caching
  const [state, setState] = useState<ClaraState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Fallback checks
        if (parsed.messages && parsed.messages.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.warn("Could not load saved Clara state:", e);
      }
    }
    return {
      messages: [getInitialWelcomeMessage()],
      currentQuestionIndex: 0,
      answers: {},
      streak: 1,
      clearMap: null,
      checkInHistory: []
    };
  });

  const [activeTab, setActiveTab] = useState<"chat" | "dashboard" | "history">("chat");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [systemError, setSystemError] = useState<string | null>(null);

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Helper to append a single message to state
  const appendMessage = (role: "user" | "assistant", content: string) => {
    const now = new Date();
    const newMsg: Message = {
      id: `m-${Math.random().toString(36).substring(2, 9)}`,
      role,
      content,
      timestamp: now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
    };
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg]
    }));
    return newMsg;
  };

  // Check-In: Manual Reset trigger
  const handleReset = () => {
    if (window.confirm("¿Estás seguro/a de que querés reiniciar tu ClearMap? Se borrará tu conversación actual con Clara y tu plan activo.")) {
      const resetState: ClaraState = {
        messages: [getInitialWelcomeMessage()],
        currentQuestionIndex: 0,
        answers: {},
        streak: 1,
        clearMap: null,
        checkInHistory: []
      };
      setState(resetState);
      setActiveTab("chat");
      setSystemError(null);
    }
  };

  // Welcome page kickstarter
  const handleStartFromWelcome = async () => {
    setIsAnalyzing(true);
    setSystemError(null);

    // Let user say "yes" (Empezar)
    const userMsg = "¡Hola Clara! Sí, empecemos.";
    appendMessage("user", userMsg);

    // Build immediate payload for Clara Chat API
    const updatedMessages: Message[] = [
      ...state.messages,
      {
        id: "msg-user-start",
        role: "user",
        content: userMsg,
        timestamp: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
      }
    ];

    const res = await askClara({
      messages: updatedMessages,
      currentQuestionIndex: 0,
      answers: {},
      clearMap: null
    });

    setIsAnalyzing(false);

    if (res.error) {
      setSystemError(res.message || "Error de conexión");
    }

    const now = new Date();
    setState((prev) => ({
      ...prev,
      currentQuestionIndex: 1,
      messages: [
        ...updatedMessages,
        {
          id: `m-clara-q1-${Math.random().toString(36).substring(2, 9)}`,
          role: "assistant",
          content: res.reply,
          timestamp: now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
        }
      ]
    }));
  };

  // General Submit Chat input processor
  const handleSendMessage = async (text: string) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setSystemError(null);

    // 1. Log user reply
    const now = new Date();
    const userNewMsg: Message = {
      id: `m-user-${Math.random().toString(36).substring(2, 9)}`,
      role: "user",
      content: text,
      timestamp: now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
    };

    const currentIdx = state.currentQuestionIndex;
    const nextAnswers = { ...state.answers };

    // Update answers dictionary if in interview
    if (currentIdx >= 1 && currentIdx <= 10) {
      nextAnswers[currentIdx] = text;
    }

    // Prepare updated messages stack to send to the server
    const updatedMessages = [...state.messages, userNewMsg];

    setState((prev) => ({
      ...prev,
      messages: updatedMessages,
      answers: nextAnswers
    }));

    // Choose next state depending on interview progress
    try {
      const res = await askClara({
        messages: updatedMessages,
        currentQuestionIndex: currentIdx,
        answers: nextAnswers,
        clearMap: state.clearMap
      });

      setIsAnalyzing(false);

      if (res.error) {
        setSystemError(res.message || "Ocurrió un error en el servidor");
      }

      const ClaraReplyMsg: Message = {
        id: `m-clara-${Math.random().toString(36).substring(2, 9)}`,
        role: "assistant",
        content: res.reply,
        timestamp: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
      };

      // Handle custom transitions
      let nextIdx = currentIdx;
      let newClearMap = state.clearMap;
      let newLogs = [...state.checkInHistory];

      if (currentIdx >= 1 && currentIdx <= 9) {
        // Increment step index
        nextIdx += 1;
      } else if (currentIdx === 10) {
        // Complete block 10 -> Generate final ClearMap
        nextIdx = 11;
        if (res.clearMap) {
          newClearMap = {
            ...res.clearMap,
            stepsCompleted: [false, false, false],
            savingsAccumulated: 0,
            daysSavedCount: 0
          };
          
          // Log completion log entry
          newLogs.unshift({
            id: `log-${Date.now()}`,
            date: new Date().toLocaleDateString("es-AR"),
            text: `¡Felicidades! Completaste tu entrevista de metas y Clara generó tu ClearMap para: "${newClearMap.goal}"`,
            type: "achievement",
            valueText: "ClearMap Iniciado"
          });

          // Focus on dashboard after completion
          setActiveTab("dashboard");
        }
      }

      // If Clara is returning an updated ClearMap in conversational/Check-In mode, merge it cleanly
      if (currentIdx >= 11 && res.clearMap) {
        newClearMap = {
          ...state.clearMap,
          ...res.clearMap,
          // Preserve steps completion status
          stepsCompleted: state.clearMap?.stepsCompleted || [false, false, false],
          savingsAccumulated: state.clearMap?.savingsAccumulated || 0,
          daysSavedCount: state.clearMap?.daysSavedCount || 0
        };
      }

      setState((prev) => ({
        ...prev,
        currentQuestionIndex: nextIdx,
        userName: res.detectedName || prev.userName,
        messages: [...updatedMessages, ClaraReplyMsg],
        clearMap: newClearMap,
        checkInHistory: newLogs
      }));

    } catch (err: any) {
      console.error(err);
      setIsAnalyzing(false);
      setSystemError("Parece que Clara está meditando sus números un ratito tarde. Volvamos a enviar el mensaje en unos segundos.");
    }
  };

  // Submits a manual reflection / progress log directly to Clara
  const handleManualReflection = async (text: string) => {
    // Treat the custom reflection as a chat message so she comments back
    await handleSendMessage(text);
  };

  // Dashboard Toggle: Done statuses for the 3 steps we track
  const handleToggleStep = (index: number) => {
    if (!state.clearMap) return;

    const currentCompleted = [...(state.clearMap.stepsCompleted || [false, false, false])];
    currentCompleted[index] = !currentCompleted[index];

    const stepText = state.clearMap.steps[index];
    const isNowDone = currentCompleted[index];

    // Build live logs and interactive comments
    const now = new Date();
    const newLog: CheckInLog = {
      id: `log-${Date.now()}`,
      date: now.toLocaleDateString("es-AR"),
      text: isNowDone 
        ? `Marcaste como completado: "${stepText}"`
        : `Marcaste pendiente el paso: "${stepText}"`,
      type: "achievement",
      valueText: isNowDone ? "Paso Completado" : "Paso Pendiente"
    };

    // Push local feedback into chat feed
    const feedbackContent = isNowDone 
      ? `¡Qué alegría! Vi que marcaste como completado el paso: "${stepText}". Así se hace, cada avance cuenta muchísimo para estar más cerca de tu meta de ${state.clearMap.goal}. ¡A seguir metiéndole!`
      : `Okey, ajustaste el paso "${stepText}" de vuelta a pendiente. No pasa nada, acomodemos las velas y sigamos a tu ritmo, sin presiones.`;

    const nowStr = now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
    const localClaraMsg: Message = {
      id: `clara-feedback-${Date.now()}`,
      role: "assistant",
      content: feedbackContent,
      timestamp: nowStr
    };

    setState((prev) => {
      if (!prev.clearMap) return prev;
      return {
        ...prev,
        clearMap: {
          ...prev.clearMap,
          stepsCompleted: currentCompleted
        },
        checkInHistory: [newLog, ...prev.checkInHistory],
        messages: [...prev.messages, localClaraMsg]
      };
    });
  };

  // Dashboard Toggle: Closing the financial Leaks ("Canillas")
  const handleToggleCanilla = (index: number) => {
    if (!state.clearMap) return;

    const currentCanillas = state.clearMap.canillas.map((c, i) => {
      if (i === index) {
        return { ...c, active: !c.active };
      }
      return c;
    });

    const targetCanilla = currentCanillas[index];
    const isNowClosed = !targetCanilla.active; // false active = closed leak

    // Recalculate savings counters
    const closedList = currentCanillas.filter((c) => !c.active);
    const updatedSavings = closedList.reduce((sum, c) => sum + c.monthlyCost, 0);
    const updatedDaysSaved = closedList.reduce((sum, c) => sum + (c.daysSavedPerMonth || 0), 0);

    const now = new Date();
    const newLog: CheckInLog = {
      id: `log-${Date.now()}`,
      date: now.toLocaleDateString("es-AR"),
      text: isNowClosed
        ? `¡Cerraste la canilla de gasto! blocker: "${targetCanilla.name}"`
        : `Abriste de nuevo la canilla de gasto: "${targetCanilla.name}"`,
      type: isNowClosed ? "leak_closed" : "struggle",
      valueText: isNowClosed 
        ? `Ahorraste $${targetCanilla.monthlyCost.toLocaleString("es-AR")}/mes` 
        : `Gasto restablecido`
    };

    // Feed text response to Clara feed
    const feedbackContent = isNowClosed
      ? `¡Espectacular! Cerraste la canilla de "${targetCanilla.name}". Dejás de gastar $${targetCanilla.monthlyCost.toLocaleString("es-AR")} por mes de forma innecesaria. Al optimizarlo en tu plan de ahorro, ¡tu meta de "${state.clearMap.goal}" se adelantó ${targetCanilla.daysSavedPerMonth} días enteros dadas tus finanzas! Esto es tuyo, nadie te lo saca.`
      : `Entendido. Abriste de nuevo la canilla de "${targetCanilla.name}". No pasa nada, es re útil ir probando qué gastos preferís mantener y cuáles podés reducir. Acá se trata de tener un plan real que se adapte de verdad a tu día a día.`;

    const localClaraMsg: Message = {
      id: `clara-canilla-feedback-${Date.now()}`,
      role: "assistant",
      content: feedbackContent,
      timestamp: now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
    };

    setState((prev) => {
      if (!prev.clearMap) return prev;
      return {
        ...prev,
        clearMap: {
          ...prev.clearMap,
          canillas: currentCanillas,
          savingsAccumulated: updatedSavings,
          daysSavedCount: updatedDaysSaved
        },
        checkInHistory: [newLog, ...prev.checkInHistory],
        messages: [...prev.messages, localClaraMsg]
      };
    });
  };

  // Quick list representing the 10 questions of the interview to render a visual sidebar timeline
  const interviewQuestionsList = [
    { title: "Trabajo", desc: "Situación real laboral." },
    { title: "Ingresos", desc: "Dinero mensual estimado." },
    { title: "Gastos fijos", desc: "Servicios, alquiler, cuotas." },
    { title: "Deudas", desc: "Obligaciones actuales pendientes." },
    { title: "Vivienda", desc: "Estructura familiar y casa." },
    { title: "La Meta", desc: "Qué querés lograr." },
    { title: "Fecha límite", desc: "Deadline estimado de logro." },
    { title: "El Por Qué", desc: "Por qué es importante en tu vida." },
    { title: "Intento previo", desc: "Qué pasó en intentos anteriores." },
    { title: "Miedos", desc: "El mayor obstáculo emocional." }
  ];

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-[#1a2e35] flex flex-col font-sans transition-all">
      {/* Central Upper App Header */}
      <header className="bg-white border-b border-[#e5e1da] px-6 py-4 flex justify-between items-center shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1e3e3b] to-[#122624] text-white flex items-center justify-center shadow-md">
            <Compass className="w-5 h-5 text-amber-300 transform rotate-12" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight block text-[#112420]">
              ClearMap
            </span>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest block -mt-1.5 font-bold">
              Personal Coach Clara
            </span>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="flex items-center gap-4">
          {state.currentQuestionIndex > 0 && (
            <button
              onClick={handleReset}
              className="px-3.5 py-1.5 border border-[#dfdad0] hover:bg-gray-50 text-[11px] font-semibold rounded-xl flex items-center gap-1.5 transition-colors text-gray-500 cursor-pointer"
              title="Reiniciar todo el plan y diagnóstico"
              id="btn-recommense-reset"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reiniciar Plan
            </button>
          )}
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto flex flex-col min-h-0">
        {systemError && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-800 text-xs font-semibold flex justify-between items-center">
            <span>⚠️ {systemError}</span>
            <button 
              onClick={() => { setSystemError(null); }} 
              className="text-red-500 hover:text-red-700 font-bold px-1.5 text-sm"
            >
              ×
            </button>
          </div>
        )}

        {state.currentQuestionIndex === 0 ? (
          // Welcoming Hero view
          <div className="flex-1 flex items-center justify-center">
            <InterviewWelcome 
              onStart={handleStartFromWelcome} 
              isStarting={isAnalyzing} 
            />
          </div>
        ) : (
          // Split Board: Chat on Left, Dashboard/Progress list on Right
          <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
            {/* Top Responsive Tab switcher for small screen layouts */}
            <div className="md:hidden flex rounded-xl bg-[#ece8df] p-1 gap-1 shrink-0 col-span-1 border border-[#dedad1]">
              <button
                onClick={() => setActiveTab("chat")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "chat" ? "bg-white text-[#112420] shadow-sm" : "text-gray-500"
                }`}
                id="tab-mobile-chat"
              >
                Charlar con Clara
              </button>
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "dashboard" ? "bg-white text-[#112420] shadow-sm" : "text-gray-500"
                }`}
                id="tab-mobile-dashboard"
              >
                {state.clearMap ? "Tu ClearMap" : "Tu Progreso"}
              </button>
              {state.clearMap && (
                <button
                  onClick={() => setActiveTab("history")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    activeTab === "history" ? "bg-white text-[#112420] shadow-sm" : "text-gray-500"
                  }`}
                  id="tab-mobile-history"
                >
                  Bitácora
                </button>
              )}
            </div>

            {/* Panel Left: Clara Active Chat Transcript */}
            <div className={`col-span-1 md:col-span-7 flex flex-col min-h-[480px] md:h-[650px] lg:h-[720px] ${
              activeTab !== "chat" ? "hidden md:flex" : "flex"
            }`}>
              <ClaraChat
                messages={state.messages}
                currentQuestionIndex={state.currentQuestionIndex}
                onSendMessage={handleSendMessage}
                isAnalyzing={isAnalyzing}
                userName={state.userName}
              />
            </div>

            {/* Panel Right: Interactive Dashboard or Gamified Checklist Timeline */}
            <div className={`col-span-1 md:col-span-5 flex flex-col min-h-[420px] md:h-[650px] lg:h-[720px] overflow-y-auto ${
              activeTab === "chat" ? "hidden md:flex" : "flex"
            }`}>
              {state.clearMap ? (
                // Full active ClearMap state dashboard
                <div className="flex flex-col gap-4 h-full">
                  {/* Desktop Switcher Tabs */}
                  <div className="hidden md:flex bg-[#ece5db] p-1 gap-1 rounded-xl border border-[#dfdad0] shrink-0">
                    <button
                      onClick={() => setActiveTab("dashboard")}
                      className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        activeTab === "dashboard" ? "bg-white text-[#112420] shadow-sm" : "text-gray-500 hover:text-gray-700"
                      }`}
                      id="tab-desktop-dashboard"
                    >
                      <Target className="w-3.5 h-3.5" />
                      Tu ClearMap
                    </button>
                    <button
                      onClick={() => setActiveTab("history")}
                      className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        activeTab === "history" ? "bg-white text-[#112420] shadow-sm" : "text-gray-500 hover:text-gray-700"
                      }`}
                      id="tab-desktop-history"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      Racha & Bitácora
                    </button>
                  </div>

                  {/* Render Panel content */}
                  <div className="flex-1">
                    {activeTab === "dashboard" || activeTab === "chat" ? (
                      <ClearMapDashboard
                        clearMap={state.clearMap}
                        onToggleStep={handleToggleStep}
                        onToggleCanilla={handleToggleCanilla}
                      />
                    ) : (
                      <CheckInHistory
                        streak={state.streak}
                        logs={state.checkInHistory}
                        onSubmitReflection={handleManualReflection}
                        isAnalyzing={isAnalyzing}
                      />
                    )}
                  </div>
                </div>
              ) : (
                // Pre-Generated Screen: Active Interview checkpoint timeline (questions 1-10)
                <div className="p-6 rounded-2xl bg-white border border-[#e8e4df] shadow-sm flex flex-col h-full text-[#1a2e35]">
                  <div className="mb-5">
                    <h3 className="font-display text-lg font-bold flex items-center gap-2 text-rose-800">
                      <Sparkles className="w-5 h-5 text-amber-500 fill-current" />
                      Diagnóstico ClearMap
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                      Responde las preguntas de Clara en el chat para desbloquear tu mapa de metas personalizado y activar tu calculadora de canillas financieras.
                    </p>
                  </div>

                  <div className="flex-1 flex flex-col gap-3 py-1 pr-1 overflow-y-auto">
                    {interviewQuestionsList.map((q, idx) => {
                      const questionNum = idx + 1;
                      const isComplete = state.currentQuestionIndex > questionNum;
                      const isActive = state.currentQuestionIndex === questionNum;

                      return (
                        <div 
                          key={idx}
                          className={`p-3.5 rounded-xl border transition-all flex items-start gap-3.5 ${
                            isComplete 
                              ? "bg-emerald-50/40 border-emerald-100 text-gray-400"
                              : isActive
                                ? "bg-amber-100/50 border-amber-300 ring-4 ring-amber-100 text-[#1a2e35] scale-102"
                                : "bg-[#faf9f9] border-[#f2eeee] text-gray-300"
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-lg text-[10px] font-bold flex items-center justify-center shrink-0 border ${
                            isComplete
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : isActive
                                ? "bg-amber-500 border-amber-400 text-white font-extrabold animate-pulse"
                                : "bg-white border-gray-200 text-gray-400"
                          }`}>
                            {isComplete ? "✓" : questionNum}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2.5">
                              <h5 className={`text-xs font-bold leading-normal uppercase tracking-wider ${
                                isComplete ? "text-gray-400" : isActive ? "text-amber-950 font-extrabold" : "text-gray-300"
                              }`}>
                                {q.title}
                              </h5>
                              {isActive && (
                                <span className="text-[9px] bg-amber-500 text-white font-mono px-1.5 py-0.5 rounded-md font-bold uppercase animate-pulse">
                                  Activo
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5 leading-normal">
                              {q.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#ededed] flex justify-between items-center text-[10px] text-gray-400 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Se guarda de forma local
                    </span>
                    <span>Paso {Math.min(state.currentQuestionIndex, 10)} de 10</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer copyright credit details */}
      <footer className="bg-white border-t border-[#e5e1da] py-3.5 px-6 text-center text-xs text-gray-400 font-mono flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 mt-6">
        <span>© 2026 ClearMap. Hecho para asun-bienes y salud financiera.</span>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Coach Clara V2.5</span>
          <span className="text-emerald-500 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            En línea
          </span>
        </div>
      </footer>
    </div>
  );
}
