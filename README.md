# Miruro Anime — Plugin de Kino

Plugin para **Kino** (móvil, tableta y TV) que conecta con el catálogo de `https://miruro.cx` con arquitectura modular en `src/`, empaquetado determinista en `plugin.js` mediante `esbuild`, middleware centralizado de excepciones y logs sanitizados, pantalla propia (`screen` / `screenEvent`), verificación de sesión con `visualBrowser` e integración con **Kino Social** (`kinotvapp/kino-social`).

## Estructura del plugin

- `kino-plugin.json`: Manifiesto base `apiVersion: 6` (compatible con Kino 0.9.50+) con `enhancements["14"]` (pantalla Kino) y `enhancements["20"]` (`visualBrowser`, `openFrom.routes: ["detail"]`, `consumes.social`).
- `src/core/`:
  - `logger.js`: Logger estructurado con correlación, limpieza de secretos (`cookie`, `token`, `cf_clearance`, `query`) y buffer circular acotado.
  - `errors.js`: Errores tipados (`MiruroError`, `ERROR_KIND`) y mapeo estricto a `kino.error(..., { userMessage })`.
  - `middleware.js`: Middleware centralizado (`withExportMiddleware`, `withScreenMiddleware`, `withSettingsMiddleware`) con guarda `await null` inicial y captura única de excepciones.
  - `http.js`: Capa HTTP sobre `kino.fetch` con detección de desafíos Cloudflare (`403`/`cf-mitigated`), reintentos en `502`/`503`/`504` y validación de esquema.
- `src/api/`:
  - `sveltekit.js`: Decodificador `devalue` para rutas `__data.json` y redirecciones de SvelteKit.
  - `miruro.js`: Cliente para `/api/search/browse`, `/trending/__data.json`, `/discover/__data.json`, `/schedule/__data.json`, `/info/{id}/{slug}/__data.json`, `/watch/{id}/{slug}/__data.json` y `/api/source-status`, con caché acotada en `kino.storage`.
- `src/exports/`:
  - `catalog.js`: `search` (incluye `scopedSearch` vía `query.within`), `home`, `browse`, `episodes`, `meta`, `section`, `categories`.
  - `resolve.js`: Extracción de streams HLS/MP4, subtítulos, intros y copias SUB/DUB, con respaldo `kino.browser.capture`.
  - `settings.js`: `settingsStatus`, `action` (`verifySession`, `clearSession`) y `validateSettings`.
  - `share.js`: Hoja «Compartir en Kino Social» (`wall` / `share`) que guarda borradores sin publicar automáticamente.
  - `screen.js`: Interfaz Flutter-style responsiva para teléfono y TV (`Scaffold`, `AppBar` con `mergeWithKinoBar: true` y `dense: true`, `NavigationBar`, `titleGrid`, `heroCard`, ruta `detail`).

## Comandos de desarrollo

```bash
npm run build:plugin    # Empaqueta src/plugin.js -> plugin.js
npm run check:built     # Verifica que plugin.js coincide con src/
npm run test:plugin     # Ejecuta las pruebas offline con fixtures
node sdk/validate.mjs . # Valida manifiesto, contrato y exports con el SDK de Kino
```
