// ZVZ Consulting Group — Columna de recomendaciones en los artículos
// Para que un artículo nuevo aparezca en todas las publicaciones, agréguelo
// a la lista PUBLICACIONES (el más reciente primero).

(() => {
  const PUBLICACIONES = [
    { url: "/blog/descargar-facturas-xml-pdf-cdr/", titulo: "Cómo descargar facturas XML, PDF y CDR de forma masiva", categoria: "Recursos" },
    { url: "/blog/como-calcular-la-gratificacion/", titulo: "Gratificación de diciembre 2026: cómo calcularla y cuándo se paga", categoria: "Laboral" },
    { url: "/blog/como-calcular-la-cts/", titulo: "CTS de noviembre 2026: cálculo, plazo de depósito y retiro del 100 %", categoria: "Laboral" },
    { url: "/blog/que-regimen-tributario-elegir/", titulo: "¿Qué régimen tributario le conviene? NRUS, RER, MYPE Tributario o General", categoria: "Tributario" },
    { url: "/blog/libros-contables-obligatorios/", titulo: "Libros contables obligatorios según su régimen e ingresos", categoria: "Contable" },
    { url: "/blog/como-calcular-las-vacaciones/", titulo: "Vacaciones en el Perú: cálculo, truncas e indemnización vacacional", categoria: "Laboral" },
    { url: "/blog/funciones-de-excel-para-contadores/", titulo: "Funciones de Excel que todo contador debe conocer", categoria: "Excel" },
  ];
  const CALCULADORAS = [
    { url: "/recursos/calculadora-de-gratificacion/", titulo: "Calculadora de gratificación" },
    { url: "/recursos/calculadora-de-cts/", titulo: "Calculadora de CTS" },
  ];
  const MAX = 4;

  const aside = document.querySelector("[data-recomendados]");
  if (!aside) return;

  const ruta = location.pathname.replace(/index\.html$/, "");
  const actual = PUBLICACIONES.find((p) => p.url === ruta);
  const otras = PUBLICACIONES.filter((p) => p.url !== ruta);
  // Primero las de la misma categoría, luego el resto en orden de publicación
  if (actual) otras.sort((a, b) => (b.categoria === actual.categoria) - (a.categoria === actual.categoria));
  const lista = otras.slice(0, MAX);

  const img = (url) => `/assets/images/blog/${url.split("/").filter(Boolean).pop()}.webp`;
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  aside.innerHTML = `
    <div class="aside-inner">
      <section class="aside-block aside-reading">
        <h2 class="aside-title">Siga leyendo</h2>
        <ul class="aside-posts">
          ${lista.map((p) => `
            <li>
              <a href="${p.url}" class="aside-post">
                <img src="${img(p.url)}" alt="" width="1200" height="630" loading="lazy" decoding="async" />
                <span>
                  <small>${esc(p.categoria)}</small>
                  ${esc(p.titulo)}
                </span>
              </a>
            </li>`).join("")}
        </ul>
        <a href="/blog/" class="blog-link">Ver todas las publicaciones</a>
      </section>

      <section class="aside-block">
        <h2 class="aside-title">Calculadoras gratuitas</h2>
        <ul class="aside-links">
          ${CALCULADORAS.map((c) => `<li><a href="${c.url}">${esc(c.titulo)}</a></li>`).join("")}
        </ul>
      </section>

      <section class="aside-block aside-promo">
        <p class="aside-promo-tag">Herramienta recomendada</p>
        <p class="aside-promo-title">ChasquiSol</p>
        <p>Todos los trámites SUNAT de sus empresas en un solo panel. <strong>50 % de descuento</strong> los 2 primeros meses.</p>
        <a href="/recursos/chasquisol/" class="btn btn-brand">Conocer ChasquiSol</a>
      </section>
    </div>`;
})();
