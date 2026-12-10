import { moneda } from "../lib/utils";

export default function ReservasList({ reservas, onFinalizar, finalizando }) {
  if (reservas.length === 0) {
    return <p className="text-center text-slate-500 py-16">Aún no hay reservas registradas.</p>;
  }
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-left text-slate-500">
          <tr>
            {["#", "Vehículo", "Cliente", "Periodo", "Total", "Estado", ""].map((h) => (
              <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {reservas.map((r) => (
            <tr key={r.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-slate-400">{r.id}</td>
              <td className="px-4 py-3">
                <p className="font-medium text-slate-900">{r.vehiculoMarca} {r.vehiculoModelo}</p>
                <p className="text-xs text-slate-400">{r.vehiculoPlaca}</p>
              </td>
              <td className="px-4 py-3">
                <p className="text-slate-900">{r.nombreCliente}</p>
                <p className="text-xs text-slate-400">{r.emailCliente}</p>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-600">{r.fechaInicio} → {r.fechaFin}</td>
              <td className="px-4 py-3 font-semibold whitespace-nowrap">{moneda(r.costoTotal)}</td>
              <td className="px-4 py-3">
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  r.estado === "ACTIVA" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
                }`}>
                  {r.estado}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                {r.estado === "ACTIVA" && (
                  <button
                    onClick={() => onFinalizar(r.id)}
                    disabled={finalizando === r.id}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:bg-slate-300"
                  >
                    {finalizando === r.id ? "…" : "Finalizar"}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
