# Vektor CRM Field — Checklist de instalación (equipo de ventas)

**App:** Vektor CRM Field (PWA)  
**Requisito:** Abrir la app por **HTTPS** o **localhost** (no funciona instalación desde `file://`).

Credenciales demo (si aplica): `admin@crm.local` / `admin123`

---

## Android (Chrome o Edge)

1. [ ] Abre el enlace de la app en **Chrome** (recomendado) o Edge.
2. [ ] Inicia sesión y espera a que cargue el dashboard.
3. [ ] Opción A: toca **Instalar en este dispositivo** en la pantalla de login.
4. [ ] Opción B: menú **⋮** → **Instalar app** / **Añadir a la pantalla de inicio**.
5. [ ] Confirma **Instalar**.
6. [ ] Verifica el icono **Vektor** en el inicio.
7. [ ] Ábrelo: debe verse **sin barra del navegador** (modo standalone).
8. [ ] (Opcional) Mantén pulsado el icono → atajos **Campo / Ruta / Mapa**.
9. [ ] Prueba offline: activa modo avión, abre la app y confirma que ves clientes/visitas guardadas.
10. [ ] Revisa el pill de storage en el header (**IDB v2** = persistente).

---

## iPhone / iPad (solo Safari)

1. [ ] Abre el enlace en **Safari** (no Chrome iOS para instalar).
2. [ ] Inicia sesión.
3. [ ] Toca el botón **Compartir** (cuadrado con flecha).
4. [ ] Desplázate y elige **Añadir a pantalla de inicio**.
5. [ ] Nombre: **Vektor** (o el que proponga Safari) → **Añadir**.
6. [ ] Abre desde el icono en el inicio (no desde una pestaña de Safari).
7. [ ] Confirma pantalla completa / sin UI de Safari.
8. [ ] Prueba una visita o nota y vuelve a abrir la app para ver que se conservó.

**Nota iOS:** notificaciones push y segundo plano están limitados; el CRM de campo funciona con datos locales (IndexedDB) al uso normal.

---

## Después de instalar (todos)

1. [ ] Completa **Configuración → Empresa** (nombre, y token Mapbox si usan rutas Mapbox).
2. [ ] Completa **Ejecutivo de cuenta** (nombre, territorio).
3. [ ] Revisa **zonas de trabajo** y clientes asignados.
4. [ ] Programa visitas del día en **Ruta**.
5. [ ] Exporta un **backup** desde Configuración al menos una vez por semana.

---

## Problemas frecuentes

| Problema | Qué hacer |
|----------|-----------|
| No aparece “Instalar” | Usa HTTPS; en Android Chrome actualizado; cierra y reabre la pestaña. |
| iPhone sin opción | Debe ser Safari → Compartir → Añadir a pantalla de inicio. |
| Datos se pierden al cerrar | Estás en modo MEM (sandbox). Usa el enlace oficial HTTPS e instala de nuevo. |
| Mapa en blanco offline | Normal: tiles necesitan red; el resto del CRM sigue usable. |
| Login falla con datos viejos | Login → **Reset datos** (solo si te lo indica soporte). |

---

## Soporte rápido

- Pill **IDB v2** = almacenamiento persistente OK  
- Pill **LS** = localStorage OK  
- Pill **MEM** = solo memoria; no usar en producción de campo  

*Documento de onboarding — Vektor CRM Field v7.37*
