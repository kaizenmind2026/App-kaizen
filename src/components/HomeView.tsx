import React, { useState, useRef } from "react";
import { Target, ArrowRight, Award, Flame, Calendar, Sparkles, TrendingUp, CheckCircle, Heart, Camera, RefreshCw } from "lucide-react";
import { ClearMap, Step } from "../types";

interface HomeViewProps {
  clearMap: ClearMap;
  streak: number;
  onNavigateToTab: (tab: "chat" | "dashboard" | "history" | "grifos" | "gastos") => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  clearMap,
  streak,
  onNavigateToTab
}) => {
  const { goal, deadline, steps = [], message, metaPhotoUrl } = clearMap;

  // Handle backward compatibility for canillas/grifos key in old local storage states
  const grifos = clearMap.grifos || (clearMap as any).canillas || [];

  // Vision Board custom user upload state (persisted locally)
  const [visionBoardImg, setVisionBoardImg] = useState<string | null>(() => {
    return localStorage.getItem("clearmap_vision_board_img_v2");
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setVisionBoardImg(base64);
        localStorage.setItem("clearmap_vision_board_img_v2", base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  // Calculate percentage progress:
  // - Each step completed adds up to 50%
  // - Closed/reduced grifos add to the other 50%
  const stepsDone = steps.filter(s => s.completed).length;
  const closedGrifos = grifos.filter(g => g.status === "cerrada").length;
  const reducingGrifos = grifos.filter(g => g.status === "reduciendo").length;

  const totalStepsCount = steps.length || 3;
  const baseStepWeight = 50 / totalStepsCount;
  const stepsProgress = stepsDone * baseStepWeight;

  const totalGrifosCount = grifos.length || 1;
  const baseGrifoWeight = 50 / totalGrifosCount;
  const grifosProgress = (closedGrifos * baseGrifoWeight) + (reducingGrifos * (baseGrifoWeight * 0.5));

  const rawPercentage = Math.round(stepsProgress + grifosProgress);
  const percentage = Math.min(Math.max(rawPercentage, 5), 100);

  // Next pending task
  const nextPendingStep = steps.find(s => !s.completed);

  // Fallback map photos based on keywords
  const cleanKeyword = (metaPhotoUrl || "success,finance").trim().toLowerCase();
  let mappedPhotoUrl = "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&auto=format&fit=crop";
  if (cleanKeyword.includes("laptop") || cleanKeyword.includes("tech") || cleanKeyword.includes("compu")) {
    mappedPhotoUrl = "https://images.unsplash.com/photo-1496181130204-755241524eab?w=800&auto=format&fit=crop";
  } else if (cleanKeyword.includes("travel") || cleanKeyword.includes("viaje") || cleanKeyword.includes("plane")) {
    mappedPhotoUrl = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop";
  } else if (cleanKeyword.includes("house") || cleanKeyword.includes("casa") || cleanKeyword.includes("hogar")) {
    mappedPhotoUrl = "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&auto=format&fit=crop";
  } else if (cleanKeyword.includes("debt") || cleanKeyword.includes("free") || cleanKeyword.includes("ahorro") || cleanKeyword.includes("money")) {
    mappedPhotoUrl = "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop";
  } else if (cleanKeyword.includes("car") || cleanKeyword.includes("auto") || cleanKeyword.includes("moto")) {
    mappedPhotoUrl = "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop";
  }

  return (
    <div className="font-sans text-[#1a2e35] flex flex-col gap-6" id="home-view-container">
      
      {/* Invisible HTML File input for image upload */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
        id="vision-board-file-picker"
      />

      {/* VISION BOARD (Supreme Top Element) */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#745e41] flex items-center gap-1">
            <Camera className="w-3.5 h-3.5" />
            Vision Board de tu Sueño
          </h3>
          {visionBoardImg && (
            <button
              onClick={triggerUpload}
              className="text-[10px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-2.5 h-2.5" />
              Reemplazar Foto
            </button>
          )}
        </div>

        {visionBoardImg ? (
          /* Real Uploaded Photo Frame with Gradient bottom overlay for contrast */
          <div className="relative rounded-2xl overflow-hidden shadow-md h-[220px] sm:h-[260px] flex items-end">
            <img
              src={visionBoardImg}
              alt="Vision board de tu meta"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
            {/* Gradient Overlay bottom projection of black color */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent z-10" />

            {/* Floating marker bar */}
            <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md text-white border border-white/20 px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 z-20">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              <span>Para: {deadline}</span>
            </div>

            {/* Banner Text on Top of Gradient */}
            <div className="relative p-6 text-white w-full z-20">
              <span className="text-[9px] font-black text-amber-300 uppercase tracking-widest bg-emerald-950/75 border border-emerald-500/20 px-2 py-0.5 rounded-md mb-2 inline-flex items-center gap-1 shadow-sm">
                <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                Mi Tablero de Visión
              </span>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold tracking-tight leading-snug drop-shadow-md">
                {goal}
              </h2>
            </div>
          </div>
        ) : (
          /* Placeholder with camera pointer triggers photo select */
          <div 
            onClick={triggerUpload}
            className="rounded-2xl border-2 border-dashed border-[#dfd2be] bg-[#faf6ef] hover:bg-[#f6ebd9] transition-all cursor-pointer h-[180px] sm:h-[200px] flex flex-col items-center justify-center gap-3 text-center p-6 group shadow-sm"
          >
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 transition-transform group-hover:scale-110">
              <Camera className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#6d5c43] group-hover:text-amber-900 transition-colors">
                Subí la foto de tu sueño
              </p>
              <p className="text-[10px] text-gray-400 mt-1 max-w-xs leading-relaxed">
                Seleccioná una imagen motivadora de tu celu (la playa, tu compu gamer, tu casa) para verla brillar todos los días.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Legacy/Standard Card with Curated Unsplash Stock as secondary info if vision board is not loaded */}
      {!visionBoardImg && (
        <div className="relative rounded-2xl overflow-hidden shadow-sm h-[130px] flex items-end">
          <img
            src={mappedPhotoUrl}
            alt={goal}
            className="absolute inset-0 w-full h-full object-cover brightness-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#112420]/95 via-[#112420]/45 to-transparent"></div>
          <div className="relative p-4 w-full text-white">
            <span className="text-[9px] font-bold text-amber-300 uppercase tracking-widest bg-emerald-950/60 border border-emerald-500/10 px-2 py-0.5 rounded mb-1 inline-flex items-center gap-1">
              <Target className="w-2.5 h-2.5 text-amber-300" />
              Meta ClearMap activa: para {deadline}
            </span>
            <h4 className="text-sm font-bold text-gray-200 block truncate">
              {goal}
            </h4>
          </div>
        </div>
      )}

      {/* Racha and stats summary strip utilizing word "grifos" instead of canillas */}
      <div className="flex gap-4 items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center font-bold">
            🔥
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Acompañamiento</div>
            <div className="text-sm font-extrabold">{streak} {streak === 1 ? "día seguido" : "días seguidos"}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-bold">
            🚰
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Grifos controlados</div>
            <div className="text-sm font-extrabold">{closedGrifos} de {grifos.length}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center font-bold">
            📈
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Pasos listos</div>
            <div className="text-sm font-extrabold">{stepsDone} de {steps.length}</div>
          </div>
        </div>
      </div>

      {/* Progress percentage bar */}
      <div className="p-6 rounded-2xl bg-white border border-[#eaeaea] shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="font-display font-bold text-base text-[#112420]">Progreso de tu Meta</h4>
            <span className="text-xs text-gray-400">Medido por tus acciones y tus grifos mensuales</span>
          </div>
          <span className="font-display text-2xl font-black text-emerald-800">{percentage}%</span>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-gray-100 h-3.5 rounded-full overflow-hidden flex">
          <div 
            className="bg-gradient-to-r from-emerald-500 to-teal-700 h-full transition-all duration-500 rounded-full" 
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 pt-3 border-t border-[#f5f5f5] text-xs">
          <div>
            <span className="block text-gray-400 font-medium">Ahorro mensual extra:</span>
            <span className="font-bold text-[#112420] text-sm">
              ${clearMap.savingsAccumulated.toLocaleString("es-AR")} / mes
            </span>
          </div>
          <div>
            <span className="block text-gray-400 font-medium">Tiempo adelantado:</span>
            <span className="font-bold text-amber-700 text-sm flex items-center gap-1">
              +{clearMap.daysSavedCount} días más rápido 🚀
            </span>
          </div>
        </div>
      </div>

      {/* Action Recommended for today */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1e3e3b] to-[#122624] text-white shadow-md relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl"></div>
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[10px] bg-emerald-400/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase tracking-wider px-2.5 py-1 rounded-md flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            La Acción Recomendada para Hoy
          </span>
        </div>

        {nextPendingStep ? (
          <div>
            <h4 className="font-display text-base font-bold text-white mb-1.5 leading-snug">
              {nextPendingStep.text}
            </h4>
            <p className="text-xs text-emerald-100/70 mb-4">
              Fecha propuesta: {nextPendingStep.date || "Hoy mismo"}
            </p>
            <button
              onClick={() => onNavigateToTab("dashboard")} // Navigate to Steps tab (named dashboard in parent tabs switcher)
              className="px-4.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 hover:translate-x-1 text-[#112420] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              id="btn-goto-step-home"
            >
              Ver en Mapa del Tesoro
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div>
            <h4 className="font-display text-base font-bold text-amber-300 mb-1 leading-snug">
              🎉 ¡Completaste todos los pasos de tu plan!
            </h4>
            <p className="text-xs text-emerald-100/70">
              Charlá con Clara para recibir recomendaciones avanzadas, ajustar tus gastos, o definir la siguiente meta de tu plan.
            </p>
          </div>
        )}
      </div>

      {/* Inspirational daily coaching message */}
      {message && (
        <div className="p-5 rounded-2xl bg-[#faf5f0] border border-[#ebdccb] flex items-start gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5 shadow-xs animate-pulse">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <div className="text-[9px] font-extrabold text-amber-800 tracking-wider uppercase mb-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 fill-current" />
              El aliento diario de Clara
            </div>
            <p className="text-xs italic font-semibold text-amber-950 leading-relaxed">
              "{message}"
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
