import { moneda } from "../lib/utils";

export default function VehiculoCard({ vehiculo, onReservar }) {
  const esCarro = vehiculo.tipo === "CARRO";
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition">
      <div className={`h-28 flex items-center justify-center text-6xl ${esCarro ? "bg-indigo-50" : "bg-amber-50"}`}>
        {esCarro ? "🚗" : "🏍️"}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-900">{vehiculo.marca}</h3>
            <p className="text-sm text-slate-500">{vehiculo.modelo}</p>
          </div>
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full ${
              vehiculo.disponible ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
            }`}
          >
            {vehiculo.disponible ? "Disponible" : "Alquilado"}
          </span>
        </div>
        <p className="mt-3 text-xs text-slate-400">Placa {vehiculo.placa} · {vehiculo.tipo}</p>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-lg font-bold text-slate-900">
            {moneda(vehiculo.tarifaDiaria)}
            <span className="text-xs font-normal text-slate-500"> /día</span>
          </p>
          <button
            disabled={!vehiculo.disponible}
            onClick={() => onReservar(vehiculo)}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
          >
            Reservar
          </button>
        </div>
      </div>
    </div>
  );
}
