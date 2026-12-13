// ZVZ Consulting Group — Calculadora de gratificación
// Uso: coloca <div data-calc="gratificacion"></div> en cualquier página
// y carga este archivo con <script src="/assets/js/calc-gratificacion.js" defer></script>
// No envía ni guarda datos: todo se calcula en el navegador.

(() => {
  // ----------------------------------------------------------
  // PARÁMETROS LEGALES — actualizar aquí cuando cambien
  // RMV: remuneración mínima vital (la asignación familiar es el 10 %)
  // ----------------------------------------------------------
  const RMV = [
    { desde: "2026-10-01", monto: 1230, norma: "D.S. N.° 015-2026-TR" },
    { desde: "2025-01-01", monto: 1130, norma: "D.S. N.° 006-2024-TR" },
  ];
  const BONIF = { essalud: 0.09, eps: 0.0675 };
  const FACTOR_REGIMEN = { general: 1, pequena: 0.5, micro: 0 };

  const rmvEn = (fecha) => RMV.find((r) => fecha >= r.desde) || RMV[RMV.length - 1];
  const soles = (n) =>
    "S/ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const redondear = (n) => Math.round(n * 100) / 100;
  const pad = (n) => String(n).padStart(2, "0");

  // Periodos: el último pagado, el próximo y el siguiente
  const periodos = () => {
    const hoy = new Date();
    const y = hoy.getFullYear();
    const lista = [];
    for (const anio of [y - 1, y, y + 1]) {
      lista.push({ id: `${anio}-07`, anio, mes: "julio", nombre: `Julio ${anio} (Fiestas Patrias)`, inicio: 0, pago: `${anio}-07-15` });
      lista.push({ id: `${anio}-12`, anio, mes: "diciembre", nombre: `Diciembre ${anio} (Navidad)`, inicio: 6, pago: `${anio}-12-15` });
    }
    const hoyIso = `${y}-${pad(hoy.getMonth() + 1)}-${pad(hoy.getDate())}`;
    const proximo = lista.findIndex((p) => p.pago >= hoyIso);
    return { lista: lista.slice(Math.max(proximo - 1, 0), proximo + 2), defecto: lista[proximo].id };
  };

  // Meses calendario completos laborados en el semestre, entre la fecha
  // de ingreso y la fecha de cese (último día laborado), si la hay.
  const fecha = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return { y, m: m - 1, d, date: new Date(y, m - 1, d) };
  };
  const mesesCompletos = (periodo, ingresoIso, ceseIso) => {
    const semIni = periodo.inicio; // índice de mes (0 = enero, 6 = julio)
    const semFin = periodo.inicio + 5;
    const inicioSem = new Date(periodo.anio, semIni, 1);
    const finSem = new Date(periodo.anio, semFin + 1, 0);

    // Primer mes completo laborado
    const ing = fecha(ingresoIso);
    let primer;
    if (ing.date <= inicioSem) primer = semIni;
    else if (ing.date > finSem) return 0;
    else primer = ing.d === 1 ? ing.m : ing.m + 1;

    // Último mes completo laborado
    let ultimo = semFin;
    if (ceseIso) {
      const ces = fecha(ceseIso);
      if (ces.date < inicioSem) return 0;
      if (ces.date <= finSem) {
        const ultimoDiaMes = new Date(ces.y, ces.m + 1, 0).getDate();
        ultimo = ces.d === ultimoDiaMes ? ces.m : ces.m - 1;
      }
    }
    return Math.max(0, Math.min(6, ultimo - primer + 1));
  };

  const fechaLarga = (iso) => {
    const { y, m, d } = fecha(iso);
    const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return `${d} de ${meses[m]} de ${y}`;
  };

  let uid = 0;
  const plantilla = (id, p) => `
    <form class="calc-form" novalidate>
      <div class="calc-grid">
        <div class="calc-field">
          <label for="${id}-periodo">Gratificación</label>
          <select id="${id}-periodo" name="periodo">
            ${p.lista.map((x) => `<option value="${x.id}"${x.id === p.defecto ? " selected" : ""}>${x.nombre}</option>`).join("")}
          </select>
        </div>
        <div class="calc-field">
          <label for="${id}-regimen">Régimen laboral de la empresa</label>
          <select id="${id}-regimen" name="regimen">
            <option value="general">Régimen general</option>
            <option value="pequena">Pequeña empresa (REMYPE)</option>
            <option value="micro">Microempresa (REMYPE)</option>
          </select>
        </div>
        <div class="calc-field">
          <label for="${id}-sueldo">Sueldo básico mensual (S/)</label>
          <input id="${id}-sueldo" name="sueldo" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Ej.: 2500" required />
        </div>
        <div class="calc-field">
          <label for="${id}-variable">Promedio de comisiones u horas extras (S/) <span class="calc-opt">opcional</span></label>
          <input id="${id}-variable" name="variable" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00" aria-describedby="${id}-variable-ayuda" />
          <small id="${id}-variable-ayuda">Solo si las recibió en al menos 3 meses del semestre.</small>
        </div>
        <fieldset class="calc-field">
          <legend>¿Recibe asignación familiar?</legend>
          <div class="calc-options">
            <label><input type="radio" name="asignacion" value="no" checked /> No</label>
            <label><input type="radio" name="asignacion" value="si" /> Sí <span class="calc-hint" data-asig></span></label>
          </div>
        </fieldset>
        <fieldset class="calc-field">
          <legend>Seguro de salud</legend>
          <div class="calc-options">
            <label><input type="radio" name="seguro" value="essalud" checked /> EsSalud (9 %)</label>
            <label><input type="radio" name="seguro" value="eps" /> EPS (6.75 %)</label>
          </div>
        </fieldset>
        <div class="calc-field">
          <label for="${id}-ingreso">Fecha de ingreso a la empresa</label>
          <input id="${id}-ingreso" name="ingreso" type="date" required aria-describedby="${id}-ingreso-ayuda" />
          <small id="${id}-ingreso-ayuda">Primer día de trabajo según su contrato.</small>
        </div>
        <fieldset class="calc-field">
          <legend data-pregunta-cese>¿Seguirá laborando al 15 de diciembre?</legend>
          <div class="calc-options">
            <label><input type="radio" name="sigue" value="si" checked /> Sí</label>
            <label><input type="radio" name="sigue" value="no" /> No, cesó o cesará antes</label>
          </div>
          <div class="calc-ingreso" hidden>
            <label for="${id}-cese">Fecha de cese (último día laborado)</label>
            <input id="${id}-cese" name="cese" type="date" />
          </div>
        </fieldset>
      </div>
    </form>
    <div class="calc-result" aria-live="polite"></div>`;

  const iniciar = (root) => {
    const id = "calc-grati-" + ++uid;
    const p = periodos();
    root.innerHTML = plantilla(id, p);
    const form = root.querySelector("form");
    const out = root.querySelector(".calc-result");
    const ingresoBox = root.querySelector(".calc-ingreso");

    const calcular = () => {
      const f = new FormData(form);
      const periodo = p.lista.find((x) => x.id === f.get("periodo"));
      const rmv = rmvEn(periodo.pago);
      const asig = redondear(rmv.monto * 0.1);
      root.querySelector("[data-asig]").textContent = `(${soles(asig)})`;

      const sigue = f.get("sigue") === "si";
      ingresoBox.hidden = sigue;
      const finSemestre = periodo.inicio === 0 ? `30 de junio de ${periodo.anio}` : `31 de diciembre de ${periodo.anio}`;
      const finSemestreIso = periodo.inicio === 0 ? `${periodo.anio}-06-30` : `${periodo.anio}-12-31`;
      root.querySelector("[data-pregunta-cese]").textContent = `¿Seguirá laborando hasta el ${finSemestre}?`;

      const sueldo = parseFloat(f.get("sueldo")) || 0;
      const variable = parseFloat(f.get("variable")) || 0;
      const regimen = f.get("regimen");
      const seguro = f.get("seguro");

      if (regimen === "micro") {
        out.innerHTML = `<div class="calc-note"><strong>No corresponde gratificación.</strong> Los trabajadores de una microempresa inscrita en el REMYPE no tienen derecho a gratificaciones por Fiestas Patrias ni Navidad.</div>`;
        return;
      }
      if (sueldo <= 0) {
        out.innerHTML = `<p class="calc-empty">Ingrese el sueldo básico para ver el cálculo.</p>`;
        return;
      }
      const ingreso = f.get("ingreso");
      if (!ingreso) {
        out.innerHTML = `<p class="calc-empty">Indique su fecha de ingreso a la empresa.</p>`;
        return;
      }
      let cese = sigue ? "" : f.get("cese");
      if (!sigue && !cese) {
        out.innerHTML = `<p class="calc-empty">Indique la fecha de cese para calcular la gratificación trunca.</p>`;
        return;
      }
      if (cese && cese < ingreso) {
        out.innerHTML = `<p class="calc-empty">La fecha de cese no puede ser anterior a la fecha de ingreso.</p>`;
        return;
      }
      // Si el cese es al cierre del semestre o después, trabajó el semestre completo
      if (cese && cese >= finSemestreIso) cese = "";
      const trunca = Boolean(cese);

      const meses = mesesCompletos(periodo, ingreso, cese);
      if (meses === 0) {
        out.innerHTML = `<div class="calc-note"><strong>No corresponde gratificación en este periodo.</strong> Se requiere al menos un mes calendario completo laborado en el semestre (${periodo.inicio === 0 ? "enero a junio" : "julio a diciembre"} de ${periodo.anio}).</div>`;
        return;
      }

      const computable = redondear(sueldo + variable + (f.get("asignacion") === "si" ? asig : 0));
      const factor = FACTOR_REGIMEN[regimen];
      const grati = redondear(computable * factor * (meses / 6));
      const tasa = BONIF[seguro];
      const bonif = redondear(grati * tasa);
      const total = redondear(grati + bonif);
      const fechaLimite = `15 de ${periodo.mes} de ${periodo.anio}`;
      const nombreGrati = trunca ? "Gratificación trunca" : "Gratificación";

      const formula = [
        factor === 0.5 ? "media remuneración, pequeña empresa" : null,
        meses < 6 ? `${meses} de 6 meses` : null,
      ].filter(Boolean);

      out.innerHTML = `
        <table class="calc-table">
          <caption class="visually-hidden">Resultado del cálculo de gratificación</caption>
          <tbody>
            <tr><th scope="row">Remuneración computable</th><td>${soles(computable)}</td></tr>
            <tr><th scope="row">Meses computables</th><td>${meses} de 6</td></tr>
            <tr><th scope="row">${nombreGrati}${formula.length ? ` <small>(${formula.join(", ")})</small>` : ""}</th><td>${soles(grati)}</td></tr>
            <tr><th scope="row">Bonificación extraordinaria (${seguro === "eps" ? "6.75" : "9"} %)</th><td>${soles(bonif)}</td></tr>
          </tbody>
          <tfoot>
            <tr><th scope="row">Total a recibir</th><td>${soles(total)}</td></tr>
          </tfoot>
        </table>
        ${trunca
          ? `<div class="calc-note">Como el cese es el <strong>${fechaLarga(cese)}</strong>, antes del cierre del semestre (${finSemestre}), corresponde la <strong>gratificación trunca</strong>: solo se consideran los meses calendario completos laborados hasta el cese (${meses} de 6). Se paga junto con la liquidación de beneficios sociales.</div>`
          : `<p class="calc-deadline">Fecha límite de pago: <strong>${fechaLimite}</strong></p>`}
        <p class="calc-formula">
          ${factor === 1 && meses === 6
            ? `Por el semestre completo, la gratificación equivale a una remuneración computable (${soles(computable)})`
            : `Cálculo: ${soles(computable)}${factor === 0.5 ? " × 50 %" : ""}${meses < 6 ? ` × ${meses}/6` : ""} = ${soles(grati)}`}, más ${seguro === "eps" ? "6.75" : "9"} % de bonificación extraordinaria.
        </p>
        <p class="calc-disclaimer">
          Resultado referencial. No incluye la posible retención del impuesto a la renta de quinta categoría
          ni descuentos por inasistencias. Asignación familiar calculada con una RMV de ${soles(rmv.monto)} (${rmv.norma}).
        </p>
        <aside class="calc-cta">
          <p class="calc-cta-title">¿Tiene trabajadores en planilla?</p>
          <p>Calculamos las gratificaciones, la CTS y las boletas de pago de toda su empresa cada mes, y declaramos el PLAME a tiempo.</p>
          <a class="btn btn-brand" href="/#contact">Solicitar cotización</a>
        </aside>`;
    };

    form.addEventListener("input", calcular);
    form.addEventListener("change", calcular);
    form.addEventListener("submit", (e) => e.preventDefault());
    calcular();
  };

  document.querySelectorAll('[data-calc="gratificacion"]').forEach(iniciar);
})();
