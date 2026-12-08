# Vektor CRM Field v7.37

CRM de campo (PWA single-file): visitas, prospección por zona, SPIN/BANT/MEDDIC, rutas, mapa y checklist semanal.

## URL de producción (GitHub Pages)

**https://ricardoboytez-alt.github.io/crm-ventas/**

Tras el primer deploy exitoso, abre ese enlace (HTTPS) e instala la PWA en el celular.

![Pages](https://github.com/ricardoboytez-alt/crm-ventas/actions/workflows/static.yml/badge.svg)

## Contenido del paquete

| Archivo | Descripción |
|---------|-------------|
| `index.html` | **Entrada principal** (mismo contenido que la app) |
| `crm-field-v7.37-fixed.html` | Copia con nombre de versión |
| `vektor-logo.svg` | Logo Vektor |
| `spin-engine.js` | Motor SPIN (scoring) extraído para tests |
| `spin-engine.test.js` | Pruebas unitarias SPIN (`node spin-engine.test.js`) |
| `ONBOARDING-INSTALACION-PWA.md` | Checklist Android + iPhone para el equipo de ventas |
| `README.md` | Este archivo |

## Cómo ejecutar

### Producción (recomendado)
1. Espera a que el workflow **Deploy static content to Pages** quede en verde.
2. Abre https://ricardoboytez-alt.github.io/crm-ventas/
3. Instala como app (ver onboarding).

### Desarrollo local
```bash
npx --yes serve -l 3000 .
# Abrir http://localhost:3000/
```

## Login demo
- Email: `admin@crm.local`
- Password: `admin123`

## Stack
- HTML/CSS/JS vanilla, PWA (manifest + Service Worker)
- IndexedDB v2 (stores: clients, visits, zones, settings + índices)
- Leaflet + Mapbox Directions (opcional con token) / OSRM fallback
- Coach SPIN / BANT / MEDDIC + scoring predictivo

## Tests SPIN
```bash
node spin-engine.test.js
```
