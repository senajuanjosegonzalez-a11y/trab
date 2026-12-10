export interface Env {
  WEBHOOK_SECRET: string;
  RESEND_API_KEY: string;
  FROM_EMAIL: string;
}

interface ReservaPayload {
  reservaId: number;
  nombreCliente: string;
  emailCliente: string;
  vehiculo: { marca: string; modelo: string; placa: string; tipo: string };
  fechaInicio: string;
  fechaFin: string;
  costoTotal: number | string;
}

const json = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const escapeHtml = (s: unknown): string =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const moneda = (v: number | string): string =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(v));

function isValid(b: any): b is ReservaPayload {
  return (
    b &&
    typeof b.nombreCliente === "string" &&
    typeof b.emailCliente === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.emailCliente) &&
    b.vehiculo &&
    typeof b.vehiculo.marca === "string" &&
    typeof b.vehiculo.modelo === "string" &&
    typeof b.vehiculo.placa === "string" &&
    typeof b.fechaInicio === "string" &&
    typeof b.fechaFin === "string" &&
    b.costoTotal !== undefined
  );
}

function buildHtml(r: ReservaPayload): string {
  const fila = (k: string, v: string) =>
    `<tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6">${k}</td>
     <td style="padding:10px 0;text-align:right;font-weight:600;color:#111827;border-bottom:1px solid #f3f4f6">${escapeHtml(v)}</td></tr>`;

  return `<!DOCTYPE html>
<html lang="es"><body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
      <tr><td style="background:#4f46e5;padding:28px;text-align:center">
        <h1 style="margin:0;color:#ffffff;font-size:22px">Reserva confirmada ✔</h1>
      </td></tr>
      <tr><td style="padding:28px">
        <p style="margin:0 0 16px;color:#374151;font-size:15px">Hola <strong>${escapeHtml(r.nombreCliente)}</strong>, tu reserva <strong>#${escapeHtml(r.reservaId)}</strong> fue registrada con éxito.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
          ${fila("Vehículo", `${r.vehiculo.marca} ${r.vehiculo.modelo}`)}
          ${fila("Tipo", r.vehiculo.tipo)}
          ${fila("Placa", r.vehiculo.placa)}
          ${fila("Desde", r.fechaInicio)}
          ${fila("Hasta", r.fechaFin)}
          ${fila("Total", moneda(r.costoTotal))}
        </table>
        <p style="margin:24px 0 0;color:#6b7280;font-size:13px">Gracias por elegirnos. Si tienes dudas, responde a este correo.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "GET") {
      return json({ status: "ok", service: "notification-worker" });
    }
    if (request.method !== "POST") {
      return json({ error: "Método no permitido" }, 405);
    }

    const provided = request.headers.get("X-Webhook-Secret") ?? "";
    if (!env.WEBHOOK_SECRET || !safeEqual(provided, env.WEBHOOK_SECRET)) {
      return json({ error: "No autorizado" }, 401);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ error: "JSON inválido" }, 400);
    }
    if (!isValid(body)) {
      return json({ error: "Payload incompleto o inválido" }, 400);
    }

    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [body.emailCliente],
        subject: `Confirmación de reserva #${body.reservaId} - ${body.vehiculo.marca} ${body.vehiculo.modelo}`,
        html: buildHtml(body),
      }),
    });

    if (!resp.ok) {
      return json({ error: "Fallo al enviar con Resend", detail: await resp.text() }, 502);
    }
    return json({ sent: true });
  },
};
