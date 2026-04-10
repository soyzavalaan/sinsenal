# 📡 SinSeñal — Plataforma de Eventos Locales

Aplicación web para administrar eventos sociales como fiestas locales, conciertos, ferias y venta de boletos.

## Demo

🔑 **Contraseña de admin:** `sinsenal2026`

### Funcionalidades

- **Catálogo de eventos** con tarjetas visuales, filtros por categoría/estado y búsqueda.
- **Panel de administración** con tabla de control, estadísticas y gestión de boletos.
- **Venta de tickets** con control de aforo y barra de progreso en tiempo real.
- **CRUD completo** para crear, editar, eliminar y abrir/cerrar eventos.
- **Persistencia local** con `localStorage` (los datos se mantienen entre sesiones del navegador).

## Requisitos

- Node.js ≥ 18

## Instalación local

```bash
git clone https://github.com/soyzavalaan/sinsenal.git
cd sinsenal
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

## Build para producción

```bash
npm run build
```

Los archivos estáticos quedan en `dist/`.

## Deploy en Render

1. Sube este repositorio a GitHub.
2. En [Render](https://render.com), crea un nuevo **Static Site**.
3. Conecta tu repo de GitHub.
4. Configura:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
5. Render desplegará automáticamente con cada push.

> También puedes usar el archivo `render.yaml` incluido para deploy automático con [Render Blueprints](https://render.com/docs/blueprint-spec).

## Stack

- React 19
- Vite 6
- CSS-in-JS (estilos inline)
- localStorage para persistencia

## Licencia

MIT
