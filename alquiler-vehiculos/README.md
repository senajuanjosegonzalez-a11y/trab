# 🚘 Sistema de Alquiler de Vehículos (Carros y Motos)

Monorepo académico desplegado 100% por CLI.

```
/notification-worker   Cloudflare Worker (TypeScript) -> correo con Resend
/backend               Spring Boot 3.3 + Java 21 + PostgreSQL  -> Railway
/frontend              React + Vite + Tailwind + Axios          -> Vercel
```

**Flujo:** Frontend → Backend (REST) → Worker (webhook `X-Webhook-Secret`) → Resend → correo al cliente.

## Requisitos previos
- Node.js 18+ y npm
- Cuenta en Cloudflare, Railway, Vercel y Resend (API key en https://resend.com/api-keys)
- CLIs: `npm i -g @railway/cli vercel` (wrangler se usa con `npx`)
- Opcional para probar local: Java 21 y Maven

---
## FASE 1 · Cloudflare Worker

```bash
cd notification-worker
npm install
npx wrangler login

# 1) Primer despliegue (crea el Worker). Anota la URL: https://notification-worker.<tu-subdominio>.workers.dev
npx wrangler deploy

# 2) Secretos
export WEBHOOK_SECRET=$(openssl rand -hex 32)
echo "WEBHOOK_SECRET=$WEBHOOK_SECRET"          # ¡guárdalo! lo necesitas en la Fase 3
echo "$WEBHOOK_SECRET" | npx wrangler secret put WEBHOOK_SECRET
echo "re_TU_API_KEY_DE_RESEND" | npx wrangler secret put RESEND_API_KEY

# 3) Probar (con onboarding@resend.dev el "to" debe ser el correo de tu cuenta Resend)
curl -X POST "https://notification-worker.<tu-subdominio>.workers.dev" \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: $WEBHOOK_SECRET" \
  -d '{
    "reservaId": 1,
    "nombreCliente": "Juan Pérez",
    "emailCliente": "tu-correo@ejemplo.com",
    "vehiculo": {"marca":"Toyota","modelo":"Corolla 2023","placa":"ABC123","tipo":"CARRO"},
    "fechaInicio": "2026-12-10",
    "fechaFin": "2026-12-13",
    "costoTotal": "540000"
  }'
# Esperado: {"sent":true}.  Sin header o con secreto malo: 401.
```

## FASE 2 · Backend (probar local, opcional)
```bash
cd backend
# necesitas un Postgres local (ej: docker run -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=alquiler -p 5432:5432 postgres:16)
mvn spring-boot:run
curl http://localhost:8080/api/vehiculos
```
Endpoints: `GET/POST /api/vehiculos`, `GET /api/vehiculos/{id}`, `GET/POST /api/reservas`, `PUT /api/reservas/{id}/finalizar`.

## FASE 3 · PostgreSQL + Backend en Railway
```bash
railway login
cd alquiler-vehiculos            # raíz del monorepo
railway init --name alquiler-vehiculos

railway add --database postgres                 # servicio llamado "Postgres"
railway add --service backend                   # servicio vacío para el backend

# Variables (comillas simples: ${{...}} lo resuelve Railway, no tu shell)
railway variables --service backend \
  --set 'SPRING_DATASOURCE_URL=jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}' \
  --set 'SPRING_DATASOURCE_USERNAME=${{Postgres.PGUSER}}' \
  --set 'SPRING_DATASOURCE_PASSWORD=${{Postgres.PGPASSWORD}}' \
  --set "NOTIFICATION_WORKER_URL=https://notification-worker.<tu-subdominio>.workers.dev" \
  --set "NOTIFICATION_WORKER_SECRET=$WEBHOOK_SECRET" \
  --set 'CORS_ALLOWED_ORIGINS=*'

# Desplegar SOLO la carpeta backend (usa su Dockerfile)
railway up ./backend --path-as-root --service backend

# Dominio público
railway domain --service backend
# -> https://backend-production-xxxx.up.railway.app

curl https://backend-production-xxxx.up.railway.app/api/vehiculos
```
> Si tu versión del CLI usa otra sintaxis, revisa `railway add --help`, `railway variables --help` y `railway up --help`.

## FASE 4 · Frontend (probar local, opcional)
```bash
cd frontend
cp .env.example .env     # VITE_API_URL=https://backend-production-xxxx.up.railway.app/api
npm install
npm run dev
```

## FASE 5 · Frontend en Vercel + verificación
```bash
cd frontend
vercel login
vercel link --yes
printf "https://backend-production-xxxx.up.railway.app/api" | vercel env add VITE_API_URL production
vercel --prod --yes
# -> https://tu-proyecto.vercel.app

# Cerrar CORS solo a tu frontend (Railway redespliega solo)
railway variables --service backend --set "CORS_ALLOWED_ORIGINS=https://tu-proyecto.vercel.app"
```

**Alternativa Cloudflare Pages:**
```bash
cd frontend && VITE_API_URL=https://backend-production-xxxx.up.railway.app/api npm run build
npx wrangler pages deploy dist --project-name alquiler-frontend
```

### ✅ Verificación end-to-end (guion para la sustentación)
1. `curl <backend>/api/vehiculos` → lista con 8 vehículos (carga inicial).
2. Abrir el frontend → filtrar `CARRO` / `MOTO` y "Solo disponibles".
3. Reservar un vehículo → el modal muestra el total estimado → confirmar.
4. Revisar el correo recibido (plantilla HTML) → evidencia del webhook al Worker.
5. Catálogo: el vehículo aparece "Alquilado" y el botón Reservar queda deshabilitado.
6. Pestaña Reservas → **Finalizar** → el vehículo vuelve a "Disponible".
7. Logs: `railway logs --service backend` y `npx wrangler tail` (en `/notification-worker`).
8. Seguridad: el `curl` al Worker sin `X-Webhook-Secret` devuelve 401.

## Solución de problemas
| Síntoma | Causa / solución |
|---|---|
| Correo no llega | `onboarding@resend.dev` solo envía al dueño de la cuenta; verifica un dominio en Resend y cambia `FROM_EMAIL` en `wrangler.toml`. |
| Error CORS en el navegador | Revisa `CORS_ALLOWED_ORIGINS` (sin `/` final). |
| Backend no conecta a la BD | Verifica que el servicio de Postgres se llame `Postgres` (referencias `${{Postgres.*}}`). |
| Frontend llama a localhost | `VITE_API_URL` debe existir **antes** del build; vuelve a ejecutar `vercel --prod`. |
