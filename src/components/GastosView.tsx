import React, { useState } from "react";
import { Plus, Wallet, Calendar, Tag, Trash2, IndianRupee, Landmark, TrendingUp, Sparkles } from "lucide-react";
import { Gasto } from "../types";

interface GastosViewProps {
  gastos: Gasto[];
  onAddGasto: (amount: number, category: string, description: string) => void;
  onDeleteGasto: (id: string) => void;
}

const CATEGORIES = ["Comida / Delivery", "Salidas / Cafecito", "Suscripciones", "Transporte", "Ropa / Indumentaria", "Servicios / Facturas", "Servicios Extra", "Regalos / Gustos", "Otros"];

export const GastosView: React.FC<GastosViewProps> = ({
  gastos = [],
  onAddGasto,
  onDeleteGasto
}) => {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAddGasto(
      parsedAmount,
      category,
      description.trim() || `Gasto en ${category}`
    );

    setAmount("");
    setDescription("");
  };

  // Filter today's expenses
  const todayStr = new Date().toLocaleDateString("es-AR");
  const todayGastos = gastos.filter(
    (g) => g.date === todayStr
  );
  const totalToday = todayGastos.reduce((sum, g) => sum + g.amount, 0);

  // Group today's expenses by category for summary list
  const expensesByCategory = CATEGORIES.reduce((acc, cat) => {
    const total = todayGastos
      .filter((g) => g.category === cat)
      .reduce((sum, g) => sum + g.amount, 0);
    if (total > 0) {
      acc[cat] = total;
    }
    return acc;
  }, {} as { [key: string]: number });

  return (
    <div className="font-sans text-[#1a2e35] flex flex-col gap-6" id="gastos-view-container">
      {/* Resumen del Día Indicator */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#122420] to-[#1d3d39] text-white flex justify-between items-center shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
            <Wallet className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white">Resumen de Gastos del Día</h3>
            <p className="text-xs text-emerald-200">Gasto total acumulado hoy</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-white/60 block uppercase font-bold tracking-wider">Total Hoy ({todayStr})</span>
          <span className="font-display text-xl font-bold text-amber-300">
            ${totalToday.toLocaleString("es-AR")}
          </span>
        </div>
      </div>

      {/* Main Body Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Rapid loading expense form */}
        <div className="p-5 rounded-2xl bg-white border border-[#eaeaea] shadow-xs flex flex-col gap-4">
          <h4 className="font-display text-sm font-bold text-[#112420] flex items-center gap-1.5 border-b border-[#f5f5f5] pb-2">
            <Plus className="w-4 h-4 text-emerald-600" />
            Cargar Gasto Diario Rápido
          </h4>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div>
              <label className="block text-xs text-gray-500 font-bold mb-1">Monto gastado ($ ARS)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">$</span>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3.5 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-600 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-500 font-bold mb-1">Categoría</label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-600 bg-[#faf9f9]"
                >
                  {CATEGORIES.map((cat, idx) => (
                    <option key={idx} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-500 font-bold mb-1">Descripción corta (Opcional)</label>
              <input
                type="text"
                placeholder="Ej. Promo hamburguesa, Kiosco merienda"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              id="btn-submit-gasto"
            >
              <Plus className="w-4.5 h-4.5" />
              Registrar Gasto Rápido
            </button>
          </form>
        </div>

        {/* Breakdown dashboard list */}
        <div className="p-5 rounded-2xl bg-white border border-[#eaeaea] shadow-xs flex flex-col gap-4">
          <h4 className="font-display text-sm font-bold text-[#112420] flex items-center gap-1.5 border-b border-[#f5f5f5] pb-2">
            <Tag className="w-4 h-4 text-amber-600" />
            Detalle de Gastos de Hoy
          </h4>

          {todayGastos.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-[#faf9f9] rounded-xl border border-dashed border-gray-100 min-h-[140px]">
              <Wallet className="w-8 h-8 text-gray-300 mb-1.5" />
              <p className="text-xs text-gray-400 font-medium">Sin transacciones registradas hoy</p>
              <p className="text-[10px] text-gray-300 max-w-xs mt-0.5 leading-snug">
                Usa el formulario para empezar a auditar tus goteos invisibles y cerrar más grifos de gastos.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-3 max-h-[260px] overflow-y-auto pr-1">
              {todayGastos.map((g) => (
                <div
                  key={g.id}
                  className="p-3 rounded-xl bg-gray-50 border border-[#f0eeee] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-gray-800 block truncate">{g.description}</span>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block mt-0.5">
                      {g.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-bold text-[#1a2e35]">${g.amount.toLocaleString("es-AR")}</span>
                    <button
                      onClick={() => onDeleteGasto(g.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-white transition-all cursor-pointer"
                      title="Eliminar gasto"
                      id={`btn-delete-gasto-${g.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Breakdown summary categories list */}
          {Object.keys(expensesByCategory).length > 0 && (
            <div className="p-3.5 rounded-xl bg-emerald-50/20 border border-emerald-100 mt-2">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-2">Resumen por Categoría</h5>
              <div className="flex flex-col gap-1 text-xs">
                {Object.entries(expensesByCategory).map(([cat, total]) => (
                  <div key={cat} className="flex justify-between text-gray-600">
                    <span>{cat}</span>
                    <span className="font-semibold text-gray-700">${total.toLocaleString("es-AR")}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 flex items-start gap-2.5 text-amber-900 text-xs">
        <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Tip de Sostenibilidad:</strong> Registrar tus gastos diarios te da conciencia sensorial de en qué se evapora tu dinero. Clara usa esta información para alertarte sobre posibles nuevos grifos.
        </div>
      </div>
    </div>
  );
};
