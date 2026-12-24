# Guía del recorrido (video demo)

**Archivo:** [demo-doctor.mp4](demo-doctor.mp4) · 38 segundos · 1280×800

Recorrido que hace el revisor en el demo estático (Netlify). El video tiene los
pasos escritos en pantalla.

| # | Paso | Qué debe mirar el médico |
|---|---|---|
| 1 | Inicio → **ABRIR PACIENTE** | Que el caso carga con video y monitor |
| 2 | Pestaña **Diálogo** | Que puede elegir preguntas del guion; las claves suman |
| 3 | Pestaña **Físico** | Que cada foco ausculta y devuelve un hallazgo |
| 4 | Pestaña **Glasgow** | Maniobras + decisión pupilar (sin medir milímetros) |
| 5 | Pestaña **Estudios** | Que los estudios muestran resultado |
| 6 | Pestaña **Hallazgos** | Que marcar lo reconocido da puntaje |
| 7 | Pestaña **Dx** | Que hay un diferencial con retroalimentación |
| 8 | Pestaña **Conducta** | Que la decisión final se evalúa y se corrige |
| 9 | **Finalizar encuentro** | El informe: cobertura, brechas, hallazgos, conducta |
| 10 | **DOCENTE** | Cómo lo ve el profesor (datos de demostración) |

## Cómo regenerarlo

Si cambia la interfaz:

```bash
# 1. build con datos de demostración
$env:VITE_DEMO_DATA="true"; npm run build

# 2. grabar
node scripts/grabar_demo.cjs
```

El script sirve `dist/`, abre el navegador, recorre el caso, captura cuadros y
codifica el MP4 con ffmpeg en `docs/video/demo-doctor.mp4`.

## Qué NO muestra el video

- La persistencia real (en Netlify no hay servidor).
- El monitor en vivo con alumnos conectados.
- El foro.

Eso aparece en el piloto con la estación real.
