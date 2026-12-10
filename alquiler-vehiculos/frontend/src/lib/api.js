import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  timeout: 20000,
});

export const getVehiculos = () => api.get("/vehiculos").then((r) => r.data);
export const getReservas = () => api.get("/reservas").then((r) => r.data);
export const crearReserva = (data) => api.post("/reservas", data).then((r) => r.data);
export const finalizarReserva = (id) => api.put(`/reservas/${id}/finalizar`).then((r) => r.data);

export const errorMessage = (err) => {
  const d = err?.response?.data;
  if (d?.details) return Object.values(d.details).join(" · ");
  return d?.message || "No se pudo conectar con el servidor";
};
