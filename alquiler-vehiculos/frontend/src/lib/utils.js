export const moneda = (v) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(v || 0));

export const hoy = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD local

// Misma regla que el backend: mínimo 1 día.
export const calcularDias = (inicio, fin) => {
  if (!inicio || !fin) return 0;
  const ms = new Date(fin) - new Date(inicio);
  if (ms < 0) return 0;
  return Math.max(1, Math.round(ms / 86400000));
};
