# Sin_nombre_078b28.zip — Cliente API TypeScript

Contenido completo del zip, un archivo por sección y en el mismo orden lógico.

## Estructura

```
Sin_nombre_078b28.zip
├── package.json
├── tsconfig.json
├── README.md
├── demo.ts
├── api_client.ts
├── check_fixture.ts
└── client_behavior.test.ts
```

## Índice

1. [package.json](#1-package-json) — 378 bytes
2. [tsconfig.json](#2-tsconfig-json) — 374 bytes
3. [README.md](#3-readme-md) — 28,010 bytes
4. [demo.ts](#4-demo-ts) — 16,465 bytes
5. [api_client.ts](#5-api-client-ts) — 94,293 bytes
6. [check_fixture.ts](#6-check-fixture-ts) — 15,520 bytes
7. [client_behavior.test.ts](#7-client-behavior-test-ts) — 12,646 bytes

---

## 1. package.json

````json
{
  "name": "sin_nombre",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "demo": "tsx demo.ts",
    "demo:write": "tsx demo.ts --write",
    "typecheck": "tsc --noEmit",
    "test": "tsx --test client_behavior.test.ts",
    "check:fixtures": "tsx check_fixture.ts"
  },
  "devDependencies": {
    "tsx": "^4",
    "typescript": "^5",
    "@types/node": "^22"
  }
}
````

---

## 2. tsconfig.json

````json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": [
      "ES2022",
      "DOM"
    ],
    "types": [
      "node"
    ],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": [
    "api_client.ts",
    "demo.ts",
    "check_fixture.ts",
    "client_behavior.test.ts"
  ]
}
````

---

## 3. README.md

````markdown
# Cliente API · Sin nombre

Generado con **rae-web** (modo manual) en TypeScript.

## Operaciones

Este cliente expone **38 operaciones** (funciones exportadas y métodos de `ApiClient`), consolidadas desde las 98 llamadas capturadas. Las que comparten método y plantilla de ruta se unen en una sola función con la unión de sus parámetros.

| # | Función | Método | Ruta | Llamadas | Parámetros |
|---|---------|--------|------|----------|------------|
| 1 | `getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson` | GET | `/watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json` | 1 | `ep`, `audio`, `xSveltekitInvalidated` |
| 2 | `getApiV1CommentsCount` | GET | `/api/v1/comments/count` | 12 | `aniListID`, `episodeChapterNumber`, `mediaType` |
| 3 | `postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2` | POST | `/watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2` | 1 | `ep`, `audio` |
| 4 | `getDataJson` | GET | `/__data.json` | 6 | `xSveltekitTrailingSlash`, `xSveltekitInvalidated` |
| 5 | `getWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89n` | GET | `/watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n}/__data.json` | 1 | `ep`, `audio`, `xSveltekitInvalidated`, `injhqwyvjt72f8qoweu8yboqsnl0h89n` |
| 6 | `getApiSourceStatus` | GET | `/api/source-status` | 3 | `id`, `n`, `track` |
| 7 | `postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n` | POST | `/watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n}` | 1 | `ep`, `audio`, `injhqwyvjt72f8qoweu8yboqsnl0h89n` |
| 8 | `getWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9w` | GET | `/watch/P6joTcOcZ5MAg745EfyST5b3IZR8Vs9w/{p6jotcocz5mag745efyst5b3izr8vs9w}/__data.json` | 1 | `ep`, `audio`, `xSveltekitInvalidated`, `p6jotcocz5mag745efyst5b3izr8vs9w` |
| 9 | `getApiMessages` | GET | `/api/messages` | 3 | — |
| 10 | `postApiV1Identities` | POST | `/api/v1/identities` | 4 | — |
| 11 | `getApiAccountSession` | GET | `/api/account/session` | 3 | — |
| 12 | `getWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5` | GET | `/watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5}/__data.json` | 1 | `ep`, `audio`, `xSveltekitInvalidated`, `dmdv3zqcpnlt88skiuqjphjjphx6hnc5` |
| 13 | `postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5` | POST | `/watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5}` | 1 | `ep`, `audio`, `dmdv3zqcpnlt88skiuqjphjjphx6hnc5` |
| 14 | `getWatchDataJsonByWatch` | GET | `/watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}/__data.json` | 1 | `ep`, `audio`, `xSveltekitInvalidated`, `watch`, `bgytwb7hkjbntoPc1dkguwp1zq5povn` |
| 15 | `postWatchByWatch` | POST | `/watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}` | 1 | `ep`, `audio`, `watch`, `bgytwb7hkjbntoPc1dkguwp1zq5povn` |
| 16 | `postApiEpisodeViews` | POST | `/api/episode-views` | 2 | `animeId`, `episodeNumber`, `viewerId` |
| 17 | `getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej` | GET | `/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}/__data.json` | 3 | `xSveltekitInvalidated`, `ep`, `pc3jtmcbie5daweluyih3njcmsgrwbej` |
| 18 | `postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej` | POST | `/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}` | 1 | `ep`, `audio`, `pc3jtmcbie5daweluyih3njcmsgrwbej` |
| 19 | `getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9` | GET | `/watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/{dg0redbjypb10phj6h5_woldmkde98n9}/__data.json` | 2 | `xSveltekitInvalidated`, `ep`, `dg0redbjypb10phj6h5Woldmkde98n9` |
| 20 | `getApiSearchBrowse` | GET | `/api/search/browse` | 3 | `q`, `limit`, `type` |
| 21 | `getInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9` | GET | `/info/T2f27wb6qAFyN6dn3KhXPHs_DdmrJi9S/{t2f27wb6qafyn6dn3khxphs_ddmrji9}/__data.json` | 1 | `xSveltekitInvalidated`, `t2f27wb6qafyn6dn3khxphsDdmrji9` |
| 22 | `getInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson` | GET | `/info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json` | 2 | `xSveltekitInvalidated` |
| 23 | `getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson` | GET | `/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json` | 2 | `xSveltekitInvalidated`, `ep` |
| 24 | `postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen` | POST | `/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken` | 1 | `ep`, `audio` |
| 25 | `getDiscoverDataJson` | GET | `/discover/__data.json` | 4 | `xSveltekitInvalidated` |
| 26 | `getInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6iv` | GET | `/info/HlTCKAe6gmiHtSB9UvSN5e_0pYv7t6iV/{hltckae6gmihtsb9uvsn5e_0pyv7t6iv}/__data.json` | 1 | `xSveltekitInvalidated`, `hltckae6gmihtsb9uvsn5e0pyv7t6iv` |
| 27 | `getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c` | GET | `/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}/__data.json` | 2 | `xSveltekitInvalidated`, `ep`, `en23pihd3bnmuzgehfeCutuh7ohi2c` |
| 28 | `postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c` | POST | `/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}` | 1 | `ep`, `audio`, `en23pihd3bnmuzgehfeCutuh7ohi2c` |
| 29 | `getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip` | GET | `/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}/__data.json` | 2 | `xSveltekitInvalidated`, `ep`, `i1lam3s7kyhfobgjyywjDvyjwtcggip` |
| 30 | `postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip` | POST | `/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}` | 1 | `ep`, `audio`, `i1lam3s7kyhfobgjyywjDvyjwtcggip` |
| 31 | `getTrendingDataJson` | GET | `/trending/__data.json` | 22 | `xSveltekitInvalidated`, `season`, `year` |
| 32 | `getInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxk` | GET | `/info/LOLCpvljTD3i_0N7x0e9yrpR1H7IZuXK/{lolcpvljtd3i_0n7x0e9yrpr1h7izuxk}/__data.json` | 1 | `xSveltekitInvalidated`, `lolcpvljtd3i0n7x0e9yrpr1h7izuxk` |
| 33 | `getInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohj` | GET | `/info/vkylSMxHvqL_BPtgrbNZbzKnTuLlCoHJ/{vkylsmxhvql_bptgrbnzbzkntullcohj}/__data.json` | 1 | `xSveltekitInvalidated`, `vkylsmxhvqlBptgrbnzbzkntullcohj` |
| 34 | `getInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbry` | GET | `/info/HThDFCw9yEldIcaWtHvHsaqtiSXUSbry/{hthdfcw9yeldicawthvhsaqtisxusbry}/__data.json` | 1 | `xSveltekitInvalidated`, `hthdfcw9yeldicawthvhsaqtisxusbry` |
| 35 | `getInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson` | GET | `/info/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json` | 1 | `xSveltekitInvalidated` |
| 36 | `getScheduleDataJson` | GET | `/schedule/__data.json` | 2 | `xSveltekitInvalidated` |
| 37 | `getWatchSirotanDataJsonByWatch` | GET | `/watch/{watch}/sirotan/__data.json` | 1 | `ep`, `audio`, `xSveltekitInvalidated`, `watch` |
| 38 | `postWatchSirotanByWatch` | POST | `/watch/{watch}/sirotan` | 1 | `ep`, `audio`, `watch` |

### Ejemplo

```ts
import { getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson, getWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89n } from "./api_client.js";

const lista = await getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson();
const detalle = await getWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89n({ injhqwyvjt72f8qoweu8yboqsnl0h89n: "valor" });
```

Los valores observados en la captura van como **valores por defecto** de cada función: sobrescríbelos al llamar.

## Escrituras y guarda (`confirmWrites`)

Las operaciones de escritura (`postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2`, `postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n`, `postApiV1Identities`, `postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5`, `postWatchByWatch`, `postApiEpisodeViews`, `postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej`, `postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen`, `postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c`, `postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip`, `postWatchSirotanByWatch`) **están bloqueadas por defecto**. Cualquier `POST`, `PUT`, `PATCH` o `DELETE` lanza `ApiWriteGuardError` **antes de construir la URL o tocar la red** (no se hace ningún `fetch`). Las lecturas (`GET`, `HEAD`) no se ven afectadas.

Hay dos formas de habilitarlas. Son **independientes** entre sí:

| Forma | Alcance | Úsala para |
|-------|---------|------------|
| `createApiClient({ baseUrl, confirmWrites: true })` | **Solo esa instancia**. Las demás siguen bloqueadas | Apps y plugins (recomendada) |
| `setConfirmWrites(true)` | **Todas las funciones exportadas** del proceso. No afecta a las instancias | Scripts simples y el demo |

```ts
import { createApiClient, setConfirmWrites, postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2, ApiWriteGuardError } from "./api_client.js";

// Recomendado: instancia aislada
const api = createApiClient({ baseUrl: "https://tu-staging", confirmWrites: true });
await api.postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({});

// Alternativa global (afecta a todas las funciones exportadas)
setConfirmWrites(true);
await postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({});
setConfirmWrites(false); // vuelve a bloquear

// Sin confirmar:
try { await postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({}); } catch (e) { if (e instanceof ApiWriteGuardError) console.error(e.operation); }
```

Notas:

- Es un cambio incompatible respecto a versiones anteriores: si tu código ya llamaba a las escrituras, ahora lanza `ApiWriteGuardError` hasta que actives una de las dos formas.
- Habilitar una instancia **no** habilita el flag global, y activar el flag global **no** habilita instancias creadas sin `confirmWrites`.
- Registrar vistas o enviar reportes **no son operaciones inocuas**: apunta a staging o a datos de prueba.

## Autenticación detectada

- No se detectaron credenciales en el tráfico capturado.

## Notas

- Los valores observados (query, segmentos de ruta y cuerpo) van como **valores por defecto** de cada función: sobrescríbelos al llamar (p. ej. `getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson({ ep: "10" })`).
- Los endpoints con estado **204** responden sin cuerpo: la función devuelve `null` sin intentar leer la respuesta.
- Si el sitio rediseña su frontend, este cliente **no se rompe por eso**: consume la misma API que la web (la ventaja sobre un scraper). Sí se rompe si la **API** cambia de forma: `ApiValidationError` te lo avisa en vez de devolver datos incorrectos.
- Este cliente es `fetch` puro: **no resuelve desafíos de Cloudflare ni guarda cookies**. Si el sitio los exige, eso va en tu capa de red (por ejemplo un `fetchImpl` propio con cookie jar, o la capa de red de tu app).

## Campos `unknown` y verificación de contratos

Los campos que en el tráfico capturado llegaron SIEMPRE como `null` (p. ej. `author`, `volume`) se tipan `unknown`: su tipo real no se pudo inferir. Antes de usarlos en tu código:

1. Guarda respuestas reales en staging: `curl -s URL > fixtures/op.json`.
2. Valídalas contra el contrato: `npx tsx check_fixture.ts fixtures/*.json`.
3. Los `unknown` que lleguen CON valor se reportan como WARN: recaptura el tráfico para tiparlos.
4. En CI, usa `--strict-unknown` para convertir esos WARN en FAIL.

El typecheck solo confirma que compila; `check_fixture` confirma que el contrato coincide con respuestas reales.

## Entorno y base URL

El cliente apunta POR DEFECTO a **producción** (`https://miruro.cx`): toda llamada a las funciones exportadas, sin configurar nada, va al sitio real.

- Para staging/desarrollo: `RAE_BASE_URL=https://tu-staging npm run demo` — el demo la lee y redirige todas las llamadas sin tocar código.
- En código propio: `setBaseUrl("https://tu-staging")` antes de la primera llamada, o `createApiClient({ baseUrl: "https://tu-staging" })` para instancias independientes (ver también [Escrituras y guarda](#escrituras-y-guarda-confirmwrites)).

## Pruebas y entornos

- **Comportamiento sin red** (TS): `npm test` — suite con fetch simulado (`tsx --test`, 18 pruebas): éxito JSON, cuerpo vacío, errores HTTP, timeout en la lectura, cancelación, reintentos, campos unknown y la guarda de escrituras (flag global, instancia, independencia entre ambos, y bloqueo de PUT/PATCH/DELETE).
- **Smoke test de solo lectura**: `npm run demo` — nunca ejecuta escrituras; usa `RAE_BASE_URL=https://staging…` para apuntar a otro entorno sin tocar código.
- **Escrituras** (`npm run demo:write`): usa staging o datos de prueba, NUNCA producción. Requiere confirmación interactiva, o `RAE_CONFIRM_WRITES=1 --yes` en CI. Tras confirmar, el demo activa `setConfirmWrites(true)`; sin eso la guarda del cliente bloquea los POST. Recuerda que registrar vistas o enviar reportes NO son operaciones inocuas aunque parezcan de lectura.
- **Límites de uso**: el demo pausa 300 ms entre llamadas; respeta los límites del sitio y no lo lances en bucle contra producción.

### Checklist antes de producción

- [ ] `npm run typecheck` sin errores
- [ ] `npm test` (comportamiento del transporte) en verde
- [ ] `check_fixture` con fixtures REALES de staging en verde
- [ ] Smoke test de solo lectura en staging (`RAE_BASE_URL=… npm run demo`)
- [ ] Escrituras probadas solo con datos de prueba
- [ ] En producción, las escrituras habilitadas solo en la instancia que las necesita (`createApiClient({ confirmWrites: true })`), no con `setConfirmWrites(true)` global

## Anexo: llamadas capturadas

Las 98 llamadas del tráfico original que dieron lugar a las 38 operaciones. Es el historial de captura, no la API final: rutas con slug fijo (p. ej. un manga concreto) ya están consolidadas en la operación parametrizada correspondiente.

| # | Método | Ruta | Estado | Parámetros |
|---|--------|------|--------|------------|
| 1 | GET | /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json?ep=10&audio=sub&x-sveltekit-i… | 200 | query: ep, audio, x-sveltekit-invalidated · ruta: vtupv7d_fi4muvukv11_3__mtstfvlja |
| 2 | GET | /api/v1/comments/count?aniListID=195604&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 3 | POST | /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2?ep=10&audio=sub… | 405 | query: ep, audio · ruta: vtupv7d_fi4muvukv11_3__mtstfvlja |
| 4 | GET | /__data.json?x-sveltekit-trailing-slash=1&… | 200 | query: x-sveltekit-trailing-slash, x-sveltekit-invalidated |
| 5 | GET | /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/made-in-abyss-mezameru-shinpi/__data.json?ep=1&audio=sub&x-sveltekit-in… | 200 | query: ep, audio, x-sveltekit-invalidated · ruta: injhqwyvjt72f8qoweu8yboqsnl0h89n |
| 6 | GET | /api/v1/comments/count?aniListID=160275&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 7 | GET | /api/source-status?id=InJHQWYvjt72f8qOwEu8YbOQSn… | 200 | query: id, n, track |
| 8 | POST | /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/made-in-abyss-mezameru-shinpi?ep=1&audio=sub… | 405 | query: ep, audio · ruta: injhqwyvjt72f8qoweu8yboqsnl0h89n |
| 9 | GET | /__data.json?x-sveltekit-trailing-slash=1&… | 200 | query: x-sveltekit-trailing-slash, x-sveltekit-invalidated |
| 10 | GET | /watch/P6joTcOcZ5MAg745EfyST5b3IZR8Vs9w/seitokai-ni-mo-ana-wa-aru/__data.json?ep=9&audio=sub&x-sveltekit-in… | 200 | query: ep, audio, x-sveltekit-invalidated · ruta: p6jotcocz5mag745efyst5b3izr8vs9w |
| 11 | GET | /api/v1/comments/count?aniListID=191656&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 12 | GET | /__data.json?x-sveltekit-trailing-slash=1&… | 200 | query: x-sveltekit-trailing-slash, x-sveltekit-invalidated |
| 13 | GET | /api/messages | 200 | — |
| 14 | POST | /api/v1/identities | 200 | cuerpo JSON |
| 15 | GET | /api/account/session | 200 | — |
| 16 | GET | /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/koupen-chan/__data.json?ep=87&audio=sub&x-sveltekit-i… | 200 | query: ep, audio, x-sveltekit-invalidated · ruta: dmdv3zqcpnlt88skiuqjphjjphx6hnc5 |
| 17 | GET | /api/v1/comments/count?aniListID=185646&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 18 | GET | /api/source-status?id=dMDV3ZQcPnLT88sKIUqjPHjJph… | 200 | query: id, n, track |
| 19 | POST | /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/koupen-chan?ep=87&audio=sub… | 405 | query: ep, audio · ruta: dmdv3zqcpnlt88skiuqjphjjphx6hnc5 |
| 20 | GET | /__data.json?x-sveltekit-trailing-slash=1&… | 200 | query: x-sveltekit-trailing-slash, x-sveltekit-invalidated |
| 21 | GET | /watch/bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN/kashita-maryoku-wa-revo-barai-de-kyousei-choushuu/__data.json?ep=10&audio=sub&x-sveltekit-i… | 200 | query: ep, audio, x-sveltekit-invalidated · ruta: watch, bgytwb7hkjbnto_pc1dkguwp1zq5povn |
| 22 | GET | /api/v1/comments/count?aniListID=202250&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 23 | POST | /watch/bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN/kashita-maryoku-wa-revo-barai-de-kyousei-choushuu?ep=10&audio=sub… | 405 | query: ep, audio · ruta: watch, bgytwb7hkjbnto_pc1dkguwp1zq5povn |
| 24 | POST | /api/episode-views | 204 | cuerpo JSON |
| 25 | GET | /api/messages | 200 | — |
| 26 | POST | /api/v1/identities | 200 | cuerpo JSON |
| 27 | GET | /api/account/session | 200 | — |
| 28 | GET | /__data.json?x-sveltekit-trailing-slash=1&… | 200 | query: x-sveltekit-trailing-slash, x-sveltekit-invalidated |
| 29 | GET | /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/firefly-wedding/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: pc3jtmcbie5daweluyih3njcmsgrwbej |
| 30 | GET | /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/firefly-wedding/__data.json?ep=1&x-sveltekit-invalidated=… | 200 | query: ep, x-sveltekit-invalidated · ruta: pc3jtmcbie5daweluyih3njcmsgrwbej |
| 31 | GET | /api/v1/comments/count?aniListID=205909&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 32 | POST | /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/firefly-wedding?ep=1&audio=sub… | 405 | query: ep, audio · ruta: pc3jtmcbie5daweluyih3njcmsgrwbej |
| 33 | POST | /api/episode-views | 204 | cuerpo JSON |
| 34 | GET | /api/messages | 200 | — |
| 35 | POST | /api/v1/identities | 200 | cuerpo JSON |
| 36 | GET | /api/account/session | 200 | — |
| 37 | GET | /watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/koroshi-ai/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: dg0redbjypb10phj6h5_woldmkde98n9 |
| 38 | GET | /watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/koroshi-ai/__data.json?ep=1&x-sveltekit-invalidated=… | 200 | query: ep, x-sveltekit-invalidated · ruta: dg0redbjypb10phj6h5_woldmkde98n9 |
| 39 | GET | /api/v1/comments/count?aniListID=127050&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 40 | GET | /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/firefly-wedding/__data.json?ep=1&x-sveltekit-invalidated=… | 200 | query: ep, x-sveltekit-invalidated · ruta: pc3jtmcbie5daweluyih3njcmsgrwbej |
| 41 | POST | /api/v1/identities | 200 | cuerpo JSON |
| 42 | GET | /api/v1/comments/count?aniListID=205909&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 43 | GET | /__data.json?x-sveltekit-trailing-slash=1&… | 200 | query: x-sveltekit-trailing-slash, x-sveltekit-invalidated |
| 44 | GET | /api/search/browse?q=Juju&limit=8&type=ANIME… | 200 | query: q, limit, type |
| 45 | GET | /info/T2f27wb6qAFyN6dn3KhXPHs_DdmrJi9S/juju-sanpo-gekijouban/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: t2f27wb6qafyn6dn3khxphs_ddmrji9 |
| 46 | GET | /api/search/browse?q=Jujutensei&limit=8&type=ANI… | 200 | query: q, limit, type |
| 47 | GET | /api/search/browse?q=Tensei&limit=8&type=ANIME… | 200 | query: q, limit, type |
| 48 | GET | /info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: qkwphmbdzrknxymyvfkhmyjab14ohzw2 |
| 49 | GET | /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: qkwphmbdzrknxymyvfkhmyjab14ohzw2 |
| 50 | GET | /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json?ep=1&x-sveltekit-invalidated=… | 200 | query: ep, x-sveltekit-invalidated · ruta: qkwphmbdzrknxymyvfkhmyjab14ohzw2 |
| 51 | GET | /api/v1/comments/count?aniListID=101280&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 52 | POST | /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken?ep=1&audio=sub… | 405 | query: ep, audio · ruta: qkwphmbdzrknxymyvfkhmyjab14ohzw2 |
| 53 | GET | /info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: qkwphmbdzrknxymyvfkhmyjab14ohzw2 |
| 54 | GET | /discover/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated |
| 55 | GET | /info/HlTCKAe6gmiHtSB9UvSN5e_0pYv7t6iV/reincarnated-as-a-sword-season-2/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: hltckae6gmihtsb9uvsn5e_0pyv7t6iv |
| 56 | GET | /discover/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated |
| 57 | GET | /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/brave-bang-bravern/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: en2_3pihd3bnmuzgehfe_cutuh7ohi2c |
| 58 | GET | /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/brave-bang-bravern/__data.json?ep=1&x-sveltekit-invalidated=… | 200 | query: ep, x-sveltekit-invalidated · ruta: en2_3pihd3bnmuzgehfe_cutuh7ohi2c |
| 59 | GET | /api/v1/comments/count?aniListID=165598&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 60 | POST | /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/brave-bang-bravern?ep=1&audio=sub… | 405 | query: ep, audio · ruta: en2_3pihd3bnmuzgehfe_cutuh7ohi2c |
| 61 | GET | /discover/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated |
| 62 | GET | /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: i1lam3s7kyhfobgjyywj_dvyjwtcggip |
| 63 | GET | /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire/__data.json?ep=1&x-sveltekit-invalidated=… | 200 | query: ep, x-sveltekit-invalidated · ruta: i1lam3s7kyhfobgjyywj_dvyjwtcggip |
| 64 | GET | /api/v1/comments/count?aniListID=142193&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 65 | POST | /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire?ep=1&audio=sub… | 405 | query: ep, audio · ruta: i1lam3s7kyhfobgjyywj_dvyjwtcggip |
| 66 | GET | /discover/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated |
| 67 | GET | /trending/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated |
| 68 | GET | /trending/__data.json?season=WINTER&x-sveltekit-inv… | 200 | query: season, x-sveltekit-invalidated |
| 69 | GET | /info/LOLCpvljTD3i_0N7x0e9yrpR1H7IZuXK/jujutsu-kaisen-shimetsu-kaiyuu-zenpen/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: lolcpvljtd3i_0n7x0e9yrpr1h7izuxk |
| 70 | GET | /trending/__data.json?season=WINTER&x-sveltekit-inv… | 200 | query: season, x-sveltekit-invalidated |
| 71 | GET | /trending/__data.json?season=SPRING&x-sveltekit-inv… | 200 | query: season, x-sveltekit-invalidated |
| 72 | GET | /info/vkylSMxHvqL_BPtgrbNZbzKnTuLlCoHJ/yomi-no-tsugai/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: vkylsmxhvql_bptgrbnzbzkntullcohj |
| 73 | GET | /trending/__data.json?season=SPRING&x-sveltekit-inv… | 200 | query: season, x-sveltekit-invalidated |
| 74 | GET | /trending/__data.json?season=SUMMER&x-sveltekit-inv… | 200 | query: season, x-sveltekit-invalidated |
| 75 | GET | /info/HThDFCw9yEldIcaWtHvHsaqtiSXUSbry/the-exiled-heavy-knight-knows-how-to-game-the-system/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: hthdfcw9yeldicawthvhsaqtisxusbry |
| 76 | GET | /trending/__data.json?season=SUMMER&x-sveltekit-inv… | 200 | query: season, x-sveltekit-invalidated |
| 77 | GET | /trending/__data.json?season=FALL&x-sveltekit-inval… | 200 | query: season, x-sveltekit-invalidated |
| 78 | GET | /info/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated · ruta: vtupv7d_fi4muvukv11_3__mtstfvlja |
| 79 | GET | /trending/__data.json?season=FALL&x-sveltekit-inval… | 200 | query: season, x-sveltekit-invalidated |
| 80 | GET | /trending/__data.json?season=FALL&year=2025&x-svelt… | 200 | query: season, year, x-sveltekit-invalidated |
| 81 | GET | /trending/__data.json?season=WINTER&year=2025&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 82 | GET | /trending/__data.json?season=SPRING&year=2025&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 83 | GET | /trending/__data.json?season=SUMMER&year=2025&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 84 | GET | /trending/__data.json?season=FALL&year=2025&x-svelt… | 200 | query: season, year, x-sveltekit-invalidated |
| 85 | GET | /trending/__data.json?season=FALL&year=2024&x-svelt… | 200 | query: season, year, x-sveltekit-invalidated |
| 86 | GET | /trending/__data.json?season=SUMMER&year=2024&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 87 | GET | /trending/__data.json?season=SPRING&year=2024&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 88 | GET | /trending/__data.json?season=WINTER&year=2024&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 89 | GET | /trending/__data.json?season=WINTER&year=2027&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 90 | GET | /trending/__data.json?season=SPRING&year=2027&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 91 | GET | /trending/__data.json?season=SUMMER&year=2027&x-sve… | 200 | query: season, year, x-sveltekit-invalidated |
| 92 | GET | /trending/__data.json?season=FALL&year=2027&x-svelt… | 200 | query: season, year, x-sveltekit-invalidated |
| 93 | GET | /schedule/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated |
| 94 | GET | /watch/LQXJam5fP-DmSAypJsYCaAmLk222jZ5v/sirotan/__data.json?ep=10&audio=sub&x-sveltekit-i… | 200 | query: ep, audio, x-sveltekit-invalidated · ruta: watch |
| 95 | GET | /api/v1/comments/count?aniListID=209709&episodeChapt… | 200 | query: aniListID, episodeChapterNumber, mediaType |
| 96 | GET | /api/source-status?id=LQXJam5fP-DmSAypJsYCaAmLk2… | 200 | query: id, n, track |
| 97 | POST | /watch/LQXJam5fP-DmSAypJsYCaAmLk222jZ5v/sirotan?ep=10&audio=sub… | 405 | query: ep, audio · ruta: watch |
| 98 | GET | /schedule/__data.json?x-sveltekit-invalidated=01… | 200 | query: x-sveltekit-invalidated |
````

---

## 4. demo.ts

````typescript
/**
 * Smoke test del cliente generado.
 *
 * Por defecto SOLO LECTURA: no ejecuta operaciones de escritura (POST/
 * PUT/DELETE/PATCH), para poder lanzarlo contra cualquier entorno sin
 * efectos secundarios.
 *
 *   npm run demo            → solo GET/HEAD, pausa de 300 ms entre llamadas
 *   npm run demo:write      → incluye escrituras, PIDE CONFIRMACIÓN
 *                            interactiva con el listado y la URL destino;
 *                            usa staging: los POST usan los valores
 *                            observados en el tráfico y pueden mutar datos
 *                            reales o disparar reportes/métricas.
 *   --yes                   → omite la confirmación; SOLO con
 *                            RAE_CONFIRM_WRITES=1 (staging/CI)
 */
import process from "node:process";
import {
  ApiError,
  ApiParseError,
  ApiTimeoutError,
  ApiValidationError,
  setBaseUrl,
  setConfirmWrites,
  getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson, getApiV1CommentsCount, postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2, getDataJson, getWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89n, getApiSourceStatus, postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n, getWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9w, getApiMessages, postApiV1Identities, getApiAccountSession, getWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5, postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5, getWatchDataJsonByWatch, postWatchByWatch, postApiEpisodeViews, getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej, postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej, getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9, getApiSearchBrowse, getInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9, getInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson, getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson, postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen, getDiscoverDataJson, getInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6iv, getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c, postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c, getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip, postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip, getTrendingDataJson, getInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxk, getInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohj, getInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbry, getInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson, getScheduleDataJson, getWatchSirotanDataJsonByWatch, postWatchSirotanByWatch,
} from "./api_client.js";

const WRITE = process.argv.includes("--write");
// --yes solo con confirmación de entorno: evita mutar producción por accidente
const YES = process.argv.includes("--yes") && (process.env.RAE_CONFIRM_WRITES === "1" || process.env.RAE_CONFIRM_WRITES === "true");
if (process.argv.includes("--yes") && !YES) {
  console.error("--yes ignorado: exporta RAE_CONFIRM_WRITES=1 para omitir la confirmación (solo staging/CI).");
}
// RAE_BASE_URL: apunta el smoke test a staging/local sin tocar el código
if (process.env.RAE_BASE_URL) setBaseUrl(process.env.RAE_BASE_URL);

async function main(): Promise<void> {
  const endpoints: Array<{ method: string; label: string; write: boolean; invoke: () => Promise<unknown> }> = [
    { method: "GET", label: "GET /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json", write: false, invoke: () => getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson({ ep: "10", audio: "sub", xSveltekitInvalidated: "01" }) },
    { method: "GET", label: "GET /api/v1/comments/count", write: false, invoke: () => getApiV1CommentsCount({ aniListID: "195604", episodeChapterNumber: "10", mediaType: "anime" }) },
    { method: "POST", label: "POST /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2", write: true, invoke: () => postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({ ep: "10", audio: "sub" }) },
    { method: "GET", label: "GET /__data.json", write: false, invoke: () => getDataJson({ xSveltekitTrailingSlash: "1", xSveltekitInvalidated: "01" }) },
    { method: "GET", label: "GET /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/made-in-abyss-mezameru-shinpi/__data.json", write: false, invoke: () => getWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89n({ ep: "1", audio: "sub", xSveltekitInvalidated: "01", injhqwyvjt72f8qoweu8yboqsnl0h89n: "made-in-abyss-mezameru-shinpi" }) },
    { method: "GET", label: "GET /api/source-status", write: false, invoke: () => getApiSourceStatus({ id: "InJHQWYvjt72f8qOwEu8YbOQSnl0h89N", n: "1", track: "sub" }) },
    { method: "POST", label: "POST /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/made-in-abyss-mezameru-shinpi", write: true, invoke: () => postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n({ ep: "1", audio: "sub", injhqwyvjt72f8qoweu8yboqsnl0h89n: "made-in-abyss-mezameru-shinpi" }) },
    { method: "GET", label: "GET /watch/P6joTcOcZ5MAg745EfyST5b3IZR8Vs9w/seitokai-ni-mo-ana-wa-aru/__data.json", write: false, invoke: () => getWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9w({ ep: "9", audio: "sub", xSveltekitInvalidated: "01", p6jotcocz5mag745efyst5b3izr8vs9w: "seitokai-ni-mo-ana-wa-aru" }) },
    { method: "GET", label: "GET /api/messages", write: false, invoke: () => getApiMessages() },
    { method: "POST", label: "POST /api/v1/identities", write: true, invoke: () => postApiV1Identities() },
    { method: "GET", label: "GET /api/account/session", write: false, invoke: () => getApiAccountSession() },
    { method: "GET", label: "GET /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/koupen-chan/__data.json", write: false, invoke: () => getWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5({ ep: "87", audio: "sub", xSveltekitInvalidated: "01", dmdv3zqcpnlt88skiuqjphjjphx6hnc5: "koupen-chan" }) },
    { method: "POST", label: "POST /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/koupen-chan", write: true, invoke: () => postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5({ ep: "87", audio: "sub", dmdv3zqcpnlt88skiuqjphjjphx6hnc5: "koupen-chan" }) },
    { method: "GET", label: "GET /watch/bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}/__data.json", write: false, invoke: () => getWatchDataJsonByWatch({ ep: "10", audio: "sub", xSveltekitInvalidated: "01", watch: "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", bgytwb7hkjbntoPc1dkguwp1zq5povn: "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu" }) },
    { method: "POST", label: "POST /watch/bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}", write: true, invoke: () => postWatchByWatch({ ep: "10", audio: "sub", watch: "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", bgytwb7hkjbntoPc1dkguwp1zq5povn: "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu" }) },
    { method: "POST", label: "POST /api/episode-views", write: true, invoke: () => postApiEpisodeViews({ animeId: "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", episodeNumber: 10, viewerId: "8e11911f0831475ea32d20fd3433d1fc" }) },
    { method: "GET", label: "GET /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/firefly-wedding/__data.json", write: false, invoke: () => getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej({ xSveltekitInvalidated: "01", pc3jtmcbie5daweluyih3njcmsgrwbej: "firefly-wedding" }) },
    { method: "POST", label: "POST /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/firefly-wedding", write: true, invoke: () => postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej({ ep: "1", audio: "sub", pc3jtmcbie5daweluyih3njcmsgrwbej: "firefly-wedding" }) },
    { method: "GET", label: "GET /watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/koroshi-ai/__data.json", write: false, invoke: () => getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9({ xSveltekitInvalidated: "01", dg0redbjypb10phj6h5Woldmkde98n9: "koroshi-ai" }) },
    { method: "GET", label: "GET /api/search/browse", write: false, invoke: () => getApiSearchBrowse({ q: "Juju", limit: "8", type: "ANIME" }) },
    { method: "GET", label: "GET /info/T2f27wb6qAFyN6dn3KhXPHs_DdmrJi9S/juju-sanpo-gekijouban/__data.json", write: false, invoke: () => getInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9({ xSveltekitInvalidated: "01", t2f27wb6qafyn6dn3khxphsDdmrji9: "juju-sanpo-gekijouban" }) },
    { method: "GET", label: "GET /info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json", write: false, invoke: () => getInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson({ xSveltekitInvalidated: "01" }) },
    { method: "GET", label: "GET /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json", write: false, invoke: () => getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson({ xSveltekitInvalidated: "01" }) },
    { method: "POST", label: "POST /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken", write: true, invoke: () => postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen({ ep: "1", audio: "sub" }) },
    { method: "GET", label: "GET /discover/__data.json", write: false, invoke: () => getDiscoverDataJson({ xSveltekitInvalidated: "01" }) },
    { method: "GET", label: "GET /info/HlTCKAe6gmiHtSB9UvSN5e_0pYv7t6iV/reincarnated-as-a-sword-season-2/__data.json", write: false, invoke: () => getInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6iv({ xSveltekitInvalidated: "01", hltckae6gmihtsb9uvsn5e0pyv7t6iv: "reincarnated-as-a-sword-season-2" }) },
    { method: "GET", label: "GET /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/brave-bang-bravern/__data.json", write: false, invoke: () => getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c({ xSveltekitInvalidated: "01", en23pihd3bnmuzgehfeCutuh7ohi2c: "brave-bang-bravern" }) },
    { method: "POST", label: "POST /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/brave-bang-bravern", write: true, invoke: () => postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c({ ep: "1", audio: "sub", en23pihd3bnmuzgehfeCutuh7ohi2c: "brave-bang-bravern" }) },
    { method: "GET", label: "GET /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire/__data.json", write: false, invoke: () => getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip({ xSveltekitInvalidated: "01", i1lam3s7kyhfobgjyywjDvyjwtcggip: "reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire" }) },
    { method: "POST", label: "POST /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire", write: true, invoke: () => postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip({ ep: "1", audio: "sub", i1lam3s7kyhfobgjyywjDvyjwtcggip: "reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire" }) },
    { method: "GET", label: "GET /trending/__data.json", write: false, invoke: () => getTrendingDataJson({ xSveltekitInvalidated: "01" }) },
    { method: "GET", label: "GET /info/LOLCpvljTD3i_0N7x0e9yrpR1H7IZuXK/jujutsu-kaisen-shimetsu-kaiyuu-zenpen/__data.json", write: false, invoke: () => getInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxk({ xSveltekitInvalidated: "01", lolcpvljtd3i0n7x0e9yrpr1h7izuxk: "jujutsu-kaisen-shimetsu-kaiyuu-zenpen" }) },
    { method: "GET", label: "GET /info/vkylSMxHvqL_BPtgrbNZbzKnTuLlCoHJ/yomi-no-tsugai/__data.json", write: false, invoke: () => getInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohj({ xSveltekitInvalidated: "01", vkylsmxhvqlBptgrbnzbzkntullcohj: "yomi-no-tsugai" }) },
    { method: "GET", label: "GET /info/HThDFCw9yEldIcaWtHvHsaqtiSXUSbry/the-exiled-heavy-knight-knows-how-to-game-the-system/__data.json", write: false, invoke: () => getInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbry({ xSveltekitInvalidated: "01", hthdfcw9yeldicawthvhsaqtisxusbry: "the-exiled-heavy-knight-knows-how-to-game-the-system" }) },
    { method: "GET", label: "GET /info/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json", write: false, invoke: () => getInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson({ xSveltekitInvalidated: "01" }) },
    { method: "GET", label: "GET /schedule/__data.json", write: false, invoke: () => getScheduleDataJson({ xSveltekitInvalidated: "01" }) },
    { method: "GET", label: "GET /watch/LQXJam5fP-DmSAypJsYCaAmLk222jZ5v/sirotan/__data.json", write: false, invoke: () => getWatchSirotanDataJsonByWatch({ ep: "10", audio: "sub", xSveltekitInvalidated: "01", watch: "LQXJam5fP-DmSAypJsYCaAmLk222jZ5v" }) },
    { method: "POST", label: "POST /watch/LQXJam5fP-DmSAypJsYCaAmLk222jZ5v/sirotan", write: true, invoke: () => postWatchSirotanByWatch({ ep: "10", audio: "sub", watch: "LQXJam5fP-DmSAypJsYCaAmLk222jZ5v" }) },
  ];
  const writes = endpoints.filter((e) => e.write);
  let plan = endpoints.filter((e) => !e.write);
  if (!WRITE && writes.length > 0) {
    console.log(`Modo solo-lectura: ${writes.length} operación(es) de escritura omitidas (usa --write para incluirlas)`);
  }
  if (WRITE && writes.length > 0) {
    // las escrituras se muestran ANTES de ejecutar: método, ruta y destino
    console.log("\n⚠  --write: estás a punto de ejecutar ESCRITURAS contra:");
    for (const w of writes) console.log(`   ${w.method} ${w.label}`);
    if (!YES) {
      if (!process.stdin.isTTY) {
        console.log("\nSin TTY interactiva: usa RAE_CONFIRM_WRITES=1 --yes para confirmar escrituras (solo staging/CI).");
        process.exit(1);
      }
      process.stdout.write("\n¿Continuar? Estas operaciones mutan datos reales [y/N] ");
      const answer = await new Promise<string>((resolve) => {
        process.stdin.setEncoding("utf8");
        process.stdin.once("data", (d) => resolve(String(d).trim().toLowerCase()));
      });
      if (answer !== "y" && answer !== "yes") {
        console.log("Cancelado: no se ejecutó ninguna escritura.");
        process.exit(1);
      }
    }
    // escrituras confirmadas: activar la guarda del cliente (las
    // funciones exportadas rechazan POST/PUT/PATCH/DELETE sin esto)
    setConfirmWrites(true);
    plan = [...plan, ...writes];
  }
  let ok = 0;
  let fail = 0;
  const latencias: number[] = [];
  for (const { label, write, invoke } of plan) {
    const t0 = Date.now();
    try {
      const data = await invoke();
      const ms = Date.now() - t0;
      latencias.push(ms);
      const resumen = data === null ? "sin cuerpo (204/304) → null" : JSON.stringify(data).slice(0, 100);
      console.log(`OK   ${label} (${ms} ms)${write ? " [write]" : ""} → ${resumen}`);
      ok++;
    } catch (e) {
      const ms = Date.now() - t0;
      if (e instanceof ApiError) {
        console.error(`FAIL ${label} (${ms} ms) → HTTP ${e.status}${e.requestId ? ` [${e.requestId}]` : ""}`);
      } else if (e instanceof ApiValidationError) {
        console.error(`FAIL ${label} (${ms} ms) → contrato: ${e.issues.slice(0, 2).join("; ")}`);
      } else if (e instanceof ApiParseError || e instanceof ApiTimeoutError) {
        console.error(`FAIL ${label} (${ms} ms) → ${e.message}`);
      } else {
        console.error(`FAIL ${label} (${ms} ms) → ${(e as Error).message}`);
      }
      fail++;
    }
    await new Promise((r) => setTimeout(r, 300)); // rate-limit amable
  }
  const p50 = latencias.length ? latencias.sort((a, b) => a - b)[Math.floor(latencias.length / 2)] : 0;
  const p95 = latencias.length ? latencias[Math.floor(latencias.length * 0.95)] : 0;
  console.log(`\n${ok} OK, ${fail} FAIL de ${plan.length} operaciones · latencia p50 ${p50} ms, p95 ${p95} ms`);
  if (fail > 0) throw new Error(`${fail} operación(es) fallaron`);
}

main().catch((e) => {
  console.error("Error fatal del demo:", e);
  process.exitCode = 1;
});
````

---

## 5. api_client.ts

````typescript
/**
 * Cliente API generado con rae-web (modo manual).
 * Proyecto: Sin nombre
 * Endpoints: 98 llamadas observadas → 38 operaciones
 *
 * UNA función por operación: las llamadas que comparten método y ruta
 * se consolidan con la unión de sus parámetros (los valores observados
 * van como defecto). Respuestas 204/205/304 → null. Errores tipados:
 * ApiError (HTTP), ApiTimeoutError, ApiParseError, ApiValidationError.
 * Cada respuesta JSON se valida en runtime contra la forma observada
 * (los campos que no estaban en todas las capturas son opcionales).
 *
 * Uso recomendado (una instancia por app/tenant):
 *   const api = createApiClient({ baseUrl: "https://…" });
 *   const list = await api.getApiMangas({ order: "new" });
 * Las funciones exportadas (getApiMangas…) usan el cliente global
 * configurable con setBaseUrl(), mantenido por compatibilidad.
 */

/** Configuración del cliente (una instancia por app/tenant). */
export interface ApiClientOptions {
  /** URL base absoluta (http/https). Se valida al crear la instancia. */
  baseUrl: string;
  /** Confirmar escrituras: sin true, todo POST/PUT/PATCH/DELETE lanza ApiWriteGuardError ANTES de tocar la red (def. false). */
  confirmWrites?: boolean;
  /** Timeout por petición en ms, incluida la LECTURA del cuerpo (def. 10000). 0 lo desactiva. */
  timeoutMs?: number;
  /** Reintentos máximos para GET/HEAD ante 429/502/503/504 (0–3, def. 1). */
  retries?: number;
  /** fetch inyectable (tests, proxies, undici). */
  fetchImpl?: typeof fetch;
  /** Si se define, solo se aceptan estos hosts en baseUrl (allowlist). */
  allowHosts?: string[];
}

/** Escritura bloqueada por la guarda: se lanza ANTES de tocar la red (no hubo fetch). */
export class ApiWriteGuardError extends Error {
  constructor(
    public readonly operation: string,
    hint: string,
  ) {
    super(`Escritura bloqueada: ${operation}. ${hint}`);
    this.name = "ApiWriteGuardError";
  }
}

/** Error HTTP: estado, ruta y cuerpo truncado (2 KB máx.). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly path: string,
    /** Cuerpo truncado a 2 KB. Redacta datos sensibles antes de registrar. */
    public readonly body: string,
    /** Id de correlación si el servidor envió x-request-id / request-id. */
    public readonly requestId: string | null = null,
  ) {
    super(`HTTP ${status} en ${path}${requestId ? ` [${requestId}]` : ""}`); // sin cuerpo: evita filtrar datos en logs
    this.name = "ApiError";
  }
}

/** La petición (o la lectura de su cuerpo) superó el timeout configurado. */
export class ApiTimeoutError extends Error {
  constructor(public readonly path: string, public readonly timeoutMs: number) {
    super(`Timeout de ${timeoutMs} ms en ${path}`);
    this.name = "ApiTimeoutError";
  }
}

/** La respuesta no es JSON válido cuando el contrato espera JSON. */
export class ApiParseError extends Error {
  constructor(public readonly path: string, public readonly causa: string) {
    super(`Respuesta no parseable como JSON en ${path}: ${causa}`);
    this.name = "ApiParseError";
  }
}

/** La respuesta no tiene la forma observada (contrato cambiado). */
export class ApiValidationError extends Error {
  constructor(
    public readonly path: string,
    public readonly issues: string[],
  ) {
    super(`Respuesta de ${path} no coincide con el contrato observado: ${issues.join("; ")}`);
    this.name = "ApiValidationError";
  }
}

/** Esquema de forma: {__array} = array, {__opt} = opcional, {__empty_object} = objeto sin claves observadas, {__either} = unión (basta que una alternativa valide). */
export type Shape = null | "string" | "number" | "boolean" | string[]
  | { __array: Shape } | { __opt: Shape; __nullable?: boolean }
  | { __empty_object: true } | { __either: Shape[] } | { [k: string]: Shape };

/**
 * Valida la respuesta contra la forma observada mergeada. Tolerante por
 * diseño: solo son error los campos REQUERIDOS ausentes o con tipo
 incompatible; los opcionales (? en el tipo) pueden faltar o ser null;
 * los campos extra del servidor se aceptan (evolución compatible).
 * Exportada para check_fixture.ts y la suite de comportamiento.
 */
export function validate(value: unknown, shape: Shape, path: string, issues: string[]): void {
  if (shape === null || shape === undefined) return;
  if (Array.isArray(shape)) {
    if (!shape.includes(typeof value as never)) issues.push(`${path}: esperaba ${shape.join("|")}, llegó ${value === null ? "null" : typeof value}`);
    return;
  }
  if (typeof shape === "string") {
    if (typeof value !== shape) issues.push(`${path}: esperaba ${shape}, llegó ${value === null ? "null" : typeof value}`);
    return;
  }
  if ("__either" in shape) {
    // unión: basta con que UNA alternativa valide sin errores
    const alts = (shape as { __either: Shape[] }).__either.map((alt: Shape) => { const i: string[] = []; validate(value, alt, path, i); return i; });
    if (!alts.some((i: string[]) => i.length === 0)) issues.push(`${path}: no coincide con ninguna forma observada (${alts.map((i: string[]) => i[0]).join(" | ")})`);
    return;
  }
  if ("__opt" in shape) {
    if (value === undefined || value === null) {
      if (value === null && !shape.__nullable) issues.push(`${path}: null no observado`);
      return;
    }
    validate(value, shape.__opt, path, issues);
    return;
  }
  if ("__array" in shape) {
    if (!Array.isArray(value)) {
      issues.push(`${path}: esperaba array, llegó ${value === null ? "null" : typeof value}`);
      return;
    }
    value.forEach((item, i) => validate(item, shape.__array, `${path}[${i}]`, issues));
    return;
  }
  if ("__empty_object" in shape) {
    // cuerpo observado sin claves usables: solo se exige objeto
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      issues.push(`${path}: esperaba objeto, llegó ${value === null ? "null" : typeof value}`);
    }
    return;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    issues.push(`${path}: esperaba objeto, llegó ${value === null ? "null" : typeof value}`);
    return;
  }
  const obj = value as Record<string, unknown>;
  for (const key of Object.keys(shape)) {
    const sub = (shape as Record<string, Shape>)[key];
    const optional = sub !== null && typeof sub === "object" && !Array.isArray(sub) && "__opt" in sub;
    if (!(key in obj) || obj[key] === undefined) {
      if (!optional) issues.push(`${path}.${key}: falta en la respuesta`); // opcional: puede faltar
    } else {
      validate(obj[key], sub, `${path}.${key}`, issues);
    }
  }
}

/**
 * Cliente configurado por instancia: transporte endurecido (timeout
 * que cubre también la lectura del cuerpo, reintentos idempotentes,
 * errores tipados) y TODAS las operaciones de la API como métodos.
 */
export class ApiClient {
  readonly baseUrl: string;
  /** Confirmación de escrituras: false por defecto; los POST/PUT/PATCH/DELETE lanzan antes de tocar la red. */
  confirmWrites: boolean;
  private readonly timeoutMs: number;
  private readonly retries: number;
  private readonly doFetch: typeof fetch;

  constructor(opts: ApiClientOptions) {
    const url = new URL(opts.baseUrl); // valida el formato
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(`Protocolo no permitido: ${url.protocol} (solo http/https)`);
    }
    if (opts.allowHosts && !opts.allowHosts.includes(url.hostname)) {
      throw new Error(`Host no autorizado: ${url.hostname} (allowHosts: ${opts.allowHosts.join(", ")})`);
    }
    this.baseUrl = url.origin + url.pathname.replace(/\/$/, "");
    this.timeoutMs = opts.timeoutMs ?? 10_000;
    this.confirmWrites = opts.confirmWrites === true;
    this.retries = Math.max(0, Math.min(3, opts.retries ?? 1));
    this.doFetch = opts.fetchImpl ?? fetch;
  }

  /** Transporte central: timeout (incluida la lectura del cuerpo), reintentos idempotentes, errores tipados. */
  async request<T>(
    method: string,
    path: string,
    shape: Shape,
    init: RequestInit & { query?: Record<string, string | null> } = {},
  ): Promise<T> {
    // guarda de escrituras: ANTES de construir la URL o tocar la red
    if (!this.confirmWrites && !["GET", "HEAD"].includes(method)) {
      throw new ApiWriteGuardError(`${method} ${path}`, "confirmWrites no está activado: usa createApiClient({ confirmWrites: true }) o setConfirmWrites(true), y asegúrate de apuntar a staging");
    }
    const url = new URL(path, this.baseUrl + "/");
    // L-6: null = "no enviar esta clave" (default de variante sin esa query)
    if (init.query) for (const [k, v] of Object.entries(init.query)) if (v !== null && v !== undefined) url.searchParams.set(k, v);
    const idempotent = method === "GET" || method === "HEAD";
    const maxAttempts = idempotent ? this.retries + 1 : 1;
    const RETRYABLE = new Set([429, 502, 503, 504]);
    const MAX_ERROR_BODY = 2048;
    let lastError: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const userSignal = init.signal as AbortSignal | undefined;
      const timeoutCtrl = this.timeoutMs > 0 ? new AbortController() : null;
      const timer = this.timeoutMs > 0
        ? setTimeout(() => timeoutCtrl!.abort(), this.timeoutMs)
        : null;
      const onUserAbort = () => timeoutCtrl?.abort();
      userSignal?.addEventListener("abort", onUserAbort, { once: true });
      // NOTA: el temporizador NO se limpia al llegar las cabeceras:
      // cubre también resp.text()/JSON.parse para que un cuerpo que se
      // atasca a mitad de envío caiga en ApiTimeoutError igualmente.
      // OJO: abort() no interrumpe por sí solo un resp.text() ya en curso
      // cuando el cuerpo es un stream local (fetch real sí corta el socket,
      // pero un Response construido/fixture no está conectado al signal),
      // así que se compite la lectura contra el aborto con Promise.race.
      const guard = async <R>(run: () => Promise<R>): Promise<R> => {
        const read = run();
        const failFast = (timeoutCtrl?.signal ?? userSignal)
          ? new Promise<never>((_, rej) => {
              const onAbort = () => rej(userSignal?.aborted && !timeoutCtrl?.signal.aborted
                ? new DOMException("aborted", "AbortError")
                : new ApiTimeoutError(path, this.timeoutMs));
              const sig = timeoutCtrl?.signal ?? userSignal!;
              if (sig.aborted) onAbort();
              else sig.addEventListener("abort", onAbort, { once: true });
              read.catch(() => {}); // evita unhandled rejection en la carrera
            })
          : null;
        try {
          return await (failFast ? Promise.race([read, failFast]) : read);
        } catch (err) {
          if (userSignal?.aborted) throw err; // cancelación del usuario: no reinterpretar
          if (timeoutCtrl?.signal.aborted) throw new ApiTimeoutError(path, this.timeoutMs);
          throw err;
        }
      };
      let resp: Response;
      try {
        resp = await this.doFetch(url, {
          ...init,
          method,
          signal: timeoutCtrl ? timeoutCtrl.signal : userSignal,
          headers: {
            ...(init.headers as Record<string, string> | undefined),
          },
        });
      } catch (err) {
        if (timer) clearTimeout(timer);
        userSignal?.removeEventListener("abort", onUserAbort);
        if (userSignal?.aborted) throw err;
        if (timeoutCtrl?.signal.aborted) {
          if (idempotent && attempt < maxAttempts) { lastError = new ApiTimeoutError(path, this.timeoutMs); continue; }
          throw new ApiTimeoutError(path, this.timeoutMs);
        }
        if (idempotent && attempt < maxAttempts) { lastError = err; continue; }
        throw err;
      }
      try {
        // 304 no es "ok" para fetch pero SÍ es respuesta válida sin cuerpo
        if (resp.status === 304 || resp.status === 204 || resp.status === 205) return null as T;
        if (!resp.ok) {
          const requestId = resp.headers.get("x-request-id") ?? resp.headers.get("request-id");
          let detail = "";
          try { detail = (await guard(() => resp.text())).slice(0, MAX_ERROR_BODY); } catch { /* ilegible */ }
          const err = new ApiError(resp.status, url.pathname + url.search, detail, requestId);
          if (idempotent && RETRYABLE.has(resp.status) && attempt < maxAttempts) {
            // Retry-After: segundos ("120") o fecha HTTP (RFC 9110 §10.7.3)
            const raRaw = resp.headers.get("retry-after");
            let raMs = Number(raRaw) * 1000;
            if (!Number.isFinite(raMs) && raRaw) {
              const at = Date.parse(raRaw); // fecha HTTP: "Wed, 21 Oct 2015 07:28:00 GMT"
              if (Number.isFinite(at)) raMs = Math.max(0, at - Date.now());
            }
            const backoff = Math.min(8000, 400 * 2 ** (attempt - 1)) + Math.random() * 250;
            await new Promise((r) => setTimeout(r, Number.isFinite(raMs) && raMs > 0 ? raMs : backoff));
            lastError = err;
            continue;
          }
          throw err;
        }
        // cuerpo vacío: texto primero, sin fiarse de content-length
        const text = await guard(() => resp.text());
        if (!text) return null as T;
        const ct = (resp.headers.get("content-type") ?? "").toLowerCase();
        const isJson = ct.includes("json") || ct.includes("+json");
        if (isJson || shape !== null) {
          let data: unknown;
          try {
            data = JSON.parse(text);
          } catch (err) {
            throw new ApiParseError(path, (err as Error).message);
          }
          const issues: string[] = [];
          validate(data, shape, "$", issues);
          if (issues.length) throw new ApiValidationError(path, issues.slice(0, 5));
          return data as T; // forma validada contra el esquema mergeado
        }
        return text as unknown as T;
      } finally {
        if (timer) clearTimeout(timer); // tras leer y procesar el cuerpo
        userSignal?.removeEventListener("abort", onUserAbort);
      }
    }
    throw lastError;
  }

  /** GET /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json — estado observado 200. */
  getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson({ ep = "10", audio = "sub", xSveltekitInvalidated = "01", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse> {
  return this.request<GetWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse>("GET", "/watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json", null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /api/v1/comments/count, consolidando 12 llamadas observadas — estado observado 200. */
  getApiV1CommentsCount({ aniListID = "195604", episodeChapterNumber = "10", mediaType = "anime", signal }: { aniListID?: string; episodeChapterNumber?: string; mediaType?: string; signal?: AbortSignal } = {}): Promise<GetApiV1CommentsCountResponse> {
  return this.request<GetApiV1CommentsCountResponse>("GET", "/api/v1/comments/count", SHAPE_GetApiV1CommentsCountResponse, {
    query: { "aniListID": aniListID == null ? null : String(aniListID), "episodeChapterNumber": episodeChapterNumber == null ? null : String(episodeChapterNumber), "mediaType": mediaType == null ? null : String(mediaType) },
    signal,
  });
  }

  /** POST /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2 — estado observado 405. */
  postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({ ep = "10", audio = "sub", signal }: { ep?: string; audio?: string; signal?: AbortSignal } = {}): Promise<PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response> {
  return this.request<PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response>("POST", "/watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2", SHAPE_PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** GET /__data.json, consolidando 6 llamadas observadas — estado observado 200. */
  getDataJson({ xSveltekitTrailingSlash = "1", xSveltekitInvalidated = "01", signal }: { xSveltekitTrailingSlash?: string; xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetDataJsonResponse> {
  return this.request<GetDataJsonResponse>("GET", "/__data.json", null, {
    query: { "x-sveltekit-trailing-slash": xSveltekitTrailingSlash == null ? null : String(xSveltekitTrailingSlash), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n}/__data.json — estado observado 200. */
  getWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89n({ ep = "1", audio = "sub", xSveltekitInvalidated = "01", injhqwyvjt72f8qoweu8yboqsnl0h89n = "made-in-abyss-mezameru-shinpi", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; injhqwyvjt72f8qoweu8yboqsnl0h89n?: string; signal?: AbortSignal } = {}): Promise<GetWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse> {
  return this.request<GetWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse>("GET", `/watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/${encodeURIComponent(String(injhqwyvjt72f8qoweu8yboqsnl0h89n))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /api/source-status, consolidando 3 llamadas observadas — estado observado 200. */
  getApiSourceStatus({ id = "InJHQWYvjt72f8qOwEu8YbOQSnl0h89N", n = "1", track = "sub", signal }: { id?: string; n?: string; track?: string; signal?: AbortSignal } = {}): Promise<GetApiSourceStatusResponse> {
  return this.request<GetApiSourceStatusResponse>("GET", "/api/source-status", SHAPE_GetApiSourceStatusResponse, {
    query: { "id": id == null ? null : String(id), "n": n == null ? null : String(n), "track": track == null ? null : String(track) },
    signal,
  });
  }

  /** POST /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n} — estado observado 405. */
  postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n({ ep = "1", audio = "sub", injhqwyvjt72f8qoweu8yboqsnl0h89n = "made-in-abyss-mezameru-shinpi", signal }: { ep?: string; audio?: string; injhqwyvjt72f8qoweu8yboqsnl0h89n?: string; signal?: AbortSignal } = {}): Promise<PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse> {
  return this.request<PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse>("POST", `/watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/${encodeURIComponent(String(injhqwyvjt72f8qoweu8yboqsnl0h89n))}`, SHAPE_PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** GET /watch/P6joTcOcZ5MAg745EfyST5b3IZR8Vs9w/{p6jotcocz5mag745efyst5b3izr8vs9w}/__data.json — estado observado 200. */
  getWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9w({ ep = "9", audio = "sub", xSveltekitInvalidated = "01", p6jotcocz5mag745efyst5b3izr8vs9w = "seitokai-ni-mo-ana-wa-aru", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; p6jotcocz5mag745efyst5b3izr8vs9w?: string; signal?: AbortSignal } = {}): Promise<GetWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9wResponse> {
  return this.request<GetWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9wResponse>("GET", `/watch/P6joTcOcZ5MAg745EfyST5b3IZR8Vs9w/${encodeURIComponent(String(p6jotcocz5mag745efyst5b3izr8vs9w))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /api/messages, consolidando 3 llamadas observadas — estado observado 200. */
  getApiMessages({ signal }: { signal?: AbortSignal } = {}): Promise<GetApiMessagesResponse> {
  return this.request<GetApiMessagesResponse>("GET", "/api/messages", SHAPE_GetApiMessagesResponse, {
    signal,
  });
  }

  /** POST /api/v1/identities, consolidando 4 llamadas observadas — estado observado 200. */
  postApiV1Identities({ payload = {"ids":["h1_R0BZCw0a-ZaopRH_4H_aHTII6RW05dO6","h1_h_pg3RXWEhHuEcjoi_fx71dzO5uN3oYl","h1_mSN79vuPhYummrk6E88s27k0ii0Jcd3K"]}, signal }: { payload?: Record<string, unknown>; signal?: AbortSignal } = {}): Promise<PostApiV1IdentitiesResponse> {
  return this.request<PostApiV1IdentitiesResponse>("POST", "/api/v1/identities", SHAPE_PostApiV1IdentitiesResponse, {
    headers: {
      "Content-Type": "application/json",
    } satisfies Record<string, string>,
    body: JSON.stringify(payload),
    signal,
  });
  }

  /** GET /api/account/session, consolidando 3 llamadas observadas — estado observado 200. */
  getApiAccountSession({ signal }: { signal?: AbortSignal } = {}): Promise<GetApiAccountSessionResponse> {
  return this.request<GetApiAccountSessionResponse>("GET", "/api/account/session", SHAPE_GetApiAccountSessionResponse, {
    signal,
  });
  }

  /** GET /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5}/__data.json — estado observado 200. */
  getWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5({ ep = "87", audio = "sub", xSveltekitInvalidated = "01", dmdv3zqcpnlt88skiuqjphjjphx6hnc5 = "koupen-chan", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; dmdv3zqcpnlt88skiuqjphjjphx6hnc5?: string; signal?: AbortSignal } = {}): Promise<GetWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response> {
  return this.request<GetWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response>("GET", `/watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/${encodeURIComponent(String(dmdv3zqcpnlt88skiuqjphjjphx6hnc5))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** POST /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5} — estado observado 405. */
  postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5({ ep = "87", audio = "sub", dmdv3zqcpnlt88skiuqjphjjphx6hnc5 = "koupen-chan", signal }: { ep?: string; audio?: string; dmdv3zqcpnlt88skiuqjphjjphx6hnc5?: string; signal?: AbortSignal } = {}): Promise<PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response> {
  return this.request<PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response>("POST", `/watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/${encodeURIComponent(String(dmdv3zqcpnlt88skiuqjphjjphx6hnc5))}`, SHAPE_PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** GET /watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}/__data.json — estado observado 200. */
  getWatchDataJsonByWatch({ ep = "10", audio = "sub", xSveltekitInvalidated = "01", watch = "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", bgytwb7hkjbntoPc1dkguwp1zq5povn = "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; watch?: string; bgytwb7hkjbntoPc1dkguwp1zq5povn?: string; signal?: AbortSignal } = {}): Promise<GetWatchDataJsonByWatchResponse> {
  return this.request<GetWatchDataJsonByWatchResponse>("GET", `/watch/${encodeURIComponent(String(watch))}/${encodeURIComponent(String(bgytwb7hkjbntoPc1dkguwp1zq5povn))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** POST /watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn} — estado observado 405. */
  postWatchByWatch({ ep = "10", audio = "sub", watch = "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", bgytwb7hkjbntoPc1dkguwp1zq5povn = "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu", signal }: { ep?: string; audio?: string; watch?: string; bgytwb7hkjbntoPc1dkguwp1zq5povn?: string; signal?: AbortSignal } = {}): Promise<PostWatchByWatchResponse> {
  return this.request<PostWatchByWatchResponse>("POST", `/watch/${encodeURIComponent(String(watch))}/${encodeURIComponent(String(bgytwb7hkjbntoPc1dkguwp1zq5povn))}`, SHAPE_PostWatchByWatchResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** POST /api/episode-views, consolidando 2 llamadas observadas — estado observado 204. */
  postApiEpisodeViews({ animeId = "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", episodeNumber = 10, viewerId = "8e11911f0831475ea32d20fd3433d1fc", signal }: { animeId?: string; episodeNumber?: number; viewerId?: string; signal?: AbortSignal } = {}): Promise<null> {
  return this.request<null>("POST", "/api/episode-views", null, {
    headers: {
      "Content-Type": "application/json",
    } satisfies Record<string, string>,
    body: JSON.stringify({ "anime_id": animeId, "episode_number": episodeNumber, "viewer_id": viewerId }),
    signal,
  });
  }

  /** GET /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}/__data.json, consolidando 3 llamadas observadas — estado observado 200. */
  getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej({ xSveltekitInvalidated = "01", ep = null, pc3jtmcbie5daweluyih3njcmsgrwbej = "firefly-wedding", signal }: { xSveltekitInvalidated?: string; ep?: string | null; pc3jtmcbie5daweluyih3njcmsgrwbej?: string; signal?: AbortSignal } = {}): Promise<GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse> {
  return this.request<GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse>("GET", `/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/${encodeURIComponent(String(pc3jtmcbie5daweluyih3njcmsgrwbej))}/__data.json`, SHAPE_GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
  }

  /** POST /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej} — estado observado 405. */
  postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej({ ep = "1", audio = "sub", pc3jtmcbie5daweluyih3njcmsgrwbej = "firefly-wedding", signal }: { ep?: string; audio?: string; pc3jtmcbie5daweluyih3njcmsgrwbej?: string; signal?: AbortSignal } = {}): Promise<PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse> {
  return this.request<PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse>("POST", `/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/${encodeURIComponent(String(pc3jtmcbie5daweluyih3njcmsgrwbej))}`, SHAPE_PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** GET /watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/{dg0redbjypb10phj6h5_woldmkde98n9}/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
  getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9({ xSveltekitInvalidated = "01", ep = null, dg0redbjypb10phj6h5Woldmkde98n9 = "koroshi-ai", signal }: { xSveltekitInvalidated?: string; ep?: string | null; dg0redbjypb10phj6h5Woldmkde98n9?: string; signal?: AbortSignal } = {}): Promise<GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response> {
  return this.request<GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response>("GET", `/watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/${encodeURIComponent(String(dg0redbjypb10phj6h5Woldmkde98n9))}/__data.json`, SHAPE_GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
  }

  /** GET /api/search/browse, consolidando 3 llamadas observadas — estado observado 200. */
  getApiSearchBrowse({ q = "Juju", limit = "8", type = "ANIME", signal }: { q?: string; limit?: string; type?: string; signal?: AbortSignal } = {}): Promise<GetApiSearchBrowseResponse> {
  return this.request<GetApiSearchBrowseResponse>("GET", "/api/search/browse", SHAPE_GetApiSearchBrowseResponse, {
    query: { "q": q == null ? null : String(q), "limit": limit == null ? null : String(limit), "type": type == null ? null : String(type) },
    signal,
  });
  }

  /** GET /info/T2f27wb6qAFyN6dn3KhXPHs_DdmrJi9S/{t2f27wb6qafyn6dn3khxphs_ddmrji9}/__data.json — estado observado 200. */
  getInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9({ xSveltekitInvalidated = "01", t2f27wb6qafyn6dn3khxphsDdmrji9 = "juju-sanpo-gekijouban", signal }: { xSveltekitInvalidated?: string; t2f27wb6qafyn6dn3khxphsDdmrji9?: string; signal?: AbortSignal } = {}): Promise<GetInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9Response> {
  return this.request<GetInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9Response>("GET", `/info/T2f27wb6qAFyN6dn3KhXPHs_DdmrJi9S/${encodeURIComponent(String(t2f27wb6qafyn6dn3khxphsDdmrji9))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
  getInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse> {
  return this.request<GetInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse>("GET", "/info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json", null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
  getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson({ xSveltekitInvalidated = "01", ep = null, signal }: { xSveltekitInvalidated?: string; ep?: string | null; signal?: AbortSignal } = {}): Promise<GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse> {
  return this.request<GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse>("GET", "/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json", SHAPE_GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
  }

  /** POST /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken — estado observado 405. */
  postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen({ ep = "1", audio = "sub", signal }: { ep?: string; audio?: string; signal?: AbortSignal } = {}): Promise<PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse> {
  return this.request<PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse>("POST", "/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken", SHAPE_PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** GET /discover/__data.json, consolidando 4 llamadas observadas — estado observado 200. */
  getDiscoverDataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetDiscoverDataJsonResponse> {
  return this.request<GetDiscoverDataJsonResponse>("GET", "/discover/__data.json", SHAPE_GetDiscoverDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /info/HlTCKAe6gmiHtSB9UvSN5e_0pYv7t6iV/{hltckae6gmihtsb9uvsn5e_0pyv7t6iv}/__data.json — estado observado 200. */
  getInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6iv({ xSveltekitInvalidated = "01", hltckae6gmihtsb9uvsn5e0pyv7t6iv = "reincarnated-as-a-sword-season-2", signal }: { xSveltekitInvalidated?: string; hltckae6gmihtsb9uvsn5e0pyv7t6iv?: string; signal?: AbortSignal } = {}): Promise<GetInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6ivResponse> {
  return this.request<GetInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6ivResponse>("GET", `/info/HlTCKAe6gmiHtSB9UvSN5e_0pYv7t6iV/${encodeURIComponent(String(hltckae6gmihtsb9uvsn5e0pyv7t6iv))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
  getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c({ xSveltekitInvalidated = "01", ep = null, en23pihd3bnmuzgehfeCutuh7ohi2c = "brave-bang-bravern", signal }: { xSveltekitInvalidated?: string; ep?: string | null; en23pihd3bnmuzgehfeCutuh7ohi2c?: string; signal?: AbortSignal } = {}): Promise<GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse> {
  return this.request<GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse>("GET", `/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/${encodeURIComponent(String(en23pihd3bnmuzgehfeCutuh7ohi2c))}/__data.json`, SHAPE_GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
  }

  /** POST /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c} — estado observado 405. */
  postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c({ ep = "1", audio = "sub", en23pihd3bnmuzgehfeCutuh7ohi2c = "brave-bang-bravern", signal }: { ep?: string; audio?: string; en23pihd3bnmuzgehfeCutuh7ohi2c?: string; signal?: AbortSignal } = {}): Promise<PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse> {
  return this.request<PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse>("POST", `/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/${encodeURIComponent(String(en23pihd3bnmuzgehfeCutuh7ohi2c))}`, SHAPE_PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** GET /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
  getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip({ xSveltekitInvalidated = "01", ep = null, i1lam3s7kyhfobgjyywjDvyjwtcggip = "reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire", signal }: { xSveltekitInvalidated?: string; ep?: string | null; i1lam3s7kyhfobgjyywjDvyjwtcggip?: string; signal?: AbortSignal } = {}): Promise<GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse> {
  return this.request<GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse>("GET", `/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/${encodeURIComponent(String(i1lam3s7kyhfobgjyywjDvyjwtcggip))}/__data.json`, SHAPE_GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
  }

  /** POST /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip} — estado observado 405. */
  postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip({ ep = "1", audio = "sub", i1lam3s7kyhfobgjyywjDvyjwtcggip = "reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire", signal }: { ep?: string; audio?: string; i1lam3s7kyhfobgjyywjDvyjwtcggip?: string; signal?: AbortSignal } = {}): Promise<PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse> {
  return this.request<PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse>("POST", `/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/${encodeURIComponent(String(i1lam3s7kyhfobgjyywjDvyjwtcggip))}`, SHAPE_PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

  /** GET /trending/__data.json, consolidando 22 llamadas observadas — estado observado 200. */
  getTrendingDataJson({ xSveltekitInvalidated = "01", season = null, year = null, signal }: { xSveltekitInvalidated?: string; season?: string | null; year?: string | null; signal?: AbortSignal } = {}): Promise<GetTrendingDataJsonResponse> {
  return this.request<GetTrendingDataJsonResponse>("GET", "/trending/__data.json", SHAPE_GetTrendingDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "season": season == null ? null : String(season), "year": year == null ? null : String(year) },
    signal,
  });
  }

  /** GET /info/LOLCpvljTD3i_0N7x0e9yrpR1H7IZuXK/{lolcpvljtd3i_0n7x0e9yrpr1h7izuxk}/__data.json — estado observado 200. */
  getInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxk({ xSveltekitInvalidated = "01", lolcpvljtd3i0n7x0e9yrpr1h7izuxk = "jujutsu-kaisen-shimetsu-kaiyuu-zenpen", signal }: { xSveltekitInvalidated?: string; lolcpvljtd3i0n7x0e9yrpr1h7izuxk?: string; signal?: AbortSignal } = {}): Promise<GetInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxkResponse> {
  return this.request<GetInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxkResponse>("GET", `/info/LOLCpvljTD3i_0N7x0e9yrpR1H7IZuXK/${encodeURIComponent(String(lolcpvljtd3i0n7x0e9yrpr1h7izuxk))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /info/vkylSMxHvqL_BPtgrbNZbzKnTuLlCoHJ/{vkylsmxhvql_bptgrbnzbzkntullcohj}/__data.json — estado observado 200. */
  getInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohj({ xSveltekitInvalidated = "01", vkylsmxhvqlBptgrbnzbzkntullcohj = "yomi-no-tsugai", signal }: { xSveltekitInvalidated?: string; vkylsmxhvqlBptgrbnzbzkntullcohj?: string; signal?: AbortSignal } = {}): Promise<GetInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohjResponse> {
  return this.request<GetInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohjResponse>("GET", `/info/vkylSMxHvqL_BPtgrbNZbzKnTuLlCoHJ/${encodeURIComponent(String(vkylsmxhvqlBptgrbnzbzkntullcohj))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /info/HThDFCw9yEldIcaWtHvHsaqtiSXUSbry/{hthdfcw9yeldicawthvhsaqtisxusbry}/__data.json — estado observado 200. */
  getInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbry({ xSveltekitInvalidated = "01", hthdfcw9yeldicawthvhsaqtisxusbry = "the-exiled-heavy-knight-knows-how-to-game-the-system", signal }: { xSveltekitInvalidated?: string; hthdfcw9yeldicawthvhsaqtisxusbry?: string; signal?: AbortSignal } = {}): Promise<GetInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbryResponse> {
  return this.request<GetInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbryResponse>("GET", `/info/HThDFCw9yEldIcaWtHvHsaqtiSXUSbry/${encodeURIComponent(String(hthdfcw9yeldicawthvhsaqtisxusbry))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /info/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json — estado observado 200. */
  getInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse> {
  return this.request<GetInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse>("GET", "/info/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json", null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /schedule/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
  getScheduleDataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetScheduleDataJsonResponse> {
  return this.request<GetScheduleDataJsonResponse>("GET", "/schedule/__data.json", SHAPE_GetScheduleDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** GET /watch/{watch}/sirotan/__data.json — estado observado 200. */
  getWatchSirotanDataJsonByWatch({ ep = "10", audio = "sub", xSveltekitInvalidated = "01", watch = "LQXJam5fP-DmSAypJsYCaAmLk222jZ5v", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; watch?: string; signal?: AbortSignal } = {}): Promise<GetWatchSirotanDataJsonByWatchResponse> {
  return this.request<GetWatchSirotanDataJsonByWatchResponse>("GET", `/watch/${encodeURIComponent(String(watch))}/sirotan/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
  }

  /** POST /watch/{watch}/sirotan — estado observado 405. */
  postWatchSirotanByWatch({ ep = "10", audio = "sub", watch = "LQXJam5fP-DmSAypJsYCaAmLk222jZ5v", signal }: { ep?: string; audio?: string; watch?: string; signal?: AbortSignal } = {}): Promise<PostWatchSirotanByWatchResponse> {
  return this.request<PostWatchSirotanByWatchResponse>("POST", `/watch/${encodeURIComponent(String(watch))}/sirotan`, SHAPE_PostWatchSirotanByWatchResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
  }

}

/** Crea un cliente con configuración propia y TODAS las operaciones como métodos. */
export function createApiClient(opts: ApiClientOptions): ApiClient {
  return new ApiClient(opts);
}

export let BASE_URL: string = "https://miruro.cx";

/**
 * @deprecated Configuración global mantenida por compatibilidad: las
 * funciones exportadas usan un cliente que relee BASE_URL en cada
 * llamada (setBaseUrl surte efecto inmediato). Para varios clientes,
 * tests en paralelo o configuración inmutable usa createApiClient().
 */
export function setBaseUrl(url: string): void {
  const u = new URL(url);
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error(`Protocolo no permitido: ${u.protocol}`);
  BASE_URL = u.toString().replace(/\/$/, "");
}

// El cliente por defecto se resuelve EN CADA LLAMADA: setBaseUrl() y
// setConfirmWrites() siguen funcionando para las funciones exportadas
// (no se congelan al importar).
let cachedDefault: ApiClient | null = null;
let cachedDefaultUrl: string | null = null;
export let CONFIRM_WRITES = false;

/** Activa/desactiva las escrituras para las funciones exportadas (mismo mecanismo que setBaseUrl). */
export function setConfirmWrites(on: boolean): void {
  CONFIRM_WRITES = on === true;
}

function defaultClient(): ApiClient {
  if (!cachedDefault || cachedDefaultUrl !== BASE_URL || cachedDefault.confirmWrites !== CONFIRM_WRITES) {
    cachedDefault = createApiClient({ baseUrl: BASE_URL, confirmWrites: CONFIRM_WRITES });
    cachedDefaultUrl = BASE_URL;
  }
  return cachedDefault;
}

/* Esquemas runtime (validación) y tipos derivados de ellos. */
/** Esquema mergeado de GET /api/v1/comments/count (todas las variantes capturadas). */
export const SHAPE_GetApiV1CommentsCountResponse: Shape = {"count":"number"};

/** Respuesta de GET /api/v1/comments/count. Campos opcionales: no aparecían en todas las capturas. */
export interface GetApiV1CommentsCountResponse {
    "count": number;
  };

/** Esquema mergeado de POST /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2 (todas las variantes capturadas). */
export const SHAPE_PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de GET /api/source-status (todas las variantes capturadas). */
export const SHAPE_GetApiSourceStatusResponse: Shape = {"status":"string","progress_percent":{"__opt":null,"__nullable":true},"available":"boolean"};

/** Respuesta de GET /api/source-status. Campos opcionales: no aparecían en todas las capturas. */
export interface GetApiSourceStatusResponse {
    "status": string;
    "progress_percent"?: unknown;
    "available": boolean;
  };

/** Esquema mergeado de POST /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n} (todas las variantes capturadas). */
export const SHAPE_PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n}. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de GET /api/messages (todas las variantes capturadas). */
export const SHAPE_GetApiMessagesResponse: Shape = {"__array":{"id":"string","type":"string","appearance":"string","audience":"string","enabled":"boolean","text":"string","color":"string","icon":"string","href":"string","cta":"string","dismissible":"boolean","dismissDays":"number"}};

/** Respuesta de GET /api/messages. Campos opcionales: no aparecían en todas las capturas. */
export interface GetApiMessagesResponse {
    "id": string;
    "type": string;
    "appearance": string;
    "audience": string;
    "enabled": boolean;
    "text": string;
    "color": string;
    "icon": string;
    "href": string;
    "cta": string;
    "dismissible": boolean;
    "dismissDays": number;
  }[];

/** Esquema mergeado de POST /api/v1/identities (todas las variantes capturadas). */
export const SHAPE_PostApiV1IdentitiesResponse: Shape = {"data":{"h1_R0BZCw0a-ZaopRH_4H_aHTII6RW05dO6":{"history_id":"string","anime_id":"string"},"h1_h_pg3RXWEhHuEcjoi_fx71dzO5uN3oYl":{"history_id":"string","anime_id":"string"},"h1_mSN79vuPhYummrk6E88s27k0ii0Jcd3K":{"history_id":"string","anime_id":"string"},"h1_Kd1fj-rAfIRCr2gB5qvT6QasfA-z1QFc":{"__opt":{"history_id":"string","anime_id":"string"},"__nullable":false},"h1_begu0yy-S4GVtMN3WfOBuci1fcPoyXpv":{"__opt":{"history_id":"string","anime_id":"string"},"__nullable":false},"h1_NHmUaub0YuxpIpWPzmL9oRUM3Cd7WYv3":{"__opt":{"history_id":"string","anime_id":"string"},"__nullable":false},"h1_KSdoYFuMo1enKeUwURJ5tHm72KX4Ao02":{"__opt":{"history_id":"string","anime_id":"string"},"__nullable":false}},"identity_version":"string"};

/** Respuesta de POST /api/v1/identities. Campos opcionales: no aparecían en todas las capturas. */
export interface PostApiV1IdentitiesResponse {
    "data": {
    "h1_R0BZCw0a-ZaopRH_4H_aHTII6RW05dO6": {
    "history_id": string;
    "anime_id": string;
  };
    "h1_h_pg3RXWEhHuEcjoi_fx71dzO5uN3oYl": {
    "history_id": string;
    "anime_id": string;
  };
    "h1_mSN79vuPhYummrk6E88s27k0ii0Jcd3K": {
    "history_id": string;
    "anime_id": string;
  };
    "h1_Kd1fj-rAfIRCr2gB5qvT6QasfA-z1QFc"?: {
    "history_id": string;
    "anime_id": string;
  };
    "h1_begu0yy-S4GVtMN3WfOBuci1fcPoyXpv"?: {
    "history_id": string;
    "anime_id": string;
  };
    "h1_NHmUaub0YuxpIpWPzmL9oRUM3Cd7WYv3"?: {
    "history_id": string;
    "anime_id": string;
  };
    "h1_KSdoYFuMo1enKeUwURJ5tHm72KX4Ao02"?: {
    "history_id": string;
    "anime_id": string;
  };
  };
    "identity_version": string;
  };

/** Esquema mergeado de GET /api/account/session (todas las variantes capturadas). */
export const SHAPE_GetApiAccountSessionResponse: Shape = {"user":{"__opt":null,"__nullable":true}};

/** Respuesta de GET /api/account/session. Campos opcionales: no aparecían en todas las capturas. */
export interface GetApiAccountSessionResponse {
    "user"?: unknown;
  };

/** Esquema mergeado de POST /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5} (todas las variantes capturadas). */
export const SHAPE_PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5}. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de POST /watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn} (todas las variantes capturadas). */
export const SHAPE_PostWatchByWatchResponse: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchByWatchResponse {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de GET /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}/__data.json (todas las variantes capturadas). */
export const SHAPE_GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse: Shape = {"type":"string","location":"string"};

/** Respuesta de GET /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse {
    "type": string;
    "location": string;
  };

/** Esquema mergeado de POST /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej} (todas las variantes capturadas). */
export const SHAPE_PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de GET /watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/{dg0redbjypb10phj6h5_woldmkde98n9}/__data.json (todas las variantes capturadas). */
export const SHAPE_GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response: Shape = {"type":"string","location":"string"};

/** Respuesta de GET /watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/{dg0redbjypb10phj6h5_woldmkde98n9}/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response {
    "type": string;
    "location": string;
  };

/** Esquema mergeado de GET /api/search/browse (todas las variantes capturadas). */
export const SHAPE_GetApiSearchBrowseResponse: Shape = {"data":{"__array":{"id":"string","external_ids":{"mal":{"__array":null},"imdb":{"__array":null},"tvdb":{"__array":null},"anidb":{"__array":null},"kitsu":{"__array":null},"simkl":{"__array":null},"anilist":{"__array":null},"tmdb_tv":{"__array":null},"anisearch":{"__array":null},"livechart":{"__array":null},"anime_planet":{"__array":null},"animeschedule":{"__array":null},"animecountdown":{"__array":null},"animenewsnetwork":{"__array":null},"wikidata":{"__opt":null,"__nullable":false},"animethemes":{"__opt":null,"__nullable":false},"animefillerlist":{"__opt":null,"__nullable":false}},"title":{"romaji":"string","english":{"__opt":"string","__nullable":true},"native":"string"},"format":"string","status":"string","source":"string","country_of_origin":"string","episode_count":"number","episode_counts":{"raw":"number","sub":{"__opt":"number","__nullable":true},"dub":{"__opt":"number","__nullable":true}},"episode_duration_minutes":"number","season":"string","season_year":"number","average_score":"number","popularity":"number","is_adult":"boolean","description":"string","cover_url":"string","cover_color":"string","banner_url":{"__opt":"string","__nullable":true},"background_url":{"__opt":"string","__nullable":true},"logo_url":{"__opt":"string","__nullable":true},"next_airing":{"__opt":null,"__nullable":true},"show_cluster_id":{"__opt":null,"__nullable":true},"show_cluster_position":{"__opt":"number","__nullable":true}}},"next_cursor":"string","has_more":"boolean"};

/** Respuesta de GET /api/search/browse. Campos opcionales: no aparecían en todas las capturas. */
export interface GetApiSearchBrowseResponse {
    "data": {
    "id": string;
    "external_ids": {
    "mal": unknown[];
    "imdb": unknown[];
    "tvdb": unknown[];
    "anidb": unknown[];
    "kitsu": unknown[];
    "simkl": unknown[];
    "anilist": unknown[];
    "tmdb_tv": unknown[];
    "anisearch": unknown[];
    "livechart": unknown[];
    "anime_planet": unknown[];
    "animeschedule": unknown[];
    "animecountdown": unknown[];
    "animenewsnetwork": unknown[];
    "wikidata"?: unknown;
    "animethemes"?: unknown;
    "animefillerlist"?: unknown;
  };
    "title": {
    "romaji": string;
    "english"?: string | null;
    "native": string;
  };
    "format": string;
    "status": string;
    "source": string;
    "country_of_origin": string;
    "episode_count": number;
    "episode_counts": {
    "raw": number;
    "sub"?: number | null;
    "dub"?: number | null;
  };
    "episode_duration_minutes": number;
    "season": string;
    "season_year": number;
    "average_score": number;
    "popularity": number;
    "is_adult": boolean;
    "description": string;
    "cover_url": string;
    "cover_color": string;
    "banner_url"?: string | null;
    "background_url"?: string | null;
    "logo_url"?: string | null;
    "next_airing"?: unknown;
    "show_cluster_id"?: unknown;
    "show_cluster_position"?: number | null;
  }[];
    "next_cursor": string;
    "has_more": boolean;
  };

/** Esquema mergeado de GET /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json (todas las variantes capturadas). */
export const SHAPE_GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse: Shape = {"type":"string","location":"string"};

/** Respuesta de GET /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse {
    "type": string;
    "location": string;
  };

/** Esquema mergeado de POST /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken (todas las variantes capturadas). */
export const SHAPE_PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de GET /discover/__data.json (todas las variantes capturadas). */
export const SHAPE_GetDiscoverDataJsonResponse: Shape = {"type":"string","nodes":{"__array":{"type":"string"}}};

/** Respuesta de GET /discover/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetDiscoverDataJsonResponse {
    "type": string;
    "nodes": {
    "type": string;
  }[];
  };

/** Esquema mergeado de GET /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}/__data.json (todas las variantes capturadas). */
export const SHAPE_GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse: Shape = {"type":"string","location":"string"};

/** Respuesta de GET /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse {
    "type": string;
    "location": string;
  };

/** Esquema mergeado de POST /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c} (todas las variantes capturadas). */
export const SHAPE_PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de GET /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}/__data.json (todas las variantes capturadas). */
export const SHAPE_GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse: Shape = {"type":"string","location":"string"};

/** Respuesta de GET /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse {
    "type": string;
    "location": string;
  };

/** Esquema mergeado de POST /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip} (todas las variantes capturadas). */
export const SHAPE_PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** Esquema mergeado de GET /trending/__data.json (todas las variantes capturadas). */
export const SHAPE_GetTrendingDataJsonResponse: Shape = {"type":"string","nodes":{"__array":{"type":"string"}}};

/** Respuesta de GET /trending/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetTrendingDataJsonResponse {
    "type": string;
    "nodes": {
    "type": string;
  }[];
  };

/** Esquema mergeado de GET /schedule/__data.json (todas las variantes capturadas). */
export const SHAPE_GetScheduleDataJsonResponse: Shape = {"type":"string","nodes":{"__array":{"type":"string"}}};

/** Respuesta de GET /schedule/__data.json. Campos opcionales: no aparecían en todas las capturas. */
export interface GetScheduleDataJsonResponse {
    "type": string;
    "nodes": {
    "type": string;
  }[];
  };

/** Esquema mergeado de POST /watch/{watch}/sirotan (todas las variantes capturadas). */
export const SHAPE_PostWatchSirotanByWatchResponse: Shape = {"type":"string","error":{"message":"string"}};

/** Respuesta de POST /watch/{watch}/sirotan. Campos opcionales: no aparecían en todas las capturas. */
export interface PostWatchSirotanByWatchResponse {
    "type": string;
    "error": {
    "message": string;
  };
  };

/** GET /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json — estado observado 200. */
export async function getWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson({ ep = "10", audio = "sub", xSveltekitInvalidated = "01", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse> {
  return defaultClient().request<GetWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse>("GET", "/watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json", null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /api/v1/comments/count, consolidando 12 llamadas observadas — estado observado 200. */
export async function getApiV1CommentsCount({ aniListID = "195604", episodeChapterNumber = "10", mediaType = "anime", signal }: { aniListID?: string; episodeChapterNumber?: string; mediaType?: string; signal?: AbortSignal } = {}): Promise<GetApiV1CommentsCountResponse> {
  return defaultClient().request<GetApiV1CommentsCountResponse>("GET", "/api/v1/comments/count", SHAPE_GetApiV1CommentsCountResponse, {
    query: { "aniListID": aniListID == null ? null : String(aniListID), "episodeChapterNumber": episodeChapterNumber == null ? null : String(episodeChapterNumber), "mediaType": mediaType == null ? null : String(mediaType) },
    signal,
  });
}

/** POST /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2 — estado observado 405. */
export async function postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({ ep = "10", audio = "sub", signal }: { ep?: string; audio?: string; signal?: AbortSignal } = {}): Promise<PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response> {
  return defaultClient().request<PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response>("POST", "/watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2", SHAPE_PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** GET /__data.json, consolidando 6 llamadas observadas — estado observado 200. */
export async function getDataJson({ xSveltekitTrailingSlash = "1", xSveltekitInvalidated = "01", signal }: { xSveltekitTrailingSlash?: string; xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetDataJsonResponse> {
  return defaultClient().request<GetDataJsonResponse>("GET", "/__data.json", null, {
    query: { "x-sveltekit-trailing-slash": xSveltekitTrailingSlash == null ? null : String(xSveltekitTrailingSlash), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n}/__data.json — estado observado 200. */
export async function getWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89n({ ep = "1", audio = "sub", xSveltekitInvalidated = "01", injhqwyvjt72f8qoweu8yboqsnl0h89n = "made-in-abyss-mezameru-shinpi", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; injhqwyvjt72f8qoweu8yboqsnl0h89n?: string; signal?: AbortSignal } = {}): Promise<GetWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse> {
  return defaultClient().request<GetWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NDataJsonByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse>("GET", `/watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/${encodeURIComponent(String(injhqwyvjt72f8qoweu8yboqsnl0h89n))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /api/source-status, consolidando 3 llamadas observadas — estado observado 200. */
export async function getApiSourceStatus({ id = "InJHQWYvjt72f8qOwEu8YbOQSnl0h89N", n = "1", track = "sub", signal }: { id?: string; n?: string; track?: string; signal?: AbortSignal } = {}): Promise<GetApiSourceStatusResponse> {
  return defaultClient().request<GetApiSourceStatusResponse>("GET", "/api/source-status", SHAPE_GetApiSourceStatusResponse, {
    query: { "id": id == null ? null : String(id), "n": n == null ? null : String(n), "track": track == null ? null : String(track) },
    signal,
  });
}

/** POST /watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n} — estado observado 405. */
export async function postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n({ ep = "1", audio = "sub", injhqwyvjt72f8qoweu8yboqsnl0h89n = "made-in-abyss-mezameru-shinpi", signal }: { ep?: string; audio?: string; injhqwyvjt72f8qoweu8yboqsnl0h89n?: string; signal?: AbortSignal } = {}): Promise<PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse> {
  return defaultClient().request<PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse>("POST", `/watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/${encodeURIComponent(String(injhqwyvjt72f8qoweu8yboqsnl0h89n))}`, SHAPE_PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** GET /watch/P6joTcOcZ5MAg745EfyST5b3IZR8Vs9w/{p6jotcocz5mag745efyst5b3izr8vs9w}/__data.json — estado observado 200. */
export async function getWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9w({ ep = "9", audio = "sub", xSveltekitInvalidated = "01", p6jotcocz5mag745efyst5b3izr8vs9w = "seitokai-ni-mo-ana-wa-aru", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; p6jotcocz5mag745efyst5b3izr8vs9w?: string; signal?: AbortSignal } = {}): Promise<GetWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9wResponse> {
  return defaultClient().request<GetWatchP6joTcOcZ5MAg745EfyST5b3IZR8Vs9wDataJsonByP6jotcocz5mag745efyst5b3izr8vs9wResponse>("GET", `/watch/P6joTcOcZ5MAg745EfyST5b3IZR8Vs9w/${encodeURIComponent(String(p6jotcocz5mag745efyst5b3izr8vs9w))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /api/messages, consolidando 3 llamadas observadas — estado observado 200. */
export async function getApiMessages({ signal }: { signal?: AbortSignal } = {}): Promise<GetApiMessagesResponse> {
  return defaultClient().request<GetApiMessagesResponse>("GET", "/api/messages", SHAPE_GetApiMessagesResponse, {
    signal,
  });
}

/** POST /api/v1/identities, consolidando 4 llamadas observadas — estado observado 200. */
export async function postApiV1Identities({ payload = {"ids":["h1_R0BZCw0a-ZaopRH_4H_aHTII6RW05dO6","h1_h_pg3RXWEhHuEcjoi_fx71dzO5uN3oYl","h1_mSN79vuPhYummrk6E88s27k0ii0Jcd3K"]}, signal }: { payload?: Record<string, unknown>; signal?: AbortSignal } = {}): Promise<PostApiV1IdentitiesResponse> {
  return defaultClient().request<PostApiV1IdentitiesResponse>("POST", "/api/v1/identities", SHAPE_PostApiV1IdentitiesResponse, {
    headers: {
      "Content-Type": "application/json",
    } satisfies Record<string, string>,
    body: JSON.stringify(payload),
    signal,
  });
}

/** GET /api/account/session, consolidando 3 llamadas observadas — estado observado 200. */
export async function getApiAccountSession({ signal }: { signal?: AbortSignal } = {}): Promise<GetApiAccountSessionResponse> {
  return defaultClient().request<GetApiAccountSessionResponse>("GET", "/api/account/session", SHAPE_GetApiAccountSessionResponse, {
    signal,
  });
}

/** GET /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5}/__data.json — estado observado 200. */
export async function getWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5({ ep = "87", audio = "sub", xSveltekitInvalidated = "01", dmdv3zqcpnlt88skiuqjphjjphx6hnc5 = "koupen-chan", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; dmdv3zqcpnlt88skiuqjphjjphx6hnc5?: string; signal?: AbortSignal } = {}): Promise<GetWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response> {
  return defaultClient().request<GetWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5DataJsonByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response>("GET", `/watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/${encodeURIComponent(String(dmdv3zqcpnlt88skiuqjphjjphx6hnc5))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** POST /watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5} — estado observado 405. */
export async function postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5({ ep = "87", audio = "sub", dmdv3zqcpnlt88skiuqjphjjphx6hnc5 = "koupen-chan", signal }: { ep?: string; audio?: string; dmdv3zqcpnlt88skiuqjphjjphx6hnc5?: string; signal?: AbortSignal } = {}): Promise<PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response> {
  return defaultClient().request<PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response>("POST", `/watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/${encodeURIComponent(String(dmdv3zqcpnlt88skiuqjphjjphx6hnc5))}`, SHAPE_PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** GET /watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}/__data.json — estado observado 200. */
export async function getWatchDataJsonByWatch({ ep = "10", audio = "sub", xSveltekitInvalidated = "01", watch = "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", bgytwb7hkjbntoPc1dkguwp1zq5povn = "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; watch?: string; bgytwb7hkjbntoPc1dkguwp1zq5povn?: string; signal?: AbortSignal } = {}): Promise<GetWatchDataJsonByWatchResponse> {
  return defaultClient().request<GetWatchDataJsonByWatchResponse>("GET", `/watch/${encodeURIComponent(String(watch))}/${encodeURIComponent(String(bgytwb7hkjbntoPc1dkguwp1zq5povn))}/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** POST /watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn} — estado observado 405. */
export async function postWatchByWatch({ ep = "10", audio = "sub", watch = "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", bgytwb7hkjbntoPc1dkguwp1zq5povn = "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu", signal }: { ep?: string; audio?: string; watch?: string; bgytwb7hkjbntoPc1dkguwp1zq5povn?: string; signal?: AbortSignal } = {}): Promise<PostWatchByWatchResponse> {
  return defaultClient().request<PostWatchByWatchResponse>("POST", `/watch/${encodeURIComponent(String(watch))}/${encodeURIComponent(String(bgytwb7hkjbntoPc1dkguwp1zq5povn))}`, SHAPE_PostWatchByWatchResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** POST /api/episode-views, consolidando 2 llamadas observadas — estado observado 204. */
export async function postApiEpisodeViews({ animeId = "bgyTWb7HKjbNtO-PC1dkGuwp1Zq5PoVN", episodeNumber = 10, viewerId = "8e11911f0831475ea32d20fd3433d1fc", signal }: { animeId?: string; episodeNumber?: number; viewerId?: string; signal?: AbortSignal } = {}): Promise<null> {
  return defaultClient().request<null>("POST", "/api/episode-views", null, {
    headers: {
      "Content-Type": "application/json",
    } satisfies Record<string, string>,
    body: JSON.stringify({ "anime_id": animeId, "episode_number": episodeNumber, "viewer_id": viewerId }),
    signal,
  });
}

/** GET /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}/__data.json, consolidando 3 llamadas observadas — estado observado 200. */
export async function getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej({ xSveltekitInvalidated = "01", ep = null, pc3jtmcbie5daweluyih3njcmsgrwbej = "firefly-wedding", signal }: { xSveltekitInvalidated?: string; ep?: string | null; pc3jtmcbie5daweluyih3njcmsgrwbej?: string; signal?: AbortSignal } = {}): Promise<GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse> {
  return defaultClient().request<GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse>("GET", `/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/${encodeURIComponent(String(pc3jtmcbie5daweluyih3njcmsgrwbej))}/__data.json`, SHAPE_GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
}

/** POST /watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej} — estado observado 405. */
export async function postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej({ ep = "1", audio = "sub", pc3jtmcbie5daweluyih3njcmsgrwbej = "firefly-wedding", signal }: { ep?: string; audio?: string; pc3jtmcbie5daweluyih3njcmsgrwbej?: string; signal?: AbortSignal } = {}): Promise<PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse> {
  return defaultClient().request<PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse>("POST", `/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/${encodeURIComponent(String(pc3jtmcbie5daweluyih3njcmsgrwbej))}`, SHAPE_PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** GET /watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/{dg0redbjypb10phj6h5_woldmkde98n9}/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
export async function getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9({ xSveltekitInvalidated = "01", ep = null, dg0redbjypb10phj6h5Woldmkde98n9 = "koroshi-ai", signal }: { xSveltekitInvalidated?: string; ep?: string | null; dg0redbjypb10phj6h5Woldmkde98n9?: string; signal?: AbortSignal } = {}): Promise<GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response> {
  return defaultClient().request<GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response>("GET", `/watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/${encodeURIComponent(String(dg0redbjypb10phj6h5Woldmkde98n9))}/__data.json`, SHAPE_GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
}

/** GET /api/search/browse, consolidando 3 llamadas observadas — estado observado 200. */
export async function getApiSearchBrowse({ q = "Juju", limit = "8", type = "ANIME", signal }: { q?: string; limit?: string; type?: string; signal?: AbortSignal } = {}): Promise<GetApiSearchBrowseResponse> {
  return defaultClient().request<GetApiSearchBrowseResponse>("GET", "/api/search/browse", SHAPE_GetApiSearchBrowseResponse, {
    query: { "q": q == null ? null : String(q), "limit": limit == null ? null : String(limit), "type": type == null ? null : String(type) },
    signal,
  });
}

/** GET /info/T2f27wb6qAFyN6dn3KhXPHs_DdmrJi9S/{t2f27wb6qafyn6dn3khxphs_ddmrji9}/__data.json — estado observado 200. */
export async function getInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9({ xSveltekitInvalidated = "01", t2f27wb6qafyn6dn3khxphsDdmrji9 = "juju-sanpo-gekijouban", signal }: { xSveltekitInvalidated?: string; t2f27wb6qafyn6dn3khxphsDdmrji9?: string; signal?: AbortSignal } = {}): Promise<GetInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9Response> {
  return defaultClient().request<GetInfoT2f27wb6qAFyN6dn3KhXPHsDdmrJi9SDataJsonByT2f27wb6qafyn6dn3khxphsDdmrji9Response>("GET", `/info/T2f27wb6qAFyN6dn3KhXPHs_DdmrJi9S/${encodeURIComponent(String(t2f27wb6qafyn6dn3khxphsDdmrji9))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
export async function getInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse> {
  return defaultClient().request<GetInfoQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse>("GET", "/info/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json", null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
export async function getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson({ xSveltekitInvalidated = "01", ep = null, signal }: { xSveltekitInvalidated?: string; ep?: string | null; signal?: AbortSignal } = {}): Promise<GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse> {
  return defaultClient().request<GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse>("GET", "/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json", SHAPE_GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
}

/** POST /watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken — estado observado 405. */
export async function postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen({ ep = "1", audio = "sub", signal }: { ep?: string; audio?: string; signal?: AbortSignal } = {}): Promise<PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse> {
  return defaultClient().request<PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse>("POST", "/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken", SHAPE_PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** GET /discover/__data.json, consolidando 4 llamadas observadas — estado observado 200. */
export async function getDiscoverDataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetDiscoverDataJsonResponse> {
  return defaultClient().request<GetDiscoverDataJsonResponse>("GET", "/discover/__data.json", SHAPE_GetDiscoverDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /info/HlTCKAe6gmiHtSB9UvSN5e_0pYv7t6iV/{hltckae6gmihtsb9uvsn5e_0pyv7t6iv}/__data.json — estado observado 200. */
export async function getInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6iv({ xSveltekitInvalidated = "01", hltckae6gmihtsb9uvsn5e0pyv7t6iv = "reincarnated-as-a-sword-season-2", signal }: { xSveltekitInvalidated?: string; hltckae6gmihtsb9uvsn5e0pyv7t6iv?: string; signal?: AbortSignal } = {}): Promise<GetInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6ivResponse> {
  return defaultClient().request<GetInfoHlTCKAe6gmiHtSB9UvSN5e0pYv7t6iVDataJsonByHltckae6gmihtsb9uvsn5e0pyv7t6ivResponse>("GET", `/info/HlTCKAe6gmiHtSB9UvSN5e_0pYv7t6iV/${encodeURIComponent(String(hltckae6gmihtsb9uvsn5e0pyv7t6iv))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
export async function getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c({ xSveltekitInvalidated = "01", ep = null, en23pihd3bnmuzgehfeCutuh7ohi2c = "brave-bang-bravern", signal }: { xSveltekitInvalidated?: string; ep?: string | null; en23pihd3bnmuzgehfeCutuh7ohi2c?: string; signal?: AbortSignal } = {}): Promise<GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse> {
  return defaultClient().request<GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse>("GET", `/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/${encodeURIComponent(String(en23pihd3bnmuzgehfeCutuh7ohi2c))}/__data.json`, SHAPE_GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
}

/** POST /watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c} — estado observado 405. */
export async function postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c({ ep = "1", audio = "sub", en23pihd3bnmuzgehfeCutuh7ohi2c = "brave-bang-bravern", signal }: { ep?: string; audio?: string; en23pihd3bnmuzgehfeCutuh7ohi2c?: string; signal?: AbortSignal } = {}): Promise<PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse> {
  return defaultClient().request<PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse>("POST", `/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/${encodeURIComponent(String(en23pihd3bnmuzgehfeCutuh7ohi2c))}`, SHAPE_PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** GET /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
export async function getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip({ xSveltekitInvalidated = "01", ep = null, i1lam3s7kyhfobgjyywjDvyjwtcggip = "reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire", signal }: { xSveltekitInvalidated?: string; ep?: string | null; i1lam3s7kyhfobgjyywjDvyjwtcggip?: string; signal?: AbortSignal } = {}): Promise<GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse> {
  return defaultClient().request<GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse>("GET", `/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/${encodeURIComponent(String(i1lam3s7kyhfobgjyywjDvyjwtcggip))}/__data.json`, SHAPE_GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "ep": ep == null ? null : String(ep) },
    signal,
  });
}

/** POST /watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip} — estado observado 405. */
export async function postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip({ ep = "1", audio = "sub", i1lam3s7kyhfobgjyywjDvyjwtcggip = "reborn-to-master-the-blade-from-hero-king-to-extraordinary-squire", signal }: { ep?: string; audio?: string; i1lam3s7kyhfobgjyywjDvyjwtcggip?: string; signal?: AbortSignal } = {}): Promise<PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse> {
  return defaultClient().request<PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse>("POST", `/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/${encodeURIComponent(String(i1lam3s7kyhfobgjyywjDvyjwtcggip))}`, SHAPE_PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}

/** GET /trending/__data.json, consolidando 22 llamadas observadas — estado observado 200. */
export async function getTrendingDataJson({ xSveltekitInvalidated = "01", season = null, year = null, signal }: { xSveltekitInvalidated?: string; season?: string | null; year?: string | null; signal?: AbortSignal } = {}): Promise<GetTrendingDataJsonResponse> {
  return defaultClient().request<GetTrendingDataJsonResponse>("GET", "/trending/__data.json", SHAPE_GetTrendingDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated), "season": season == null ? null : String(season), "year": year == null ? null : String(year) },
    signal,
  });
}

/** GET /info/LOLCpvljTD3i_0N7x0e9yrpR1H7IZuXK/{lolcpvljtd3i_0n7x0e9yrpr1h7izuxk}/__data.json — estado observado 200. */
export async function getInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxk({ xSveltekitInvalidated = "01", lolcpvljtd3i0n7x0e9yrpr1h7izuxk = "jujutsu-kaisen-shimetsu-kaiyuu-zenpen", signal }: { xSveltekitInvalidated?: string; lolcpvljtd3i0n7x0e9yrpr1h7izuxk?: string; signal?: AbortSignal } = {}): Promise<GetInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxkResponse> {
  return defaultClient().request<GetInfoLOLCpvljTD3i0N7x0e9yrpR1H7IZuXKDataJsonByLolcpvljtd3i0n7x0e9yrpr1h7izuxkResponse>("GET", `/info/LOLCpvljTD3i_0N7x0e9yrpR1H7IZuXK/${encodeURIComponent(String(lolcpvljtd3i0n7x0e9yrpr1h7izuxk))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /info/vkylSMxHvqL_BPtgrbNZbzKnTuLlCoHJ/{vkylsmxhvql_bptgrbnzbzkntullcohj}/__data.json — estado observado 200. */
export async function getInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohj({ xSveltekitInvalidated = "01", vkylsmxhvqlBptgrbnzbzkntullcohj = "yomi-no-tsugai", signal }: { xSveltekitInvalidated?: string; vkylsmxhvqlBptgrbnzbzkntullcohj?: string; signal?: AbortSignal } = {}): Promise<GetInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohjResponse> {
  return defaultClient().request<GetInfoVkylSMxHvqLBPtgrbNZbzKnTuLlCoHJDataJsonByVkylsmxhvqlBptgrbnzbzkntullcohjResponse>("GET", `/info/vkylSMxHvqL_BPtgrbNZbzKnTuLlCoHJ/${encodeURIComponent(String(vkylsmxhvqlBptgrbnzbzkntullcohj))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /info/HThDFCw9yEldIcaWtHvHsaqtiSXUSbry/{hthdfcw9yeldicawthvhsaqtisxusbry}/__data.json — estado observado 200. */
export async function getInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbry({ xSveltekitInvalidated = "01", hthdfcw9yeldicawthvhsaqtisxusbry = "the-exiled-heavy-knight-knows-how-to-game-the-system", signal }: { xSveltekitInvalidated?: string; hthdfcw9yeldicawthvhsaqtisxusbry?: string; signal?: AbortSignal } = {}): Promise<GetInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbryResponse> {
  return defaultClient().request<GetInfoHThDFCw9yEldIcaWtHvHsaqtiSXUSbryDataJsonByHthdfcw9yeldicawthvhsaqtisxusbryResponse>("GET", `/info/HThDFCw9yEldIcaWtHvHsaqtiSXUSbry/${encodeURIComponent(String(hthdfcw9yeldicawthvhsaqtisxusbry))}/__data.json`, null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /info/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json — estado observado 200. */
export async function getInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse> {
  return defaultClient().request<GetInfoVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2DataJsonResponse>("GET", "/info/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2/__data.json", null, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /schedule/__data.json, consolidando 2 llamadas observadas — estado observado 200. */
export async function getScheduleDataJson({ xSveltekitInvalidated = "01", signal }: { xSveltekitInvalidated?: string; signal?: AbortSignal } = {}): Promise<GetScheduleDataJsonResponse> {
  return defaultClient().request<GetScheduleDataJsonResponse>("GET", "/schedule/__data.json", SHAPE_GetScheduleDataJsonResponse, {
    query: { "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** GET /watch/{watch}/sirotan/__data.json — estado observado 200. */
export async function getWatchSirotanDataJsonByWatch({ ep = "10", audio = "sub", xSveltekitInvalidated = "01", watch = "LQXJam5fP-DmSAypJsYCaAmLk222jZ5v", signal }: { ep?: string; audio?: string; xSveltekitInvalidated?: string; watch?: string; signal?: AbortSignal } = {}): Promise<GetWatchSirotanDataJsonByWatchResponse> {
  return defaultClient().request<GetWatchSirotanDataJsonByWatchResponse>("GET", `/watch/${encodeURIComponent(String(watch))}/sirotan/__data.json`, null, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio), "x-sveltekit-invalidated": xSveltekitInvalidated == null ? null : String(xSveltekitInvalidated) },
    signal,
  });
}

/** POST /watch/{watch}/sirotan — estado observado 405. */
export async function postWatchSirotanByWatch({ ep = "10", audio = "sub", watch = "LQXJam5fP-DmSAypJsYCaAmLk222jZ5v", signal }: { ep?: string; audio?: string; watch?: string; signal?: AbortSignal } = {}): Promise<PostWatchSirotanByWatchResponse> {
  return defaultClient().request<PostWatchSirotanByWatchResponse>("POST", `/watch/${encodeURIComponent(String(watch))}/sirotan`, SHAPE_PostWatchSirotanByWatchResponse, {
    query: { "ep": ep == null ? null : String(ep), "audio": audio == null ? null : String(audio) },
    signal,
  });
}
````

---

## 6. check_fixture.ts

````typescript
/**
 * Verificación de contratos contra respuestas reales.
 *
 *   npx tsx check_fixture.ts                    # pide cada GET en vivo
 *   npx tsx check_fixture.ts fixtures/*.json    # valida fixtures guardados
 *
 * Un fixture es un JSON con { "fn": "getApiMangas", "body": {...} } o
 * directamente el cuerpo de la respuesta (se identifica por orden).
 * Sin red: guarda respuestas reales con curl durante una sesión en staging
 * y valídalas aquí antes de confiar en los tipos.
 *
 * Sale con exit 0 si todos los contratos cuadran; exit 1 si algún campo
 * REQUERIDO falta o tiene tipo incompatible, o si un unknown llega con
 * valor (aviso, no error, salvo con --strict-unknown).
 */
import process from "node:process";
import { readFileSync } from "node:fs";
import { validate, type Shape } from "./api_client.js";
import { SHAPE_GetApiV1CommentsCountResponse, SHAPE_PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response, SHAPE_GetApiSourceStatusResponse, SHAPE_PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse, SHAPE_GetApiMessagesResponse, SHAPE_PostApiV1IdentitiesResponse, SHAPE_GetApiAccountSessionResponse, SHAPE_PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response, SHAPE_PostWatchByWatchResponse, SHAPE_GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse, SHAPE_PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse, SHAPE_GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response, SHAPE_GetApiSearchBrowseResponse, SHAPE_GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse, SHAPE_PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse, SHAPE_GetDiscoverDataJsonResponse, SHAPE_GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse, SHAPE_PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse, SHAPE_GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse, SHAPE_PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse, SHAPE_GetTrendingDataJsonResponse, SHAPE_GetScheduleDataJsonResponse, SHAPE_PostWatchSirotanByWatchResponse } from "./api_client.js";

const OPS = [
  { fn: "getApiV1CommentsCount", method: "GET", path: "/api/v1/comments/count", shape: SHAPE_GetApiV1CommentsCountResponse },
  { fn: "postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2", method: "POST", path: "/watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2", shape: SHAPE_PostWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2Response },
  { fn: "getApiSourceStatus", method: "GET", path: "/api/source-status", shape: SHAPE_GetApiSourceStatusResponse },
  { fn: "postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n", method: "POST", path: "/watch/InJHQWYvjt72f8qOwEu8YbOQSnl0h89N/{injhqwyvjt72f8qoweu8yboqsnl0h89n}", shape: SHAPE_PostWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89nResponse },
  { fn: "getApiMessages", method: "GET", path: "/api/messages", shape: SHAPE_GetApiMessagesResponse },
  { fn: "postApiV1Identities", method: "POST", path: "/api/v1/identities", shape: SHAPE_PostApiV1IdentitiesResponse },
  { fn: "getApiAccountSession", method: "GET", path: "/api/account/session", shape: SHAPE_GetApiAccountSessionResponse },
  { fn: "postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5", method: "POST", path: "/watch/dMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5/{dmdv3zqcpnlt88skiuqjphjjphx6hnc5}", shape: SHAPE_PostWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5Response },
  { fn: "postWatchByWatch", method: "POST", path: "/watch/{watch}/{bgytwb7hkjbnto_pc1dkguwp1zq5povn}", shape: SHAPE_PostWatchByWatchResponse },
  { fn: "getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej", method: "GET", path: "/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}/__data.json", shape: SHAPE_GetWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbejResponse },
  { fn: "postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej", method: "POST", path: "/watch/PC3jTMCBIE5dawElUyih3NJCmsgRwBeJ/{pc3jtmcbie5daweluyih3njcmsgrwbej}", shape: SHAPE_PostWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbejResponse },
  { fn: "getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9", method: "GET", path: "/watch/dG0REDbJYPb10phJ6H5_wOlDmkDe98N9/{dg0redbjypb10phj6h5_woldmkde98n9}/__data.json", shape: SHAPE_GetWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9Response },
  { fn: "getApiSearchBrowse", method: "GET", path: "/api/search/browse", shape: SHAPE_GetApiSearchBrowseResponse },
  { fn: "getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson", method: "GET", path: "/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken/__data.json", shape: SHAPE_GetWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJsonResponse },
  { fn: "postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen", method: "POST", path: "/watch/QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2/tensei-shitara-slime-datta-ken", shape: SHAPE_PostWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenResponse },
  { fn: "getDiscoverDataJson", method: "GET", path: "/discover/__data.json", shape: SHAPE_GetDiscoverDataJsonResponse },
  { fn: "getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c", method: "GET", path: "/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}/__data.json", shape: SHAPE_GetWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse },
  { fn: "postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c", method: "POST", path: "/watch/en2_3PIHd3BNMUzgehfE-cuTuH7OHI2C/{en2_3pihd3bnmuzgehfe_cutuh7ohi2c}", shape: SHAPE_PostWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2cResponse },
  { fn: "getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip", method: "GET", path: "/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}/__data.json", shape: SHAPE_GetWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse },
  { fn: "postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip", method: "POST", path: "/watch/I1lAm3s7KyHFOBgjYywj_dVyJwtCggip/{i1lam3s7kyhfobgjyywj_dvyjwtcggip}", shape: SHAPE_PostWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggipResponse },
  { fn: "getTrendingDataJson", method: "GET", path: "/trending/__data.json", shape: SHAPE_GetTrendingDataJsonResponse },
  { fn: "getScheduleDataJson", method: "GET", path: "/schedule/__data.json", shape: SHAPE_GetScheduleDataJsonResponse },
  { fn: "postWatchSirotanByWatch", method: "POST", path: "/watch/{watch}/sirotan", shape: SHAPE_PostWatchSirotanByWatchResponse }
];

interface Report { fn: string; issues: string[]; unknownWithValue: string[] }

/** Recorre el shape y anota los campos tipados unknown que llegaron con valor. */
function unknownWithValue(body: unknown, shape: Shape, path: string, out: string[]): void {
  if (shape === null || shape === undefined) return;
  if (typeof shape !== "object" || Array.isArray(shape)) return;
  if ("__opt" in shape) {
    if (shape.__opt === null && body !== undefined && body !== null) out.push(`${path} (llegó ${typeof body}: ${JSON.stringify(body).slice(0, 60)})`);
    else if (shape.__opt !== null) unknownWithValue(body, shape.__opt, path, out);
    return;
  }
  if ("__array" in shape) {
    if (Array.isArray(body) && shape.__array) body.forEach((item, i) => unknownWithValue(item, shape.__array!, `${path}[${i}]`, out));
    return;
  }
  if (typeof body === "object" && body !== null && !Array.isArray(body)) {
    for (const [k, sub] of Object.entries(shape)) {
      if (k === "__empty_object") continue;
      if (k in body) unknownWithValue((body as Record<string, unknown>)[k], sub, `${path}.${k}`, out);
    }
  }
}

function checkOne(fn: string, body: unknown): Report {
  const op = OPS.find(o => o.fn === fn);
  const issues: string[] = [];
  const unknown: string[] = [];
  if (!op) return { fn, issues: [`operación desconocida: ${fn}`], unknownWithValue: [] };
  validate(body, op.shape, "$", issues);
  unknownWithValue(body, op.shape, "$", unknown);
  return { fn, issues, unknownWithValue: unknown };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const strictUnknown = args.includes("--strict-unknown");
  const files = args.filter(a => !a.startsWith("--"));
  const reports: Report[] = [];

  if (files.length) {
    for (const f of files) {
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(f, "utf-8")); } catch (err) {
        console.error(`FAIL ${f}: JSON ilegible (${(err as Error).message})`);
        process.exitCode = 1;
        continue;
      }
      const fn = parsed && typeof parsed === "object" && "fn" in parsed && typeof (parsed as { fn: unknown }).fn === "string"
        ? (parsed as { fn: string }).fn
        : OPS[reports.length % OPS.length].fn; // sin "fn": por orden
      const body = parsed && typeof parsed === "object" && "body" in parsed ? (parsed as { body: unknown }).body : parsed;
      reports.push(checkOne(fn, body));
    }
  } else {
    // en vivo: solo GET (nunca escrituras desde una herramienta de verificación)
    const reads = OPS.filter(o => o.method === "GET" || o.method === "HEAD");
    if (!reads.length) { console.log("sin operaciones de lectura para verificar"); return; }
    const { setBaseUrl, getApiV1CommentsCount, postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2, getApiSourceStatus, postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n, getApiMessages, postApiV1Identities, getApiAccountSession, postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5, postWatchByWatch, getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej, postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej, getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9, getApiSearchBrowse, getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson, postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen, getDiscoverDataJson, getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c, postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c, getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip, postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip, getTrendingDataJson, getScheduleDataJson, postWatchSirotanByWatch } = await import("./api_client.js");
    // apunta a staging/local sin tocar código, igual que el demo
    if (process.env.RAE_BASE_URL) setBaseUrl(process.env.RAE_BASE_URL);
    const call: Record<string, () => Promise<unknown>> = {
      "getApiV1CommentsCount": () => getApiV1CommentsCount().then(r => r, () => null),
      "postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2": () => postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2().then(r => r, () => null),
      "getApiSourceStatus": () => getApiSourceStatus().then(r => r, () => null),
      "postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n": () => postWatchInJHQWYvjt72f8qOwEu8YbOQSnl0h89NByInjhqwyvjt72f8qoweu8yboqsnl0h89n().then(r => r, () => null),
      "getApiMessages": () => getApiMessages().then(r => r, () => null),
      "postApiV1Identities": () => postApiV1Identities().then(r => r, () => null),
      "getApiAccountSession": () => getApiAccountSession().then(r => r, () => null),
      "postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5": () => postWatchDMDV3ZQcPnLT88sKIUqjPHjJphx6HnC5ByDmdv3zqcpnlt88skiuqjphjjphx6hnc5().then(r => r, () => null),
      "postWatchByWatch": () => postWatchByWatch().then(r => r, () => null),
      "getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej": () => getWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJDataJsonByPc3jtmcbie5daweluyih3njcmsgrwbej().then(r => r, () => null),
      "postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej": () => postWatchPC3jTMCBIE5dawElUyih3NJCmsgRwBeJByPc3jtmcbie5daweluyih3njcmsgrwbej().then(r => r, () => null),
      "getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9": () => getWatchDG0REDbJYPb10phJ6H5WOlDmkDe98N9DataJsonByDg0redbjypb10phj6h5Woldmkde98n9().then(r => r, () => null),
      "getApiSearchBrowse": () => getApiSearchBrowse().then(r => r, () => null),
      "getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson": () => getWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKenDataJson().then(r => r, () => null),
      "postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen": () => postWatchQKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2TenseiShitaraSlimeDattaKen().then(r => r, () => null),
      "getDiscoverDataJson": () => getDiscoverDataJson().then(r => r, () => null),
      "getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c": () => getWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CDataJsonByEn23pihd3bnmuzgehfeCutuh7ohi2c().then(r => r, () => null),
      "postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c": () => postWatchEn23PIHd3BNMUzgehfECuTuH7OHI2CByEn23pihd3bnmuzgehfeCutuh7ohi2c().then(r => r, () => null),
      "getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip": () => getWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipDataJsonByI1lam3s7kyhfobgjyywjDvyjwtcggip().then(r => r, () => null),
      "postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip": () => postWatchI1lAm3s7KyHFOBgjYywjDVyJwtCggipByI1lam3s7kyhfobgjyywjDvyjwtcggip().then(r => r, () => null),
      "getTrendingDataJson": () => getTrendingDataJson().then(r => r, () => null),
      "getScheduleDataJson": () => getScheduleDataJson().then(r => r, () => null),
      "postWatchSirotanByWatch": () => postWatchSirotanByWatch().then(r => r, () => null)
    };
    for (const op of reads) {
      const body = call[op.fn] ? await call[op.fn]() : null;
      if (body === null || body === undefined) {
        console.warn(`WARN ${op.fn}: sin respuesta (¿offline? guarda fixtures y pásalos como argumento)`);
        continue;
      }
      reports.push(checkOne(op.fn, body));
    }
  }

  let bad = 0;
  for (const r of reports) {
    if (r.issues.length) {
      bad++;
      console.log(`FAIL ${r.fn}`);
      for (const i of r.issues.slice(0, 5)) console.log(`     ${i}`);
    } else if (r.unknownWithValue.length) {
      if (strictUnknown) bad++;
      console.log(`${strictUnknown ? "FAIL" : "WARN"} ${r.fn}: ${r.unknownWithValue.length} campo(s) unknown con valor`);
      for (const u of r.unknownWithValue.slice(0, 5)) console.log(`     ${u}`);
      if (!strictUnknown) console.log("     (recaptura el tráfico para tiparlos; --strict-unknown para tratarlo como error)");
    } else {
      console.log(`OK   ${r.fn}`);
    }
  }
  if (bad) process.exitCode = 1;
}

main().catch((err) => { console.error(err); process.exit(1); });
````

---

## 7. client_behavior.test.ts

````typescript
/**
 * Suite de comportamiento del cliente generado — fetch simulado, sin red.
 *
 *   npm test        (tsx --test client_behavior.test.ts)
 *
 * Cubre: éxito JSON, cuerpo vacío (204), error HTTP tipado, timeout durante
 * la lectura del cuerpo, cancelación (AbortSignal), reintentos con backoff,
 * JSON malformado, los campos unknown presente/ausente/null y la guarda de
 * escrituras: POST sin confirmar no toca la red, confirmado sí, el flag
 * global setConfirmWrites() y su independencia de las instancias, y el
 * bloqueo de PUT/PATCH/DELETE.
 * Si un día se regenera el cliente con otro contrato, esta suite sigue
 * pasando: usa SHAPE reales importadas del propio cliente.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { ApiClient, ApiError, ApiParseError, ApiTimeoutError, ApiValidationError, ApiWriteGuardError, createApiClient, setBaseUrl, setConfirmWrites, postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2, validate, SHAPE_GetApiV1CommentsCountResponse, type Shape } from "./api_client.js";

// respuesta válida según el contrato real de getApiV1CommentsCount: sirve
// como canario de que el SHAPE exportado y el validador siguen casando.
const CANARY = {
  "count": 1
};

function mkClient(fetchImpl: typeof fetch, opts: Record<string, unknown> = {}): ApiClient {
  return new ApiClient({ baseUrl: "http://api.test", fetchImpl, ...opts });
}
function okJson(body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json", ...headers } });
}
const asFetch = (impl: (url: URL, init?: RequestInit) => Promise<Response>): typeof fetch =>
  ((input: RequestInfo | URL, init?: RequestInit) => impl(new URL(String(input)), init)) as unknown as typeof fetch;

test("éxito JSON: valida contra el SHAPE real y devuelve el cuerpo", async () => {
  if (CANARY === null) return;
  const api = mkClient(asFetch(async () => okJson(CANARY)) as typeof fetch);
  const out = await api.request("GET", "/api/x", SHAPE_GetApiV1CommentsCountResponse, {});
  assert.deepEqual(JSON.parse(JSON.stringify(out)), CANARY);
});

test("cuerpo vacío 204 → null (sin intentar parsear)", async () => {
  const api = mkClient(asFetch(async () => new Response(null, { status: 204 })) as typeof fetch);
  const out = await api.request<null>("GET", "/api/x", SHAPE_GetApiV1CommentsCountResponse, {});
  assert.equal(out, null);
});

test("error HTTP: ApiError con status, path y detalle truncado", async () => {
  const api = mkClient(asFetch(async () => new Response("nope", { status: 404, headers: { "x-request-id": "req-1" } })) as typeof fetch, { retries: 0 });
  await assert.rejects(
    api.request("GET", "/api/x", null, {}),
    (e: unknown) => e instanceof ApiError && e.status === 404 && /api\/x/.test(e.path) && e.requestId === "req-1",
  );
});

test("timeout durante la LECTURA del cuerpo → ApiTimeoutError (no un hang)", async () => {
  const api = mkClient(asFetch(async () => new Response(
    new ReadableStream({
      start(c) { c.enqueue(new TextEncoder().encode('{"data":')); /* nunca cierra */ },
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  )) as typeof fetch, { timeoutMs: 250, retries: 0 });
  const t0 = Date.now();
  await assert.rejects(
    api.request("GET", "/api/x", null, {}),
    (e: unknown) => e instanceof ApiTimeoutError && Date.now() - t0 >= 200,
  );
});

test("cancelación del usuario: el error original se propaga sin reinterpretar", async () => {
  const ac = new AbortController();
  const api = mkClient(asFetch((_u, init) => new Promise<Response>((_res, rej) => {
    (init?.signal as AbortSignal).addEventListener("abort", () => rej(new DOMException("aborted", "AbortError")));
  })) as typeof fetch, { timeoutMs: 5_000, retries: 0 });
  const p = api.request("GET", "/api/x", null, { signal: ac.signal });
  ac.abort();
  await assert.rejects(p, (e: unknown) => (e as Error).name === "AbortError");
});

test("reintentos: 502 → 200 en el 2.º intento con backoff (GET idempotente)", async () => {
  let calls = 0;
  const api = mkClient(asFetch(async () => {
    calls++;
    return calls === 1 ? new Response("bad gateway", { status: 502 }) : okJson(CANARY);
  }) as typeof fetch, { retries: 2 });
  const out = await api.request("GET", "/api/x", SHAPE_GetApiV1CommentsCountResponse, {});
  assert.equal(calls, 2);
  assert.ok(out, "segundo intento con cuerpo válido");
});

test("sin reintentos en POST (no idempotente) aunque sea 502", async () => {
  let calls = 0;
  // confirmWrites: la guarda de escrituras bloquearía el POST antes de la red
  const api = mkClient(asFetch(async () => { calls++; return new Response("bad", { status: 502 }); }) as typeof fetch, { retries: 2, confirmWrites: true });
  await assert.rejects(api.request("POST", "/api/x", null, { method: "POST", body: "{}" }), (e: unknown) => (e as ApiError).status === 502);
  assert.equal(calls, 1);
});

test("JSON malformado con content-type json → ApiParseError", async () => {
  const api = mkClient(asFetch(async () => new Response("{no-es-json", { status: 200, headers: { "content-type": "application/json" } })) as typeof fetch, { retries: 0 });
  await assert.rejects(api.request("GET", "/api/x", SHAPE_GetApiV1CommentsCountResponse, {}), (e: unknown) => e instanceof ApiParseError);
});

test("campos unknown: presente / ausente / null pasan; requerido ausente falla", async () => {
  const shape = {"count":"number"} as Shape;
  if (CANARY === null) return;
  // localiza la ruta del primer campo __opt:null (unknown) del contrato
  const findUnknownPath = (sh: Shape, prefix: string[] = []): string[] | null => {
    if (!sh || typeof sh !== "object" || Array.isArray(sh) || "__array" in sh || "__empty_object" in sh) return null;
    if ("__opt" in sh) return sh.__opt === null ? prefix : findUnknownPath(sh.__opt, prefix);
    for (const [k, sub] of Object.entries(sh)) {
      const hit = findUnknownPath(sub, [...prefix, k]);
      if (hit) return hit;
    }
    return null;
  };
  const path = findUnknownPath(shape);
  if (!path) return; // este contrato no tiene campos unknown: nada que probar aquí
  const get = (obj: unknown, p: string[]): unknown =>
    p.reduce<unknown>((acc, k) => (acc as Record<string, unknown> | undefined)?.[k], obj);
  const set = (obj: unknown, p: string[], v: unknown): unknown => {
    if (!p.length) return v;
    const [head, ...rest] = p;
    const src = (obj ?? {}) as Record<string, unknown>;
    return { ...src, [head]: set(src[head], rest, v) };
  };
  const canary = CANARY as unknown;
  for (const v of ["Fulano", null]) {
    const issues: string[] = [];
    validate(set(canary, path, v), shape, "$", issues);
    assert.deepEqual(issues, [], `unknown=${JSON.stringify(v)} en ${path.join(".")} debe validar`);
  }
  const issuesAbsent: string[] = [];
  validate(canary, shape, "$", issuesAbsent); // ausente por construcción
  assert.deepEqual(issuesAbsent, [], "canario base valida");
});

test("requerido ausente → ApiValidationError (el validador sigue protegiendo)", async () => {
  if (CANARY === null) return;
  const shape = {"count":"number"} as Shape;
  const firstKey = Object.keys(shape as Record<string, unknown>)[0];
  const canary = { ...(CANARY as Record<string, unknown>) };
  delete canary[firstKey];
  const issues: string[] = [];
  validate(canary, shape, "$", issues);
  assert.ok(issues.length > 0, `borrar ${firstKey} debe producir issues`);
});

test("guarda de escrituras: POST sin confirmar lanza ApiWriteGuardError y NO llama a fetch", async () => {
  let calls = 0;
  const impl = asFetch(async () => { calls++; return okJson(CANARY ?? {}); }) as typeof fetch;
  const api = mkClient(impl); // sin confirmWrites: false por defecto
  await assert.rejects(
    api.request("POST", "/api/x", null, { body: "{}" }),
    (e: unknown) => e instanceof ApiWriteGuardError && /POST \/api\/x/.test(String((e as ApiWriteGuardError).operation)),
  );
  assert.equal(calls, 0, "la guarda se lanza ANTES de tocar la red: fetch no debe ejecutarse");
});

test("guarda de escrituras: con confirmWrites: true el POST se ejecuta", async () => {
  let calls = 0;
  const impl = asFetch(async () => { calls++; return new Response(null, { status: 204 }); }) as typeof fetch;
  const api = mkClient(impl, { confirmWrites: true });
  const out = await api.request<null>("POST", "/api/x", null, { body: "{}" });
  assert.equal(out, null);
  assert.equal(calls, 1, "con la confirmación activa el POST llega a la red");
});

// ---- guarda de escrituras: flag GLOBAL (funciones exportadas) e INSTANCIA ----
// Las funciones exportadas usan un cliente por defecto que captura globalThis.fetch
// al crearse; se fuerza su recreación con una baseUrl distinta en cada prueba y se
// restaura todo el estado global al terminar (el resto de la suite no se contamina).
let urlSeq = 0;
async function conEstadoGlobal(fn: (calls: { n: number }) => Promise<void>, respuesta: () => Response = () => new Response(null, { status: 204 })): Promise<void> {
  const fetchOriginal = globalThis.fetch;
  const calls = { n: 0 };
  globalThis.fetch = (async () => { calls.n++; return respuesta(); }) as unknown as typeof fetch;
  setBaseUrl(`http://global-${++urlSeq}.test`);
  setConfirmWrites(false);
  try {
    await fn(calls);
  } finally {
    setConfirmWrites(false);
    globalThis.fetch = fetchOriginal;
  }
}

test("flag global: postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2() sin setConfirmWrites lanza ApiWriteGuardError y NO llama a fetch", async () => {
  await conEstadoGlobal(async (calls) => {
    await assert.rejects(() => postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({}), (e: unknown) => e instanceof ApiWriteGuardError && e.operation === "POST /watch/vtupV7d-fI4muvuKv11-3-_mTsTFvLjA/black-clover-season-2");
    assert.equal(calls.n, 0, "la guarda actúa antes de la red");
  });
});

test("flag global: setConfirmWrites(true) habilita el POST y setConfirmWrites(false) lo vuelve a bloquear", async () => {
  await conEstadoGlobal(async (calls) => {
    setConfirmWrites(true);
    assert.equal(await postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({}), null);
    assert.equal(calls.n, 1, "confirmado: el POST llega a la red");
    setConfirmWrites(false);
    await assert.rejects(() => postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({}), ApiWriteGuardError);
    assert.equal(calls.n, 1, "desactivado de nuevo: no hay una segunda llamada");
  });
});

test("independencia: el flag global NO habilita una instancia creada sin confirmWrites", async () => {
  await conEstadoGlobal(async (calls) => {
    setConfirmWrites(true);
    const instancia = createApiClient({ baseUrl: "http://instancia.test" }); // sin confirmWrites
    await assert.rejects(() => instancia.request("POST", "/api/x", null, { body: "{}" }), ApiWriteGuardError);
    assert.equal(calls.n, 0, "la instancia sigue bloqueada aunque el global esté activo");
  });
});

test("independencia: una instancia con confirmWrites: true escribe aunque el flag global esté desactivado", async () => {
  await conEstadoGlobal(async (calls) => {
    // global desactivado (por defecto en conEstadoGlobal)
    const instancia = createApiClient({ baseUrl: "http://instancia.test", confirmWrites: true });
    assert.equal(await instancia.request<null>("POST", "/api/x", null, { body: "{}" }), null);
    assert.equal(calls.n, 1, "la instancia confirmada escribe");
    await assert.rejects(() => postWatchVtupV7dFI4muvuKv113MTsTFvLjABlackCloverSeason2({}), ApiWriteGuardError); // y el global sigue bloqueado
    assert.equal(calls.n, 1, "el global no se habilitó por efecto de la instancia");
  });
});

test("la guarda no afecta a las lecturas: GET pasa sin confirmWrites (global ni instancia)", async () => {
  await conEstadoGlobal(async (calls) => {
    const instancia = createApiClient({ baseUrl: "http://instancia.test", fetchImpl: asFetch(async () => { calls.n++; return okJson({}); }) });
    await instancia.request("GET", "/api/x", null, {});
    assert.equal(calls.n, 1, "GET llega a la red sin confirmación");
  });
});

test("guarda: PUT, PATCH y DELETE también se bloquean antes de tocar la red", async () => {
  let calls = 0;
  const api = mkClient(asFetch(async () => { calls++; return okJson({}); }) as typeof fetch);
  for (const metodo of ["PUT", "PATCH", "DELETE"] as const) {
    await assert.rejects(() => api.request(metodo, "/api/x", null, { body: "{}" }), ApiWriteGuardError, `${metodo} debe bloquearse`);
  }
  assert.equal(calls, 0);
});
````
