import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Target, 
  Flame, 
  RefreshCw, 
  Compass, 
  ArrowRight, 
  Heart, 
  Droplets, 
  Clock,
  Home,
  ListTodo,
  Wallet,
  MessageSquare,
  Lock
} from "lucide-react";
import { 
  Message, 
  ClearMap, 
  CheckInLog, 
  ClaraState,
  Step,
  Grifo,
  Gasto
} from "./types";
import { askClara } from "./api";
import { InterviewWelcome } from "./components/InterviewWelcome";
import { ClaraChat } from "./components/ClaraChat";
import { HomeView } from "./components/HomeView";
import { MyClearMapView } from "./components/MyClearMapView";
import { GrifosView } from "./components/GrifosView";
import { GastosView } from "./components/GastosView";

const LOCAL_STORAGE_KEY = "clearmap_clara_state_v3"; // incremented to start fresh or migrate cleanly

const WELCOME_TEXT = "Hola, soy Clara, tu coach personal en ClearMap. Estoy acá para ayudarte a cumplir esa meta que tenés en la cabeza — con un plan real, adaptado a tu vida, y con alguien que te acompañe en el camino. ¿Empezamos con un diagnóstico rápido?";

const getInitialWelcomeMessage = (): Message => {
  const now = new Date();
  return {
    id: "welcome-base-msg",
    role: "assistant",
    content: WELCOME_TEXT,
    timestamp: now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
  };
};

// HIGH-FIDELITY DEFAULT DEMO PRESET SO EVERYTHING LOOKS GORGEOUS INSTANTLY
const DEFAULT_DEMO_CLEARMAP: ClearMap = {
  goal: "Computadora Gamer de última generación",
  deadline: "Diciembre de 2026",
  metaPhotoUrl: "laptop",
  steps: [
    { id: "s1", text: "Investigar 3 marcas y comparar opciones de precios online", date: "25 de Junio", completed: true },
    { id: "s2", text: "Abrir una alcancía virtual separada sin cobros de comisión", date: "15 de Julio", completed: false },
    { id: "s3", text: "Establecer una transferencia automática fija al cobrar el mes", date: "1 de Agosto", completed: false }
  ],
  grifos: [
    { id: "c1", name: "Suscripciones debitadas sin uso", monthlyCost: 12000, description: "Servicios como suscripciones de streaming que se cobran solas y no usás.", daysSavedPerMonth: 5, status: "cerrada" },
    { id: "c2", name: "Cafecito de paso todas las mañanas", monthlyCost: 16000, description: "Café express diario. El plan es llevar termo de casa algunos días.", daysSavedPerMonth: 7, status: "reduciendo" },
    { id: "c3", name: "Delivery los findes de noche", monthlyCost: 24000, description: "Cenas afuera o pedidos improvisados por falta de planificación en la heladera.", daysSavedPerMonth: 10, status: "goteando" }
  ],
  message: "Prender la pava en casa en lugar de ir a la cafetería te acerca un día entero a tu computadora gamer. ¡Lo estás moldeando vos!",
  savingsAccumulated: 20000, // 12000 (cerrada) + 8000 (reduciendo: 50% de 16000)
  daysSavedCount: 9 // 5 (cerrada) + 4 (reduciendo: rounded 50% of 7)
};

const DEFAULT_DEMO_GASTOS: Gasto[] = [
  { id: "g1", amount: 4500, category: "Comida / Delivery", description: "Almuerzo rápido Oficina", date: new Date().toLocaleDateString("es-AR") },
  { id: "g2", amount: 2000, category: "Salidas / Cafecito", description: "Cafecito diario al paso con medialuna", date: new Date().toLocaleDateString("es-AR") }
];

// Helper to calculate statistics dynamically
const calculateGrifoStats = (grifos: Grifo[]) => {
  const savings = grifos.reduce((accum, g) => {
    if (g.status === "cerrada") return accum + g.monthlyCost;
    if (g.status === "reduciendo") return accum + (g.monthlyCost * 0.5);
    return accum;
  }, 0);

  const days = grifos.reduce((accum, g) => {
    if (g.status === "cerrada") return accum + g.daysSavedPerMonth;
    if (g.status === "reduciendo") return accum + Math.round(g.daysSavedPerMonth * 0.5);
    return accum;
  }, 0);

  return { savings, days };
};

export default function App() {
  // Global client-side states with local storage caching
  const [state, setState] = useState<ClaraState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.messages && parsed.messages.length > 0) {
          // Graceful backward-compatibility check: ensure grifos is mapped if only canillas exists
          if (parsed.clearMap && !parsed.clearMap.grifos && parsed.clearMap.canillas) {
            parsed.clearMap.grifos = parsed.clearMap.canillas;
          }
          return parsed;
        }
      } catch (e) {
        console.warn("Could not load saved Clara state:", e);
      }
    }
    // Default high-fidelity initialized state
    return {
      messages: [getInitialWelcomeMessage()],
      currentQuestionIndex: 11, // Unlocked stage by default
      answers: {},
      streak: 3,
      clearMap: DEFAULT_DEMO_CLEARMAP,
      checkInHistory: [
        {
          id: "log-demo-1",
          date: new Date().toLocaleDateString("es-AR"),
          text: "¡Felicidades! Se completó el diagnóstico y tu ClearMap de Computadora Gamer está activo.",
          type: "achievement",
          valueText: "Plan Iniciado"
        },
        {
          id: "log-demo-2",
          date: new Date().toLocaleDateString("es-AR"),
          text: "Marcaste el grifo 'Suscripciones sin uso' como CERRADO.",
          type: "leak_closed",
          valueText: "Ahorraste $12.000/mes"
        }
      ],
      gastos: DEFAULT_DEMO_GASTOS
    };
  });

  const [activeTab, setActiveTab] = useState<"chat" | "home" | "roadmap" | "grifos" | "gastos">("home");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [systemError, setSystemError] = useState<string | null>(null);

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const handleReset = () => {
    if (window.confirm("¿Estás seguro de que querés borrar tu ClearMap actual para reiniciar la entrevista de 10 pasos con Clara?")) {
      const now = new Date();
      const resetState: ClaraState = {
        messages: [getInitialWelcomeMessage()],
        currentQuestionIndex: 1, // Start standard step-by-step interview
        answers: {},
        streak: 1,
        clearMap: null,
        checkInHistory: [],
        gastos: []
      };
      setState(resetState);
      setActiveTab("chat");
      setSystemError(null);
    }
  };

  const handleStartFromWelcome = () => {
    setState((prev) => ({
      ...prev,
      currentQuestionIndex: 1 // Enter first diagnostic question
    }));
    setActiveTab("chat");
  };

  // Chat message submission flow with AI model processing
  const handleSendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });

    // 1. Append user message locally
    const userMsg: Message = {
      id: `m-user-${Date.now()}`,
      role: "user",
      content: userText.trim(),
      timestamp: timeStr
    };

    const currentIdx = state.currentQuestionIndex;
    const updatedMessages = [...state.messages, userMsg];
    const newAnswers = { ...state.answers, [currentIdx]: userText.trim() };

    setState((prev) => ({
      ...prev,
      messages: updatedMessages,
      answers: newAnswers
    }));

    setIsAnalyzing(true);
    setSystemError(null);

    try {
      // 2. Call backend proxy handler
      const res = await askClara({
        messages: updatedMessages,
        currentQuestionIndex: currentIdx,
        answers: newAnswers,
        clearMap: state.clearMap
      });

      setIsAnalyzing(false);

      if (res.error) {
        setSystemError(res.message || "Uf, parece que se desconectó la pava. ¿Volvés a intentar?");
        return;
      }

      // 3. Register assistant response
      const ClaraReplyMsg: Message = {
        id: `m-clara-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        timestamp: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
      };

      let nextIdx = currentIdx;
      let newClearMap = state.clearMap;
      let newLogs = [...state.checkInHistory];

      if (currentIdx >= 1 && currentIdx <= 9) {
        nextIdx += 1;
      } else if (currentIdx === 10) {
        // Complete interview blocks!
        nextIdx = 11;
        if (res.clearMap) {
          // Map array steps
          const formattedSteps: Step[] = (res.clearMap.steps || []).map((stepVal: any, i: number) => ({
            id: `step-${i}-${Math.random().toString(36).substring(2, 5)}`,
            text: stepVal.text || stepVal,
            date: stepVal.date || "Próximamente",
            completed: false
          }));

          // Clean grifos (mapping legacy key inside JSON schema as fallback)
          const sourceGrifos = (res.clearMap as any).grifos || (res.clearMap as any).canillas || [];
          const formattedGrifos: Grifo[] = sourceGrifos.map((g: any, i: number) => ({
            id: `grifo-${i}-${Math.random().toString(36).substring(2, 5)}`,
            name: g.name,
            monthlyCost: g.monthlyCost || 15000,
            description: g.description,
            daysSavedPerMonth: g.daysSavedPerMonth || 5,
            status: g.status || "goteando"
          }));

          const initialStats = calculateGrifoStats(formattedGrifos);

          newClearMap = {
            goal: res.clearMap.goal,
            deadline: res.clearMap.deadline,
            steps: formattedSteps,
            grifos: formattedGrifos,
            message: res.clearMap.message,
            budgetSummary: res.clearMap.budgetSummary,
            savingsAccumulated: initialStats.savings,
            daysSavedCount: initialStats.days,
            metaPhotoUrl: res.clearMap.metaPhotoUrl || "success"
          };

          newLogs.unshift({
            id: `log-${Date.now()}`,
            date: new Date().toLocaleDateString("es-AR"),
            text: `¡Felicidades! Completaste tu diagnóstico y Clara generó tu ClearMap real para: "${newClearMap.goal}"`,
            type: "achievement",
            valueText: "Meta Iniciada"
          });

          setActiveTab("home");
        }
      }

      if (currentIdx >= 11 && res.clearMap) {
        // Carry legacy canillas if grifos is somehow absent from model's increment updates
        const nextGrifos = (res.clearMap as any).grifos || (res.clearMap as any).canillas || state.clearMap?.grifos || [];
        const nextStats = calculateGrifoStats(nextGrifos);
        
        newClearMap = {
          ...state.clearMap,
          goal: res.clearMap.goal || state.clearMap?.goal,
          deadline: res.clearMap.deadline || state.clearMap?.deadline,
          message: res.clearMap.message || state.clearMap?.message,
          grifos: nextGrifos,
          savingsAccumulated: nextStats.savings,
          daysSavedCount: nextStats.days
        } as ClearMap;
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
      setSystemError("Parece que Clara está meditando sus números un ratito. Volvamos a enviar el mensaje en unos segundos.");
    }
  };

  // Steps Action Handlers
  const handleToggleStep = (index: number) => {
    if (!state.clearMap) return;

    const currentSteps = [...state.clearMap.steps];
    const target = currentSteps[index];
    target.completed = !target.completed;

    const now = new Date();
    const newLog: CheckInLog = {
      id: `log-${Date.now()}`,
      date: now.toLocaleDateString("es-AR"),
      text: target.completed 
        ? `Marcaste como completado: "${target.text}"`
        : `Dejaste pendiente el paso: "${target.text}"`,
      type: "achievement",
      valueText: target.completed ? "Paso Listo" : "Modificado"
    };

    // Feed response to Chat
    const feedbackContent = target.completed 
      ? `¡Festejemos! Completaste el paso: "${target.text}". Sumás impulso para llegar a tu meta de ${state.clearMap.goal}. ¡No te frena nadie!`
      : `Entendido, dejamos pendiente el avance de: "${target.text}". Lo manejás vos totalmente a tu velocidad.`;

    const localClaraMsg: Message = {
      id: `clara-feedback-${Date.now()}`,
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
          steps: currentSteps
        },
        checkInHistory: [newLog, ...prev.checkInHistory],
        messages: [...prev.messages, localClaraMsg]
      };
    });
  };

  const handleAddStep = (text: string, date: string) => {
    if (!state.clearMap) return;

    const newStepItem: Step = {
      id: `step-${Date.now()}`,
      text,
      date,
      completed: false
    };

    const nextSteps = [...state.clearMap.steps, newStepItem];

    const now = new Date();
    const newLog: CheckInLog = {
      id: `log-${Date.now()}`,
      date: now.toLocaleDateString("es-AR"),
      text: `Agregaste un paso personalizado: "${text}"`,
      type: "general"
    };

    setState((prev) => {
      if (!prev.clearMap) return prev;
      return {
        ...prev,
        clearMap: {
          ...prev.clearMap,
          steps: nextSteps
        },
        checkInHistory: [newLog, ...prev.checkInHistory]
      };
    });
  };

  const handleDeleteStep = (index: number) => {
    if (!state.clearMap) return;
    const nextSteps = state.clearMap.steps.filter((_, i) => i !== index);

    setState((prev) => {
      if (!prev.clearMap) return prev;
      return {
        ...prev,
        clearMap: {
          ...prev.clearMap,
          steps: nextSteps
        }
      };
    });
  };

  // Grifos Leak cyclic state updater (goteando -> reduciendo -> cerrada)
  const handleUpdateGrifoStatus = (index: number, newStatus: "goteando" | "reduciendo" | "cerrada") => {
    if (!state.clearMap) return;

    const currentGrifos = state.clearMap.grifos.map((c, i) => {
      if (i === index) {
        return { ...c, status: newStatus };
      }
      return c;
    });

    const { savings, days } = calculateGrifoStats(currentGrifos);
    const targetGrifo = currentGrifos[index];

    const now = new Date();
    const newLog: CheckInLog = {
      id: `log-${Date.now()}`,
      date: now.toLocaleDateString("es-AR"),
      text: `Pusiste "${targetGrifo.name}" como ${newStatus.toUpperCase()}`,
      type: newStatus === "cerrada" ? "leak_closed" : "general",
      valueText: newStatus === "cerrada" ? "Ahorro total" : newStatus === "reduciendo" ? "Recorte 50%" : "Activo"
    };

    let feedbackText = "";
    if (newStatus === "cerrada") {
      feedbackText = `¡De primera! Cerraste de cuajo el grifo de "${targetGrifo.name}". Dejás de gastar $${targetGrifo.monthlyCost.toLocaleString("es-AR")} por mes enteros redireccionados a tu meta.`;
    } else if (newStatus === "reduciendo") {
      feedbackText = `Perfecto, recortamos a la mitad el goteo de "${targetGrifo.name}". El equilibrio es salud, ¡medio vaso lleno ya suma muchísimo!`;
    } else {
      feedbackText = `Bien, dejás abierto el grifo de "${targetGrifo.name}" por ahora. El ClearMap se amolda a tu realidad, sin presiones exageradas.`;
    }

    const localClaraMsg: Message = {
      id: `clara-feedback-c-${Date.now()}`,
      role: "assistant",
      content: feedbackText,
      timestamp: now.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
    };

    setState((prev) => {
      if (!prev.clearMap) return prev;
      return {
        ...prev,
        clearMap: {
          ...prev.clearMap,
          grifos: currentGrifos,
          savingsAccumulated: savings,
          daysSavedCount: days
        },
        checkInHistory: [newLog, ...prev.checkInHistory],
        messages: [...prev.messages, localClaraMsg]
      };
    });
  };

  const handleAddGrifo = (name: string, monthlyCost: number, description: string, status: "goteando" | "reduciendo" | "cerrada") => {
    if (!state.clearMap) return;

    // Days calculation proxy heuristic: around 1 day saved per $2500 monthly
    const estimatedDays = Math.max(Math.round(monthlyCost / 2500), 1);

    const newGrifo: Grifo = {
      id: `grifo-add-${Date.now()}`,
      name,
      monthlyCost,
      description,
      daysSavedPerMonth: estimatedDays,
      status
    };

    const nextGrifos = [...state.clearMap.grifos, newGrifo];
    const { savings, days } = calculateGrifoStats(nextGrifos);

    const now = new Date();
    const newLog: CheckInLog = {
      id: `log-${Date.now()}`,
      date: now.toLocaleDateString("es-AR"),
      text: `Ingresaste un grifo de gasto: "${name}"`,
      type: "general"
    };

    setState((prev) => {
      if (!prev.clearMap) return prev;
      return {
        ...prev,
        clearMap: {
          ...prev.clearMap,
          grifos: nextGrifos,
          savingsAccumulated: savings,
          daysSavedCount: days
        },
        checkInHistory: [newLog, ...prev.checkInHistory]
      };
    });
  };

  const handleDeleteGrifo = (index: number) => {
    if (!state.clearMap) return;

    const nextGrifos = state.clearMap.grifos.filter((_, i) => i !== index);
    const { savings, days } = calculateGrifoStats(nextGrifos);

    setState((prev) => {
      if (!prev.clearMap) return prev;
      return {
        ...prev,
        clearMap: {
          ...prev.clearMap,
          grifos: nextGrifos,
          savingsAccumulated: savings,
          daysSavedCount: days
        }
      };
    });
  };

  // Transaction Ledger (Gastos) Handlers
  const handleAddGasto = (amount: number, category: string, description: string) => {
    const today = new Date();
    const newGastoItem: Gasto = {
      id: `gasto-${Date.now()}`,
      amount,
      category,
      description,
      date: today.toLocaleDateString("es-AR")
    };

    const nextGastosList = [newGastoItem, ...(state.gastos || [])];

    const newLog: CheckInLog = {
      id: `log-${Date.now()}`,
      date: today.toLocaleDateString("es-AR"),
      text: `Registraste gasto: ${description || category} de $${amount.toLocaleString("es-AR")}`,
      type: "gasto_creado",
      valueText: `-$${amount.toLocaleString("es-AR")}`
    };

    const localMsg: Message = {
      id: `clara-feedback-g-${Date.now()}`,
      role: "assistant",
      content: `Anoté el gasto de $${amount.toLocaleString("es-AR")} en "${description || category}". Tener visibilidad de tus números es el remedio definitivo contra el temor financiero. ✨ Por cada detalle chico que controlamos hoy, se dibuja un mañana más desahogado.`,
      timestamp: today.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
    };

    setState((prev) => ({
      ...prev,
      gastos: nextGastosList,
      checkInHistory: [newLog, ...prev.checkInHistory],
      messages: [...prev.messages, localMsg]
    }));
  };

  const handleDeleteGasto = (id: string) => {
    setState((prev) => ({
      ...prev,
      gastos: (prev.gastos || []).filter(g => g.id !== id)
    }));
  };

  // Quick helper timeline representing the 10 questions of the interview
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

  // Detect if interview is currently in progress (indices 1 to 10)
  const isInterviewActive = state.currentQuestionIndex >= 1 && state.currentQuestionIndex <= 10;
  const isWelcomeScreen = state.currentQuestionIndex === 0;

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-[#1a2e35] flex flex-col font-sans transition-all pb-24 md:pb-6">
      
      {/* Central Upper App Header */}
      <header className="bg-white border-b border-[#e5e1da] px-6 py-4 flex justify-between items-center shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1e3e3b] to-[#122624] text-white flex items-center justify-center shadow-md">
            <Compass className="w-5 h-5 text-amber-300 transform rotate-12 animate-pulse" />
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

        {/* Global Reset/Interview Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleReset}
            className="px-3.5 py-1.5 border border-red-200 hover:bg-red-50 text-[11px] font-bold rounded-xl flex items-center gap-1.5 transition-colors text-red-600 cursor-pointer shadow-xs"
            title="Wipes app data to perform the 10-step dynamic chat"
            id="btn-recommense-reset"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Nueva Entrevista
          </button>
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="flex-1 p-4 md:p-6 max-w-lg sm:max-w-xl md:max-w-4xl w-full mx-auto flex flex-col min-h-0">
        
        {/* Banner Alert if user is currently running the interview blocks */}
        {isInterviewActive && activeTab !== "chat" && (
          <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Diagnóstico en curso:</strong> Estás en el paso <strong>{state.currentQuestionIndex} de 10</strong> de Clara. Respondé en el Chat para habilitar tu ClearMap personalizado completo.
              </span>
            </div>
            <button
              onClick={() => setActiveTab("chat")}
              className="px-3 py-1 rounded-lg bg-amber-600 text-white font-bold text-[11px] hover:bg-amber-700 transition"
            >
              Ir al Chat
            </button>
          </div>
        )}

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

        {isWelcomeScreen ? (
          // Welcoming Hero screen
          <div className="flex-1 flex items-center justify-center">
            <InterviewWelcome 
              onStart={handleStartFromWelcome} 
              isStarting={isAnalyzing} 
            />
          </div>
        ) : (
          // Tabs Container Window
          <div className="flex-1">
            {activeTab === "chat" && (
              <div className="h-[520px] md:h-[650px] lg:h-[700px] flex flex-col">
                <ClaraChat
                  messages={state.messages}
                  currentQuestionIndex={state.currentQuestionIndex}
                  onSendMessage={handleSendMessage}
                  isAnalyzing={isAnalyzing}
                  userName={state.userName}
                  answers={state.answers}
                />
              </div>
            )}

            {activeTab === "home" && (
              state.clearMap ? (
                <HomeView
                  clearMap={state.clearMap}
                  streak={state.streak}
                  onNavigateToTab={(tab) => {
                    if (tab === "dashboard") {
                      setActiveTab("roadmap");
                    } else {
                      setActiveTab(tab as any);
                    }
                  }}
                />
              ) : (
                <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm text-center">
                  <Lock className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                  <h4 className="font-display font-bold text-[#112420] text-base">Falta diagnóstico</h4>
                  <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                    Tu Home personalizada se habilitará apenas termines de conversar con Clara tus datos. Podés ir a la pestaña <strong>Chat</strong> para completarla ahora.
                  </p>
                </div>
              )
            )}

            {activeTab === "roadmap" && (
              state.clearMap ? (
                <MyClearMapView
                  clearMap={state.clearMap}
                  onToggleStep={handleToggleStep}
                  onAddStep={handleAddStep}
                  onDeleteStep={handleDeleteStep}
                />
              ) : (
                <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm text-center">
                  <Lock className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                  <h4 className="font-display font-bold text-[#112420] text-base">Falta plan de ruta</h4>
                  <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                    Tus pasos de ruta se generarán en base a tu diagnóstico. Buscá a Clara en la pestaña de <strong>Chat</strong> y respondé para activarlo.
                  </p>
                </div>
              )
            )}

            {activeTab === "grifos" && (
              state.clearMap ? (
                <GrifosView
                  clearMap={state.clearMap}
                  onUpdateGrifoStatus={handleUpdateGrifoStatus}
                  onAddGrifo={handleAddGrifo}
                  onDeleteGrifo={handleDeleteGrifo}
                />
              ) : (
                <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm text-center">
                  <Lock className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                  <h4 className="font-display font-bold text-[#112420] text-base">Grifos no disponibles</h4>
                  <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                    Los gastos a optimizar se detectan por medio del diagnóstico de Clara. Dale tus respuestas en la pestaña de <strong>Chat</strong> para verlos.
                  </p>
                </div>
              )
            )}

            {activeTab === "gastos" && (
              <GastosView
                gastos={state.gastos || []}
                onAddGasto={handleAddGasto}
                onDeleteGasto={handleDeleteGasto}
              />
            )}
          </div>
        )}
      </main>

      {/* Persistent floating bottom navigation bar */}
      {!isWelcomeScreen && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#e5e1da] shadow-lg py-2.5 px-4 flex justify-around items-center z-50 max-w-lg sm:max-w-xl md:max-w-2xl mx-auto rounded-t-3xl border-x md:border-b md:rounded-b-3xl md:bottom-3" id="bottom-navigation-menu">
          
          {/* Tab 1: Chat con Clara */}
          <button
            onClick={() => setActiveTab("chat")}
            className={`flex flex-col items-center gap-1 transition-all flex-1 cursor-pointer relative ${
              activeTab === "chat" ? "text-emerald-800 scale-105" : "text-gray-400 hover:text-gray-600"
            }`}
            id="nav-tab-chat"
          >
            <div className="relative">
              <MessageSquare className="w-5.5 h-5.5" />
              {isInterviewActive && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white animate-pulse" />
              )}
            </div>
            <span className="text-[10px] font-bold block truncate">Chat Clara</span>
          </button>

          {/* Tab 2: Home */}
          <button
            onClick={() => {
              if (state.clearMap) setActiveTab("home");
            }}
            disabled={!state.clearMap}
            className={`flex flex-col items-center gap-1 transition-all flex-1 ${
              !state.clearMap ? "opacity-35 cursor-not-allowed text-gray-300" : "cursor-pointer"
            } ${
              activeTab === "home" ? "text-emerald-800 scale-105" : "text-gray-400 hover:text-gray-600"
            }`}
            id="nav-tab-home"
          >
            <Home className="w-5.5 h-5.5" />
            <span className="text-[10px] font-bold block truncate">Mi Meta</span>
          </button>

          {/* Tab 3: Mi ClearMap */}
          <button
            onClick={() => {
              if (state.clearMap) setActiveTab("roadmap");
            }}
            disabled={!state.clearMap}
            className={`flex flex-col items-center gap-1 transition-all flex-1 ${
              !state.clearMap ? "opacity-35 cursor-not-allowed text-gray-300" : "cursor-pointer"
            } ${
              activeTab === "roadmap" ? "text-emerald-800 scale-105" : "text-gray-400 hover:text-gray-600"
            }`}
            id="nav-tab-roadmap"
          >
            <ListTodo className="w-5.5 h-5.5" />
            <span className="text-[10px] font-bold block truncate">Mi ClearMap</span>
          </button>

          {/* Tab 4: Grifos */}
          <button
            onClick={() => {
              if (state.clearMap) setActiveTab("grifos");
            }}
            disabled={!state.clearMap}
            className={`flex flex-col items-center gap-1 transition-all flex-1 ${
              !state.clearMap ? "opacity-35 cursor-not-allowed text-gray-300" : "cursor-pointer"
            } ${
              activeTab === "grifos" ? "text-emerald-800 scale-105" : "text-gray-400 hover:text-gray-600"
            }`}
            id="nav-tab-grifos"
          >
            <div className="relative">
              <Droplets className="w-5.5 h-5.5" />
              {state.clearMap && state.clearMap.grifos && state.clearMap.grifos.filter(c => c.status === "goteando").length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
              )}
            </div>
            <span className="text-[10px] font-bold block truncate">Grifos</span>
          </button>

          {/* Tab 5: Gastos */}
          <button
            onClick={() => setActiveTab("gastos")}
            className={`flex flex-col items-center gap-1 transition-all flex-1 cursor-pointer ${
              activeTab === "gastos" ? "text-emerald-800 scale-105" : "text-gray-400 hover:text-gray-600"
            }`}
            id="nav-tab-gastos"
          >
            <Wallet className="w-5.5 h-5.5" />
            <span className="text-[10px] font-bold block truncate">Gastos</span>
          </button>

        </nav>
      )}

      {/* Minimal clean footer copyright info */}
      <footer className="hidden md:block text-center py-5 text-[10px] text-gray-400 font-mono tracking-wider">
        <span>© 2026 ClearMap • Coach Clara en línea</span>
      </footer>

    </div>
  );
}
