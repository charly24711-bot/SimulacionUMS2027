# Despliegue — cómo mostrar el simulador a los médicos

Hay dos formas. Elegí según lo que necesites mostrar.

---

## Opción A — Netlify (estático, 2 minutos)

**Sirve para:** que los médicos recorran los tres módulos, prueben el diálogo, el examen físico, los hallazgos, la conducta y las pupilas.

**No sirve para:** guardar registros, tablero docente con datos, foro, monitor en vivo. Todo eso necesita el servidor (la app lo tolera: no se rompe, simplemente no guarda).

### Pasos

1. Compilar:

```bash
npm run build
```

2. Entrar a **https://app.netlify.com/drop** (con cuenta gratuita).
3. Arrastrar la carpeta **`dist`** completa a la zona de carga.
4. Netlify devuelve una URL tipo `https://nombre-random.netlify.app`.
5. Renombrarla en *Site settings → Change site name* → `simulacion-upms`.
6. Compartir el link con los médicos.

### Alternativa: conectar el repositorio

Si preferís que se actualice solo con cada push:

1. Netlify → *Add new site* → *Import an existing project* → GitHub.
2. Elegir `SimulacionUMS2027`.
3. Netlify lee `netlify.toml` (build `npm run build`, publish `dist`).
4. Deploy.

---

## Opción B — Contenedor Docker (app completa)

**Sirve para:** todo, incluida la persistencia y el tablero docente.

El `Dockerfile` ya está en la raíz del proyecto: compila y sirve estáticos + API en un solo proceso (el mismo modo sala del box).

### En una VPS o en Render/Fly.io

```bash
docker build -t upms-simulador .
docker run -d -p 80:5174 --name upms upms-simulador
```

Variables útiles:

| Variable | Valor | Para qué |
|---|---|---|
| `API_PROXY_PORT` | 5174 | Puerto interno |
| `API_ENABLED` | false | Sin IA (banco curado) |
| `STUDY_ID` | estudio-2027-01 | Trazabilidad |
| `INSTRUMENT_VERSION` | 1.0.0 | Versión del instrumento |

### En un servicio tipo Render

1. *New → Web Service* → conectar repo.
2. Runtime: **Docker**.
3. Puerto: **5174**.
4. Deploy.

---

## Qué ve el médico

| Sección | Estático (Netlify) | Contenedor |
|---|---|---|
| Casos y diálogo | ✅ | ✅ |
| Examen físico y Glasgow | ✅ | ✅ |
| Hallazgos (M2) | ✅ | ✅ |
| Conducta (M3) | ✅ | ✅ |
| Evaluación pupilar | ✅ | ✅ |
| Informe al cerrar | ✅ (en pantalla) | ✅ + guardado |
| Tablero docente | ⚠️ vacío | ✅ |
| Foro y monitor en vivo | ❌ | ✅ |

---

## Recomendación

- **Para la validación de los médicos:** Netlify. Es un link, no requiere que nadie instale nada, y alcanza para que recorran los casos.
- **Para el piloto con alumnos:** contenedor en una VPS o la mini PC del box.

## Nota sobre el peso

`dist` pesa **122 MB** (incluye los videos). Netlify gratuito soporta 100 GB de tráfico mensual: sobra para una revisión con tres médicos.

---

## Modo demostración (tablero docente con datos de ejemplo)

En Netlify no hay servidor, así que el tablero docente quedaría vacío. Para la
revisión de los médicos se activa un **modo demo**:

- VITE_DEMO_DATA=true (ya está en 
etlify.toml).
- El tablero muestra 4 prácticas de ejemplo con semáforo verde/ámbar/rojo,
  radar de brechas y contadores.
- Un cartel visible indica **"DATOS DE DEMOSTRACIÓN · NO SON RESULTADOS REALES"**.

En local o en el contenedor, sin esa variable, el tablero usa datos reales del
servidor. Para construir sin demo:

``bash
npm run build
``

Para construir con demo:

``bash
# PowerShell
="true"; npm run build
``