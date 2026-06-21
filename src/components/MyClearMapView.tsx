import React, { useState } from "react";
import { Check, Compass, Trash2, Plus, Trophy, Sparkles, AlertCircle, MapPin, ListTodo } from "lucide-react";
import { ClearMap, Step } from "../types";

interface MyClearMapViewProps {
  clearMap: ClearMap;
  onToggleStep: (index: number) => void;
  onAddStep: (text: string, date: string) => void;
  onDeleteStep: (index: number) => void;
}

export const MyClearMapView: React.FC<MyClearMapViewProps> = ({
  clearMap,
  onToggleStep,
  onAddStep,
  onDeleteStep
}) => {
  const [newStepText, setNewStepText] = useState("");
  const [newStepDate, setNewStepDate] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const steps = clearMap.steps || [];
  
  // Find the current active step index (the first incomplete step)
  const currentStepIdx = steps.findIndex(s => !s.completed);
  // Default selected step index to the current active one, or 0 if empty
  const [selectedIdx, setSelectedIdx] = useState<number>(() => {
    return currentStepIdx !== -1 ? currentStepIdx : Math.max(0, steps.length - 1);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepText.trim()) return;
    
    const dateStr = newStepDate.trim() || "Próximamente";
    onAddStep(newStepText.trim(), dateStr);
    
    setNewStepText("");
    setNewStepDate("");
    setShowAddForm(false);
    
    // Select the newly added step
    setSelectedIdx(steps.length);
  };

  const completedCount = steps.filter(s => s.completed).length;

  // Coordinate generator for serpentine path inside SVG viewBox="0 0 100 100"
  const getCoordinates = (index: number, total: number) => {
    if (total <= 1) {
      return { x: 50, y: 35 };
    }
    // Spread stops vertically between y = 15 and y = 75
    const startY = 18;
    const endY = 70;
    const stepYGap = (endY - startY) / (total - 1);
    const y = startY + (index * stepYGap);
    
    // Alternating x coordinates for serpentine/zigzag layout (30% and 70%)
    const x = index % 2 === 0 ? 30 : 70;
    return { x, y };
  };

  // Build the path d attribute
  let pathD = "";
  steps.forEach((s, i) => {
    const { x, y } = getCoordinates(i, steps.length);
    if (i === 0) {
      pathD += `M ${x} ${y}`;
    } else {
      // Connect points with a cute wave-like curve (quadratic bezier) or straight lines
      // Let's use simple line segments for a rustic look
      pathD += ` L ${x} ${y}`;
    }
  });

  // Connect last stop to the Treasure Goal at (50, 88)
  if (steps.length > 0) {
    const lastStopCoords = getCoordinates(steps.length - 1, steps.length);
    pathD += ` L 50 88`;
  }

  const selectedStep: Step | undefined = steps[selectedIdx];

  return (
    <div className="font-sans text-[#1a2e35] flex flex-col gap-6" id="clear-map-view-container">
      {/* Header Stat Board */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#1e3e3b] to-[#142927] text-white flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
            <Compass className="w-5.5 h-5.5 text-amber-300 animate-spin-slow" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white">Mapa del Tesoro</h3>
            <p className="text-xs text-emerald-200">Seguí el camino de tus metas</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs text-white/60 block uppercase font-bold tracking-wider">Pasos Realizados</span>
          <span className="font-display text-xl font-bold text-amber-300">
            {completedCount} de {steps.length}
          </span>
        </div>
      </div>

      {/* Interactive Treasure Map Graphic */}
      <div className="bg-[#fcf8ed] border-4 border-[#dfd2be] rounded-3xl p-4 sm:p-6 min-h-[440px] relative overflow-hidden shadow-inner flex flex-col select-none" style={{ backgroundImage: "radial-gradient(#fbf0da 1.5px, transparent 1.5px)", backgroundSize: "24px 24px" }}>
        
        {/* Pirate Vintage Label Overlay */}
        <div className="absolute top-3 left-3 bg-[#e8decc] border border-[#cfc0a8] text-[#745e41] text-[9px] font-mono tracking-widest px-2 py-0.5 rounded uppercase font-bold">
          Isla de la Meta
        </div>
        
        <div className="absolute top-3 right-3 bg-[#e8decc] border border-[#cfc0a8] text-[#745e41] text-[9px] font-mono tracking-widest px-2 py-0.5 rounded uppercase font-bold flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping inline-block" />
          Camino Activo
        </div>

        {/* The SVG Path connecting nodes */}
        <div className="absolute inset-0 z-0">
          <svg className="w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {steps.length > 0 && (
              <>
                {/* Vintage dark path line */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#9a7f56"
                  strokeWidth="0.8"
                  strokeDasharray="2.5 2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                
                {/* Thick glowing active path up to currentStepIdx */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="0.5"
                  strokeDasharray="1 1.5"
                  strokeLinecap="round"
                  className="opacity-65"
                />
              </>
            )}
          </svg>
        </div>

        {/* Render Points / Stops on the Map */}
        <div className="absolute inset-0 z-10">
          {steps.map((step, idx) => {
            const { x, y } = getCoordinates(idx, steps.length);
            const isCompleted = step.completed;
            const isCurrent = idx === currentStepIdx || (currentStepIdx === -1 && idx === steps.length - 1 && !isCompleted);
            const isFuture = !isCompleted && !isCurrent;
            const isSelected = selectedIdx === idx;

            return (
              <div
                key={step.id || idx}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group transition-all duration-300"
              >
                {/* Glowing Pulsing Ring for the active step */}
                {isCurrent && (
                  <span className="absolute -inset-2.5 rounded-full bg-amber-500/30 animate-ping z-0" />
                )}

                {/* Stop Marker Button */}
                <button
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-display font-extrabold text-sm border-2 transition-all cursor-pointer shadow-md transform active:scale-95 ${
                    isSelected ? "ring-4 ring-emerald-500 ring-offset-2 scale-110" : ""
                  } ${
                    isCompleted
                      ? "bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700 hover:border-emerald-800"
                      : isCurrent
                        ? "bg-amber-500 border-amber-600 text-white animate-pulse hover:bg-amber-600"
                        : "bg-[#e5dec9] border-[#c0b395] text-gray-400 hover:bg-[#ded5bd]"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 text-emerald-50 stroke-[3]" />
                  ) : isCurrent ? (
                    <span className="flex flex-col items-center justify-center">
                      <span className="text-[10px] leading-none mb-0.5 font-bold uppercase tracking-tighter text-amber-100">IR</span>
                      <span className="leading-none">{idx + 1}</span>
                    </span>
                  ) : (
                    idx + 1
                  )}
                </button>

                {/* Miniature character/compass popup icon representing explorer positioned at current stop */}
                {isCurrent && (
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-[#2d524e] text-amber-300 text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow-lg flex items-center gap-0.5 whitespace-nowrap animate-bounce z-20">
                    <MapPin className="w-2.5 h-2.5 text-amber-400" />
                    <span>Tasador</span>
                  </div>
                )}

                {/* Subtle Hover Name Indicator */}
                <div className="absolute top-11 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[9px] font-semibold px-2 py-0.5 rounded shadow-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-30">
                  {step.text.substring(0, 20)}...
                </div>
              </div>
            );
          })}

          {/* Treasure Chest at the end point representing Goal (50, 88) */}
          {steps.length > 0 && (
            <div
              style={{ left: "50%", top: "88%" }}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-center group z-10 cursor-pointer"
              onClick={() => {
                if (steps.every(s => s.completed)) {
                  alert(`¡Increíble! Lograste el 100% de tus pasos. Tu gran tesoro está al alcance: "${clearMap.goal}" 🥳🏆`);
                } else {
                  setSelectedIdx(-1); // special index for gold
                }
              }}
            >
              <div className="relative">
                {/* Glowing halo when all steps completed */}
                {steps.every(s => s.completed) ? (
                  <span className="absolute -inset-3.5 rounded-full bg-yellow-400/40 animate-pulse" />
                ) : (
                  <span className="absolute -inset-1 rounded-full bg-[#e3d1ba]" />
                )}
                
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-3 shadow-lg transform transition-all hover:scale-110 active:scale-95 ${
                  steps.every(s => s.completed)
                    ? "bg-gradient-to-r from-yellow-400 to-amber-500 border-yellow-500 text-yellow-900 animate-bounce"
                    : "bg-[#ebdcb9] border-[#cbbca0] text-[#7a6442]"
                }`}>
                  <Trophy className={`w-7 h-7 ${steps.every(s => s.completed) ? "text-yellow-950 fill-yellow-200 animate-pulse" : "text-amber-800"}`} />
                </div>
              </div>
              <div className="bg-[#5b4e3c]/90 text-amber-100 text-[10px] font-bold px-2 py-0.5 rounded shadow-md mt-1.5 whitespace-nowrap capitalize">
                👑 {clearMap.goal.substring(0, 18)}{clearMap.goal.length > 18 ? "..." : ""}
              </div>
            </div>
          )}
        </div>

        {/* Fallback if there are no steps */}
        {steps.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="w-12 h-12 text-amber-600 mb-2" />
            <h5 className="font-display font-black text-[#584833] text-sm">Camino Virgen</h5>
            <p className="text-xs text-amber-800/70 max-w-xs mt-1">
              Todavía no tiene senderos marcados tu mapa. Agregá un paso a continuación para empezar la travesía.
            </p>
          </div>
        )}
      </div>

      {/* Selected Step Detail Panel (replaces the checkbox details) */}
      <div className="p-5 rounded-2xl bg-white border border-[#eaeaea] shadow-sm flex flex-col gap-4">
        {selectedIdx === -1 ? (
          /* Treasure description card */
          <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Gran Destino: {clearMap.goal}</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Este cofre representa la recompensa final de tus esfuerzos: conseguir un plan sólido, domar tus grifos mensuales y materializar tu gran sueño para <strong>{clearMap.deadline}</strong>.
            </p>
            <div className="text-[11px] text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg self-start mt-1">
              🏆 Completaste {completedCount} de {steps.length} pasos hacia el cofre.
            </div>
          </div>
        ) : selectedStep ? (
          /* Step details Card */
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                  Parada {selectedIdx + 1} de {steps.length}
                </span>
                <h4 className="font-display text-base font-bold text-[#112420] mt-1.5">
                  {selectedStep.text}
                </h4>
                <div className="text-xs text-gray-500 mt-1">
                  <strong>Meta Estimada:</strong> {selectedStep.date}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onDeleteStep(selectedIdx);
                  // fallback selection index
                  setSelectedIdx(prev => Math.max(0, prev - 1));
                }}
                className="p-2 rounded-xl text-gray-300 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                title="Eliminar esta parada"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => onToggleStep(selectedIdx)}
                className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  selectedStep.completed
                    ? "bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                    : "bg-emerald-700 text-white shadow-sm hover:bg-emerald-800"
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {selectedStep.completed ? "Desmarcar Paso (Volver a Abrir)" : "Marcar como Listo ✓"}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-400 text-center py-4">Seleccioná un punto del mapa de arriba para ver su detalle.</p>
        )}

        {/* Collapsible expansion to Add Custom Stop */}
        <div className="border-t border-gray-100 pt-3">
          {showAddForm ? (
            <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-[#faf9f9] border border-[#f0eeee] flex flex-col gap-3">
              <div className="text-xs font-bold text-[#1a2e35] uppercase">Trazar Nueva Parada en el Mapa</div>
              <div>
                <label className="block text-xs text-gray-500 font-semibold mb-1">¿Qué acción querés hacer?</label>
                <input
                  type="text"
                  required
                  value={newStepText}
                  onChange={(e) => setNewStepText(e.target.value)}
                  placeholder="Ej. Liquidar deuda de tarjeta..."
                  className="w-full p-2.5 rounded-lg border border-gray-200 text-xs outline-none focus:ring-1 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 font-semibold mb-1">¿Para cuándo querés cumplirlo?</label>
                <input
                  type="text"
                  value={newStepDate}
                  onChange={(e) => setNewStepDate(e.target.value)}
                  placeholder="Ej. Fin de año"
                  className="w-full p-2.5 rounded-lg border border-gray-200 text-xs outline-none focus:ring-1 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-400 bg-white border border-gray-100 hover:bg-gray-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 cursor-pointer"
                >
                  Añadir Parada
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="w-full py-2.5 border border-dashed border-gray-300 rounded-xl hover:bg-gray-50 text-xs font-bold text-gray-500 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir parada intermedia al mapa</span>
            </button>
          )}
        </div>
      </div>

      {/* Helpful tip card */}
      <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100/70 text-amber-900 text-xs flex gap-2.5">
        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Tip Antigoteo:</strong> ¡Completar pasos en tu mapa te da impulso! Cada paso terminado te acerca al cofre de oro. Podés ver cómo se optimiza tu avance y tus días ganados.
        </div>
      </div>
    </div>
  );
};
