import { useMemo, useState } from "react";
import { crearReserva, errorMessage } from "../lib/api";
import { calcularDias, hoy, moneda } from "../lib/utils";

export default function ReservaModal({ vehiculo, onClose, onCreada }) {
  const [form, setForm] = useState({
    nombreCliente: "",
    emailCliente: "",
    fechaInicio: hoy(),
    fechaFin: hoy(),
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const dias = useMemo(() => calcularDias(form.fechaInicio, form.fechaFin), [form]);
  const total = dias * Number(vehiculo.tarifaDiaria);
  const fechasOk = form.fechaFin >= form.fechaInicio;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await crearReserva({ vehiculoId: vehiculo.id, ...form });
      onCreada();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <form onSubmit={submit} className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 max-h-[95vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Nueva reserva</h2>
            <p className="text-sm text-slate-500">
              {vehiculo.marca} {vehiculo.modelo} · {vehiculo.placa}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl leading-none">
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nombre completo</label>
            <input required className={input} value={form.nombreCliente} onChange={set("nombreCliente")} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Correo electrónico</label>
            <input required type="email" className={input} value={form.emailCliente} onChange={set("emailCliente")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Desde</label>
              <input required type="date" min={hoy()} className={input} value={form.fechaInicio} onChange={set("fechaInicio")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hasta</label>
              <input required type="date" min={form.fechaInicio} className={input} value={form.fechaFin} onChange={set("fechaFin")} />
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Tarifa diaria</span>
            <span>{moneda(vehiculo.tarifaDiaria)}</span>
          </div>
          <div className="flex justify-between text-slate-600 mt-1">
            <span>Días</span>
            <span>{fechasOk ? dias : "—"}</span>
          </div>
          <div className="flex justify-between font-bold text-indigo-700 text-base mt-2 pt-2 border-t border-indigo-100">
            <span>Total estimado</span>
            <span>{fechasOk ? moneda(total) : "—"}</span>
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-rose-600 bg-rose-50 rounded-lg px-3 py-2">{error}</p>}

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || !fechasOk}
            className="flex-1 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:bg-slate-300"
          >
            {loading ? "Reservando…" : "Confirmar reserva"}
          </button>
        </div>
      </form>
    </div>
  );
}
