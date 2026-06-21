import React, { useState } from "react";
import { Droplets, Plus, Sparkles, Trash2, Activity } from "lucide-react";
import { ClearMap, Grifo } from "../types";

interface GrifosViewProps {
  clearMap: ClearMap;
  onUpdateGrifoStatus: (index: number, newStatus: "goteando" | "reduciendo" | "cerrada") => void;
  onAddGrifo: (name: string, monthlyCost: number, description: string, status: "goteando" | "reduciendo" | "cerrada") => void;
  onDeleteGrifo: (index: number) => void;
}

export const GrifosView: React.FC<GrifosViewProps> = ({
  clearMap,
  onUpdateGrifoStatus,
  onAddGrifo,
  onDeleteGrifo
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [monthlyCost, setMonthlyCost] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"goteando" | "reduciendo" | "cerrada">("goteando");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !monthlyCost) return;

    onAddGrifo(
      name.trim(),
      parseFloat(monthlyCost),
      description.trim() || "Gasto hormiga o prescindible detectado.",
      status
    );

    setName("");
    setMonthlyCost("");
    setDescription("");
    setStatus("goteando");
    setShowAddForm(false);
  };

  // Gracefully handle compatibility with any legacy "canillas" keys in cached state
  const grifos = clearMap.grifos || (clearMap as any).canillas || [];

  return (
    <div className="font-sans text-[#1a2e35] flex flex-col gap-6" id="grifos-view-container">
      {/* Visual top indicator of leakage cost */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#122420] to-[#1a3834] text-white">
          <div className="text-xs text-emerald-200 uppercase tracking-wider font-semibold">Tapa Goteos (Ahorro Total)</div>
          <div className="font-display text-2xl font-black text-amber-300 mt-1">
            ${clearMap.savingsAccumulated.toLocaleString("es-AR")} <span className="text-xs font-normal">/ mes</span>
          </div>
          <p className="text-[11px] text-emerald-100/70 mt-2">
            Sumando grifos cerrados o en reducción.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#ebf3f1] border border-emerald-200 text-[#1a2e35]">
          <div className="text-xs text-emerald-800 uppercase tracking-wider font-semibold">Días Adelantados</div>
          <div className="font-display text-2xl font-black text-emerald-900 mt-1">
            +{clearMap.daysSavedCount} días
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            ¡Esto acelerás tu meta dada tus finanzas actuales hoy!
          </p>
        </div>
      </div>

      {/* Main Body List of Expenses */}
      <div className="p-6 rounded-2xl bg-white border border-[#eaeaea] shadow-xs flex flex-col gap-4">
        <div className="flex justify-between items-center gap-4">
          <div>
            <h4 className="font-display text-base font-bold text-[#112420] flex items-center gap-1.5">
              <Droplets className="w-5 h-5 text-blue-500 animate-pulse" />
              Grifos de Consumo
            </h4>
            <span className="text-xs text-gray-400">Gastos prescindibles para regular</span>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            id="btn-toggle-add-grifo"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo Grifo
          </button>
        </div>

        {/* Add custom expense stream collapsible form */}
        {showAddForm && (
          <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-blue-50/10 border border-blue-100/50 flex flex-col gap-3">
            <div className="text-xs font-semibold text-blue-900 uppercase">Agregar Grifo Nuevo</div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 font-semibold mb-1">Nombre del gasto</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Cafecito de paso, Delivery los findes"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 text-xs outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 font-semibold mb-1">Costo mensual estimado (AR$)</label>
                <input
                  type="number"
                  required
                  placeholder="Ej. 18000"
                  value={monthlyCost}
                  onChange={(e) => setMonthlyCost(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 text-xs outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-500 font-semibold mb-1">Breve descripción / Por qué</label>
              <input
                type="text"
                placeholder="Ej. Café que me tomo camino al laburo casi por inercia"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-gray-200 text-xs outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 font-semibold mb-1">Estado inicial</label>
              <div className="flex gap-2">
                {(["goteando", "reduciendo", "cerrada"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setStatus(opt)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer capitalize ${
                      status === opt
                        ? opt === "goteando"
                          ? "bg-red-650 text-white border-red-650"
                          : opt === "reduciendo"
                            ? "bg-amber-500 text-white border-amber-500"
                            : "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {opt === "goteando" ? "💧 Goteando" : opt === "reduciendo" ? "⏳ Reduciendo" : "🔒 Cerrada"}
                  </button>
                ))}
              </div>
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
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
              >
                Agregar Grifo
              </button>
            </div>
          </form>
        )}

        {/* Grifos Lists */}
        <div className="flex flex-col gap-3">
          {grifos.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-6">No tenés grifos ingresados todavía.</p>
          ) : (
            grifos.map((grifo, idx) => {
              const { id, name, monthlyCost, description, daysSavedPerMonth, status: curStatus } = grifo;

              return (
                <div
                  key={id || idx}
                  className={`p-4 rounded-xl border flex flex-col gap-3.5 transition-all ${
                    curStatus === "cerrada"
                      ? "bg-emerald-50/20 border-emerald-100"
                      : curStatus === "reduciendo"
                        ? "bg-amber-50/20 border-amber-100"
                        : "bg-white border-[#f0eeee]"
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h5 className="text-sm font-bold text-[#1a2e35]">{name}</h5>
                        {/* Current Badge */}
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                          curStatus === "goteando"
                            ? "bg-red-50 text-red-700 border-red-105"
                            : curStatus === "reduciendo"
                              ? "bg-amber-50 text-amber-700 border-amber-105"
                              : "bg-emerald-50 text-emerald-800 border-emerald-105"
                        }`}>
                          {curStatus === "goteando" ? "💧 goteando" : curStatus === "reduciendo" ? "⏳ reduciendo" : "🔒 cerrada"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 leading-snug">
                        {description}
                      </p>
                    </div>

                    <button
                      onClick={() => onDeleteGrifo(idx)}
                      className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-gray-50 shrink-0 cursor-pointer"
                      title="Eliminar grifo"
                      id={`btn-delete-grifo-${idx}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Financial calculation footer */}
                  <div className="pt-2 border-t border-dashed border-[#faf5f0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-gray-400">Gasto mensual: </span>
                      <strong className="text-[#1a2e35]">${monthlyCost.toLocaleString("es-AR")}</strong>
                      <span className="text-gray-400"> • Ahorro en meta: </span>
                      <strong className="text-emerald-700">+{daysSavedPerMonth} días/mes</strong>
                    </div>

                    {/* Cycle control button */}
                    <div className="flex gap-1 bg-gray-50 p-0.5 rounded-lg border border-gray-100 self-stretch sm:self-auto uppercase font-bold text-[10px]">
                      {(["goteando", "reduciendo", "cerrada"] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => onUpdateGrifoStatus(idx, st)}
                          className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                            curStatus === st
                              ? st === "goteando"
                                ? "bg-red-600 text-white shadow-xs"
                                : st === "reduciendo"
                                  ? "bg-amber-500 text-white shadow-xs"
                                  : "bg-emerald-700 text-white shadow-xs"
                              : "text-gray-400 hover:text-gray-600"
                          }`}
                        >
                          {st === "goteando" ? "💧 Goteando" : st === "reduciendo" ? "⏳ Reduciendo" : "🔒 Cerrada"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-blue-50/30 border border-blue-100 font-[#2a4d53] text-xs flex gap-2.5 leading-relaxed">
        <Activity className="w-4.5 h-4.5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <strong>¿Qué representa reduciendo?</strong> Significa que bajaste a la mitad este gasto en vez de cortarlo de una (por ejemplo, tomar café afuera 2 veces por semana en lugar de 5). Clara calcula el 50% de ahorro para adelantar días hacia tu meta.
        </div>
      </div>
    </div>
  );
};
