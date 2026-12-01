# Auto-actualización del catálogo de productos

La sección **Productos** (`#productos`) de la landing y la tabla de productos de la portada de GitHub (`3r313u5/README.md`) se alimentan de un contrato declarativo único: **`portfolio.manifest.json`** en la raíz de cada repositorio de producto.

---

## 1. Cómo añadir o actualizar un producto

1. Crea o actualiza `portfolio.manifest.json` en la raíz del repositorio correspondiente (por ejemplo `timetuck`, `openrep`, `tracelane` o un proyecto futuro bajo `github.com/3r313u5/*`).
2. Campos obligatorios del esquema (`schemaVersion: 1`):
   - Identidad y orden: `schemaVersion` (`1`), `id` (`[a-z0-9-]+`), `kind` (`"product"`), `order` (número), `featured` (`true`).
   - Presentación: `title`, `subtitle`, `tagline`, `category`, `phase`, `status`, `statusTone` (`"cyan" | "amber" | "emerald" | "violet"`), `visual` (`"timetuck" | "openrep" | "tracelane" | "generic"`).
   - Contenido verificado: `summary`, `liveNow` (array no vacío), `nextUp` (array de strings), `highlights` (array no vacío), `stack` (array no vacío), `ecosystemRole`, `connectsTo` (array de IDs), `liveHint`.
   - Enlaces opcionales (solo `https://` válidos): `demoUrl`, `repoUrl`.

Si un proyecto futuro declara `"visual": "generic"` (o un identificador visual nuevo aún no dibujado en `ProductVisuals.tsx`), la landing renderiza automáticamente la tarjeta genérica adaptada a su `statusTone` y a los dos temas (`dark` / `light`).

---

## 2. Descubrimiento automático en vivo (producción)

En cada renderizado revalidado (`revalidate = 600`, cada 10 minutos):

1. `fetchPortfolioCatalog()` (`src/lib/github.ts`) hace **una sola** consulta a `https://api.github.com/users/3r313u5/repos?sort=updated&per_page=30`.
2. Para los repositorios públicos no archivados ni forks, lee en paralelo `https://raw.githubusercontent.com/3r313u5/<repo>/<default_branch>/portfolio.manifest.json` (sin consumir cuota extra de la API REST de GitHub).
3. `parseProductManifest()` valida estrictamente cada manifiesto remoto y `mergeProductsCatalog()` fusiona los manifiestos vivos sobre la instantánea local (`src/data/products.snapshot.json`):
   - Si el proyecto ya existía en la instantánea local, la información de GitHub en vivo la actualiza al vuelo.
   - Si aparece un proyecto nuevo con `portfolio.manifest.json` válido en GitHub, se incorpora automáticamente al escaparate ordenado por `order`.
   - Si GitHub no responde o un repo aún no tiene `portfolio.manifest.json` en su rama por defecto, la landing conserva limpia la instantánea local sin inventar métricas ni fechas.

Opcionalmente, si defines `GITHUB_TOKEN` en el entorno del servidor, la consulta a la API REST usa autenticación Bearer para ampliar el límite horario de peticiones.

---

## 3. Revalidación instantánea opcional (`POST /api/revalidate`)

Si quieres refrescar la landing al instante tras un `git push` sin esperar los 10 minutos de ISR:

1. Configura la variable de entorno `PORTFOLIO_REVALIDATE_SECRET` (mínimo 16 caracteres) en Coolify.
2. Llama al endpoint tras el push o desde un webhook/GitHub Action:

```bash
curl -X POST https://portfolio.51.170.62.89.sslip.io/api/revalidate \
  -H "Authorization: Bearer $PORTFOLIO_REVALIDATE_SECRET"
```

También acepta la cabecera `x-revalidate-secret`. Si no se configura el secreto, el endpoint responde `503 revalidation_not_configured` de forma segura.

---

## 4. Sincronización local de instantánea y perfil GitHub

Cuando cambies cualquier `portfolio.manifest.json` en local (o quieras dejar la instantánea de respaldo y la portada de GitHub al día antes de hacer push):

```bash
# Actualizar solo src/data/products.snapshot.json
npm run sync:catalog

# Actualizar snapshot + tabla <!-- PRODUCTS:START --> ... <!-- PRODUCTS:END --> en ../3r313u5/README.md
npm run sync:all

# Comprobar que no hay desfase sin modificar ficheros
npm run sync:all -- --check
```
