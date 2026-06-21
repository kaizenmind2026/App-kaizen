import React from "react";
import { 
  Target, 
  Calendar, 
  CheckCircle2, 
  Droplet, 
  Droplets, 
  Heart, 
  DollarSign, 
  Zap 
} from "lucide-react";
import { ClearMap, Grifo } from "../types";

interface DashboardProps {
  clearMap: ClearMap;
  onToggleStep: (index: number) => void;
  onToggleGrifo: (grifoIndex: number) => void;
}

export const ClearMapDashboard: React.FC<DashboardProps> = ({
  clearMap,
  onToggleStep,
  onToggleGrifo
}) => {
  const {
    goal,
    deadline,
    steps,
    message,
    budgetSummary
  } = clearMap;

  // Handle fallback to canillas key in old local storage states
  const grifos = clearMap.grifos || (clearMap as any).canillas || [];
  const stepsCompleted = (clearMap as any).stepsCompleted || [];

  // Dynamically calculate closed taps summary
  const closedGrifos = grifos.filter((c: any) => !c.active && c.status === "cerrada");
  const totalSavings = closedGrifos.reduce((sum: number, c: any) => sum + c.monthlyCost, 0);
  const totalDaysSaved = closedGrifos.reduce((sum: number, c: any) => sum + (c.daysSavedPerMonth || 0), 0);

  return (
    <div className="flex flex-col gap-6 font-sans text-[#1a2e35]">
      {/* Target ClearMap Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1e3e3b] to-[#122624] text-white shadow-xl relative overflow-hidden">
        {/* Abstract decorative circles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-amber-500/5 rounded-full blur-3xl -ml-12 -mb-12"></div>

        <div className="flex items-center justify-between gap-4 mb-4">
          <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" />
            Tu Meta Activa
          </span>
          <div className="flex items-center gap-1.5 text-amber-300 text-sm font-medium">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>{deadline || "Sin fecha fija"}</span>
          </div>
        </div>

        <h3 className="font-display text-2xl font-bold mb-3 tracking-tight leading-snug">
          {goal || "Tu gran meta"}
        </h3>

        {budgetSummary && (
          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-3 text-xs text-emerald-100/80">
            <div>
              <span className="block text-white/50 font-medium">Ingresos Estimados:</span>
              <span className="font-semibold text-white">{budgetSummary.income || "No detallado"}</span>
            </div>
            <div>
              <span className="block text-white/50 font-medium">Gastos Fijos:</span>
              <span className="font-semibold text-white">{(budgetSummary as any).fixedExpenses || budgetSummary.expenses || "No detallado"}</span>
            </div>
          </div>
        )}
      </div>

      {/* Days Saved & Money Counter Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Days Saved Badge */}
        <div className="p-5 rounded-2xl bg-[#f9f5f0] border border-[#eaddcf] flex items-center gap-4 shadow-sm group hover:border-amber-400/50 transition-all duration-300">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-lg shadow-sm shrink-0">
            +{totalDaysSaved}
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">
              Días Ganados
            </div>
            <div className="font-display text-xl font-bold text-[#1a2e35] mt-0.5">
              Más Cerca de la Meta
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Gracias a los grifos que cerraste
            </p>
          </div>
        </div>

        {/* Saved Budget Count */}
        <div className="p-5 rounded-2xl bg-[#f1f6f4] border border-[#d6e5df] flex items-center gap-4 shadow-sm group hover:border-emerald-500/30 transition-all duration-300">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-emerald-700 font-semibold uppercase tracking-wider">
              Ahorro Mensual
            </div>
            <div className="font-display text-xl font-bold text-emerald-950 mt-0.5">
              ${totalSavings.toLocaleString("es-AR")} <span className="text-xs font-normal text-emerald-800">/ mes</span>
            </div>
            <p className="text-xs text-[#2c4e44] mt-1">
              {closedGrifos.length} grifos optimizados
            </p>
          </div>
        </div>
      </div>

      {/* 3 Steps To Start checklist */}
      <div className="p-6 rounded-2xl bg-white border border-[#eaeaea] shadow-sm">
        <h4 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          Los Primeros 3 Pasos Concretos
        </h4>
        <div className="flex flex-col gap-3">
          {steps && steps.length > 0 ? (
            steps.map((step, idx) => {
              const isDone = stepsCompleted[idx];
              return (
                <button
                  key={idx}
                  onClick={() => onToggleStep(idx)}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    isDone
                      ? "bg-emerald-50/50 border-emerald-200 text-gray-400 line-through"
                      : "bg-[#faf9f9] border-[#ededed] hover:border-emerald-200 hover:bg-emerald-50/20 text-[#1a2e35]"
                  }`}
                  id={`btn-step-${idx}`}
                >
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center mt-0.5 shrink-0 transition-colors ${
                      isDone 
                        ? "bg-emerald-600 border-emerald-600 text-white" 
                        : "border-gray-300 bg-white text-transparent group-hover:border-emerald-500"
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium leading-relaxed">
                    {step.text || (step as any)}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="text-sm text-gray-400">Pronto aparecerán acá tus primeros pasos...</p>
          )}
        </div>
      </div>

      {/* Grifos: Expense Leaks list */}
      <div className="p-6 rounded-2xl bg-white border border-[#eaeaea] shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-display text-lg font-bold flex items-center gap-2">
            <Droplet className="w-5 h-5 text-[#3b82f6]" />
            Optimización de Grifos (Fugas)
          </h4>
          <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
            Finanzas Inteligentes
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
          Goteos invisibles que retrasan tus metas. Desactivalos para acumular dinero y "comprar" días de adelanto hacia tu gran meta.
        </p>

        <div className="flex flex-col gap-3">
          {grifos && grifos.length > 0 ? (
            grifos.map((grifo: any, idx: number) => {
              const { name, monthlyCost, description, daysSavedPerMonth, status } = grifo;
              const isClosed = status === "cerrada";
              return (
                <div 
                  key={idx}
                  className={`p-4 rounded-xl border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isClosed 
                      ? "bg-blue-50/40 border-blue-100 text-gray-400" 
                      : "bg-white border-[#ececec] hover:border-blue-200"
                  }`}
                >
                  <div className="flex gap-3 items-start">
                    <div className={`p-2.5 rounded-lg shrink-0 mt-0.5 ${
                      isClosed ? "bg-gray-100 text-gray-400" : "bg-blue-50 text-blue-600"
                    }`}>
                      <Droplets className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className={`text-sm font-bold ${isClosed ? "text-gray-400 line-through" : "text-[#1a2e35]"}`}>
                        {name}
                      </h5>
                      <span className={`text-[11px] font-semibold block mt-0.5 ${isClosed ? "text-blue-500" : "text-blue-600"}`}>
                        ${monthlyCost.toLocaleString("es-AR")} / mes • Ganás +{daysSavedPerMonth} días por mes
                      </span>
                      <p className="text-xs text-gray-500 mt-1 leading-snug">
                        {description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onToggleGrifo(idx)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all self-start md:self-auto cursor-pointer ${
                      isClosed 
                        ? "bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/10" 
                        : "bg-[#faf9f9] hover:bg-red-50 text-red-600 border border-red-100"
                    }`}
                    id={`btn-grifo-${idx}`}
                  >
                    {isClosed ? (
                      <>
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        ¡Grifo Cerrado!
                      </>
                    ) : (
                      <>
                        <Droplet className="w-3.5 h-3.5" />
                        Cerrar Grifo
                      </>
                    )}
                  </button>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-gray-400 text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              Clara identificará tus "grifos" de consumo al finalizar tu entrevista.
            </p>
          )}
        </div>
      </div>

      {/* Motivational quote by Clara */}
      {message && (
        <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-start gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-amber-800 tracking-wider uppercase">El Recordatorio de Clara</span>
            <p className="text-sm italic font-medium text-amber-900 leading-relaxed mt-1">
              "{message}"
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
