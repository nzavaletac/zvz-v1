# Cómo publicar un artículo en el blog

Todo es HTML puro: no hace falta instalar nada. Cada artículo es **una carpeta con un `index.html`** dentro de `blog/`. El nombre de la carpeta es la URL.

```
blog/
├── index.html                      ← listado del blog  (zvzgroup.com/blog/)
├── ejemplo-de-articulo/index.html  ← PLANTILLA (no se indexa en Google)
└── que-es-el-sire/index.html       ← un artículo real (zvzgroup.com/blog/que-es-el-sire/)
```

---

## Paso 1 — Elige el tema y la búsqueda

Antes de escribir, define **qué escribiría en Google tu cliente**. Ejemplos:

- "cómo declarar en el SIRE"
- "cuánto cuesta constituir una empresa en Perú"
- "cuándo se paga la gratificación"
- "qué régimen tributario me conviene"
- "multas de SUNAT por no declarar"

Esa frase es tu **palabra clave**. Va en el título, en la URL, en el primer párrafo y en algún `<h2>`.

## Paso 2 — Copia la plantilla

1. Duplica la carpeta `blog/ejemplo-de-articulo/`.
2. Renómbrala con la palabra clave, en minúsculas, sin tildes ni ñ, con guiones:
   `blog/como-declarar-en-el-sire/`

## Paso 3 — Rellena todo lo marcado con ✏️

Abre el `index.html` nuevo y busca los ✏️:

| Qué | Consejo |
|---|---|
| `<title>` | 50–60 caracteres. Palabra clave al inicio. Termina en `\| ZVZ`. |
| `meta description` | 140–160 caracteres. Beneficio claro + palabra clave. |
| `canonical`, `og:url`, `url` del JSON-LD, breadcrumb | La URL exacta: `https://www.zvzgroup.com/blog/como-declarar-en-el-sire/` |
| **Línea `noindex`** | **BÓRRALA.** Si la dejas, Google no mostrará el artículo. |
| Fechas | Formato `2026-12-15` en `datetime`, `datePublished` y `dateModified`. |
| `<h1>` | El título que ve el lector. Solo uno por página. |
| Imagen | 1200×630 px, en WebP, dentro de `assets/images/blog/`. Si aún no tienes una foto, usa `portada.webp` (portada institucional). Cambia `src`, `og:image` e `image` del JSON-LD. Pon un `alt` que describa la imagen. |
| `_subject` y `origen` del formulario | El título del artículo, para saber de qué artículo llegó cada cotización. |

Para convertir una imagen a WebP en la Mac:

```bash
cwebp -q 80 -resize 1200 630 mi-imagen.jpg -o assets/images/blog/como-declarar-en-el-sire.webp
```

## Paso 4 — Escribe el contenido

Dentro de `<div class="article-content">`:

- **Primer párrafo** (`<p class="lead">`): responde de inmediato lo que la persona buscó.
- `<h2>` para secciones, `<h3>` para subsecciones.
- Párrafos cortos, listas (`<ul>`) y tablas: casi todos leen desde el celular.
- **Mínimo ~800 palabras** de contenido útil y propio (nada copiado de otras webs).
- Enlaza a **otros artículos tuyos** y a los servicios (`/#services`).
- Deja el recuadro "¿No tienes tiempo para esto?" y el formulario: son los que generan los correos de cotización.

Usa solo las etiquetas y clases que ya trae la plantilla (`p`, `h2`, `h3`, `ul`, `ol`, `table`, `blockquote`, `strong`, `a`). Así se ve bien sin tocar el CSS.

## Categorías

Cada artículo pertenece a **una** categoría:

| Categoría (se muestra) | Valor en el código |
|---|---|
| Tributario | `tributario` |
| Contable | `contable` |
| Laboral | `laboral` |
| Excel | `excel` |
| Recursos | `recursos` |

La categoría se escribe en tres lugares: en el artículo (`article-category`), en la tarjeta del listado (`data-categoria="laboral"` y la etiqueta) y en la tarjeta de la página principal. Los botones de filtro de `/blog/` funcionan solos.

## Paso 5 — Añádelo al listado del blog

En `blog/index.html`, copia el bloque entre `<!-- ARTÍCULO (copiar desde aquí) -->` y `<!-- ARTÍCULO (copiar hasta aquí) -->`, pégalo **arriba** (el más reciente primero) y cambia: enlace (3 veces), imagen, categoría, fecha, título y resumen.

> Cuando tengas tu primer artículo real, **borra** el bloque del artículo de ejemplo del listado.

## Paso 6 — Añádelo al sitemap

En `sitemap.xml`, agrega antes de `</urlset>`:

```xml
  <url>
    <loc>https://www.zvzgroup.com/blog/como-declarar-en-el-sire/</loc>
    <lastmod>2026-12-15</lastmod>
  </url>
```

(La página `/blog/` ya está en el sitemap.)

## Paso 7 — Publica y avisa a Google

1. Sube los cambios (commit + push → Vercel publica solo).
2. En **Google Search Console** → *Inspección de URLs* → pega la URL del artículo → **Solicitar indexación**.
3. Compártelo en Facebook, LinkedIn y TikTok (la imagen y el título salen automáticamente).

---

## Paso 8 — Actualiza la página principal

El menú y el footer ya tienen el enlace "Blog". La página principal (`index.html`) tiene la sección **"Guías para mantener tu empresa en regla"** con las tarjetas de los artículos más recientes (máximo 3):

1. Busca en `index.html` el comentario `<!-- TARJETA (reemplazar por tus artículos reales) -->`.
2. Copia ahí la tarjeta del artículo nuevo desde `blog/index.html`, cambiando `<h2 class="h5 …">` por `<h3 class="h5 …">`.
3. Si ya hay 3 tarjetas, borra la más antigua.

> Antes de publicar la web, **reemplaza la tarjeta de ejemplo** por un artículo real (o la gente verá "Título del artículo").

## Recomendaciones al lado de cada artículo

La columna "Siga leyendo" se arma sola desde `assets/js/recomendados.js`. Al publicar un artículo nuevo, agrégalo **al inicio** de la lista `PUBLICACIONES` (url, título y categoría). La imagen se toma de `/assets/images/blog/<nombre-de-la-carpeta>.webp`, así que la portada debe llamarse igual que la carpeta del artículo.

## Calculadoras (Recursos)

Las calculadoras están en `/recursos/`. Para mostrar una dentro de cualquier artículo, pega este bloque donde quieras que aparezca:

```html
<section class="calc" id="calculadora" aria-labelledby="calc-titulo">
  <div class="calc-header">
    <h2 class="calc-title" id="calc-titulo">Calcule su gratificación</h2>
    <p>Ingrese los datos y obtenga el monto al instante.</p>
  </div>
  <div data-calc="gratificacion"></div>
</section>
```

y antes de `</body>` añade:

```html
<script src="/assets/js/calc-gratificacion.js" defer></script>
```

Para la **calculadora de CTS** usa el mismo bloque cambiando `data-calc="gratificacion"` por `data-calc="cts"` (y el título), y el script `/assets/js/calc-cts.js`.

Cuando cambie la remuneración mínima vital, actualiza la lista `RMV` al inicio de **los dos archivos**: `assets/js/calc-gratificacion.js` y `assets/js/calc-cts.js`. Se corrige en todas las páginas a la vez.

**Títulos con fecha:** si un artículo depende del periodo (por ejemplo, "Gratificación de diciembre 2026"), actualiza el año en el título, la descripción y `dateModified` cuando llegue el siguiente periodo, en lugar de crear un artículo nuevo: así conserva el posicionamiento ganado.

## Constancia > cantidad

Un artículo bueno **cada semana o cada dos semanas** posiciona mucho mejor que diez de golpe y luego nada. Actualiza los artículos cuando SUNAT cambie algo (y cambia `dateModified`).
