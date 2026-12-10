import { useCallback, useEffect, useMemo, useState } from "react";
import { errorMessage, finalizarReserva, getReservas, getVehiculos } from "./lib/api";
import VehiculoCard from "./components/VehiculoCard";
import ReservaModal from "./components/ReservaModal";
import ReservasList from "./components/ReservasList";

const TIPOS = ["TODOS", "CARRO", "MOTO"];

export default function App() {
  const [vista, setVista] = useState("catalogo");
  const [vehiculos, setVehiculos] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [tipo, setTipo] = useState("TODOS");
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [seleccionado, setSeleccionado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [finalizando, setFinalizando] = useState(null);
  const [toast, setToast] = useState(null);

  const avisar = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  const cargar = useCallback(async () => {
    try {
      const [v, r] = await Promise.all([getVehiculos(), getReservas()]);
      setVehiculos(v);
      setReservas(r);
    } catch (e) {
      avisar(errorMessage(e), false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(
    () =>
      vehiculos.filter(
        (v) => (tipo === "TODOS" || v.tipo === tipo) && (!soloDisponibles || v.disponible)
      ),
    [vehiculos, tipo, soloDisponibles]
  );

  const finalizar = async (id) => {
    setFinalizando(id);
    try {
      await finalizarReserva(id);
      avisar("Alquiler finalizado, vehículo liberado");
      await cargar();
    } catch (e) {
      avisar(errorMessage(e), false);
    } finally {
      setFinalizando(null);
    }
  };

  const tab = (id, label) => (
    <button
      onClick={() => setVista(id)}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
        vista === id ? "bg-white text-indigo-700" : "text-indigo-100 hover:bg-indigo-500/40"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen">
      <header className="bg-gradient-to-r from-indigo-700 to-violet-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">🚘 RentaYa</h1>
            <p className="text-indigo-100 text-sm">Alquiler de carros y motos</p>
          </div>
          <nav className="flex gap-2">
            {tab("catalogo", "Catálogo")}
            {tab("reservas", `Reservas (${reservas.length})`)}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {vista === "catalogo" && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
                {TIPOS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTipo(t)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium ${
                      tipo === t ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={soloDisponibles}
                  onChange={(e) => setSoloDisponibles(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                Solo disponibles
              </label>
            </div>

            {loading ? (
              <p className="text-center text-slate-500 py-16">Cargando catálogo…</p>
            ) : filtrados.length === 0 ? (
              <p className="text-center text-slate-500 py-16">No hay vehículos con esos filtros.</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtrados.map((v) => (
                  <VehiculoCard key={v.id} vehiculo={v} onReservar={setSeleccionado} />
                ))}
              </div>
            )}
          </>
        )}

        {vista === "reservas" && (
          <ReservasList reservas={reservas} onFinalizar={finalizar} finalizando={finalizando} />
        )}
      </main>

      {seleccionado && (
        <ReservaModal
          vehiculo={seleccionado}
          onClose={() => setSeleccionado(null)}
          onCreada={async () => {
            setSeleccionado(null);
            avisar("¡Reserva creada! Revisa tu correo de confirmación");
            await cargar();
          }}
        />
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[60] px-4 py-3 rounded-xl text-sm text-white shadow-lg ${
            toast.ok ? "bg-emerald-600" : "bg-rose-600"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
