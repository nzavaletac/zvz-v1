// ZVZ Consulting Group — Calculadora de CTS
// Uso: <div data-calc="cts"></div> + <script src="/assets/js/calc-cts.js" defer></script>
// No envía ni guarda datos: todo se calcula en el navegador.

(() => {
  // ----------------------------------------------------------
  // PARÁMETROS LEGALES — actualizar aquí cuando cambien
  // ----------------------------------------------------------
  const RMV = [
    { desde: "2026-10-01", monto: 1230, norma: "D.S. N.° 015-2026-TR" },
    { desde: "2025-01-01", monto: 1130, norma: "D.S. N.° 006-2024-TR" },
  ];
  // Pequeña empresa: 15 remuneraciones diarias por año (la mitad del régimen general)
  const FACTOR_REGIMEN = { general: 1, pequena: 0.5, micro: 0 };
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  const rmvEn = (iso) => RMV.find((r) => iso >= r.desde) || RMV[RMV.length - 1];
  const soles = (n) =>
    "S/ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const redondear = (n) => Math.round(n * 100) / 100;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`; // m: 0-11
  const diasMes = (y, m) => new Date(y, m + 1, 0).getDate();
  const parse = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return { y, m: m - 1, d };
  };
  const fechaLarga = (s) => {
    const { y, m, d } = parse(s);
    return `${d} de ${MESES[m]} de ${y}`;
  };

  // Periodos de depósito:
  //  - Mayo AAAA: noviembre (AAAA-1) a abril AAAA
  //  - Noviembre AAAA: mayo a octubre AAAA
  const periodos = () => {
    const hoy = new Date();
    const y = hoy.getFullYear();
    const lista = [];
    for (const anio of [y - 1, y, y + 1]) {
      lista.push({
        id: `${anio}-05`, nombre: `Mayo ${anio}`, mesDeposito: "mayo", anio,
        ini: iso(anio - 1, 10, 1), fin: iso(anio, 3, 30), finTexto: `30 de abril de ${anio}`,
        rango: `nov. ${anio - 1} – abr. ${anio}`, deposito: iso(anio, 4, 15),
        grati: `diciembre ${anio - 1}`, gratiSem: { anio: anio - 1, inicio: 6 },
      });
      lista.push({
        id: `${anio}-11`, nombre: `Noviembre ${anio}`, mesDeposito: "noviembre", anio,
        ini: iso(anio, 4, 1), fin: iso(anio, 9, 31), finTexto: `31 de octubre de ${anio}`,
        rango: `may. – oct. ${anio}`, deposito: iso(anio, 10, 15),
        grati: `julio ${anio}`, gratiSem: { anio, inicio: 0 },
      });
    }
    const hoyIso = iso(y, hoy.getMonth(), hoy.getDate());
    const proximo = lista.findIndex((p) => p.deposito >= hoyIso);
    return { lista: lista.slice(Math.max(proximo - 1, 0), proximo + 2), defecto: lista[proximo].id };
  };

  // Tiempo computable (meses completos + días) entre dos fechas ISO, ambas inclusive
  const tiempo = (desde, hasta) => {
    if (hasta < desde) return { meses: 0, dias: 0 };
    const a = parse(desde);
    const b = parse(hasta);
    if (a.y === b.y && a.m === b.m) {
      const completo = a.d === 1 && b.d === diasMes(b.y, b.m);
      return completo ? { meses: 1, dias: 0 } : { meses: 0, dias: b.d - a.d + 1 };
    }
    let dias = 0;
    // primer mes
    let my = a.y, mm = a.m;
    if (a.d !== 1) {
      dias += diasMes(a.y, a.m) - a.d + 1;
      mm++; if (mm > 11) { mm = 0; my++; }
    }
    // último mes
    let ly = b.y, lm = b.m;
    if (b.d !== diasMes(b.y, b.m)) {
      dias += b.d;
      lm--; if (lm < 0) { lm = 11; ly--; }
    }
    let meses = (ly - my) * 12 + (lm - mm) + 1;
    if (meses < 0) meses = 0;
    meses += Math.floor(dias / 30);
    dias = dias % 30;
    return { meses, dias };
  };

  // Meses completos de la gratificación del semestre (para sugerir el 1/6)
  const mesesGrati = (sem, ingreso) => {
    const ini = iso(sem.anio, sem.inicio, 1);
    const fin = iso(sem.anio, sem.inicio + 5, diasMes(sem.anio, sem.inicio + 5));
    if (ingreso <= ini) return 6;
    if (ingreso > fin) return 0;
    const i = parse(ingreso);
    const primer = i.d === 1 ? i.m : i.m + 1;
    return Math.max(0, sem.inicio + 5 - primer + 1);
  };

  let uid = 0;
  const plantilla = (id, p) => `
    <form class="calc-form" novalidate>
      <div class="calc-grid">
        <div class="calc-field">
          <label for="${id}-periodo">Depósito de CTS</label>
          <select id="${id}-periodo" name="periodo">
            ${p.lista.map((x) => `<option value="${x.id}"${x.id === p.defecto ? " selected" : ""}>${x.nombre} (${x.rango})</option>`).join("")}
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
          <input id="${id}-sueldo" name="sueldo" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Ej.: 2500" />
        </div>
        <div class="calc-field">
          <label for="${id}-variable">Promedio de comisiones u horas extras (S/) <span class="calc-opt">opcional</span></label>
          <input id="${id}-variable" name="variable" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00" aria-describedby="${id}-variable-ayuda" />
          <small id="${id}-variable-ayuda">Solo si las recibió en al menos 3 meses del periodo.</small>
        </div>
        <fieldset class="calc-field">
          <legend>¿Recibe asignación familiar?</legend>
          <div class="calc-options">
            <label><input type="radio" name="asignacion" value="no" checked /> No</label>
            <label><input type="radio" name="asignacion" value="si" /> Sí <span class="calc-hint" data-asig></span></label>
          </div>
        </fieldset>
        <div class="calc-field">
          <label for="${id}-grati"><span data-grati-label>Gratificación recibida</span> (S/)</label>
          <input id="${id}-grati" name="grati" type="number" inputmode="decimal" min="0" step="0.01" aria-describedby="${id}-grati-ayuda" />
          <small id="${id}-grati-ayuda">Se completa sola; modifíquela si recibió un monto distinto. Sin bonificación extraordinaria.</small>
        </div>
        <div class="calc-field">
          <label for="${id}-ingreso">Fecha de ingreso a la empresa</label>
          <input id="${id}-ingreso" name="ingreso" type="date" aria-describedby="${id}-ingreso-ayuda" />
          <small id="${id}-ingreso-ayuda">Primer día de trabajo según su contrato.</small>
        </div>
        <fieldset class="calc-field">
          <legend data-pregunta-cese>¿Seguirá laborando hasta el cierre del periodo?</legend>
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
    const id = "calc-cts-" + ++uid;
    const p = periodos();
    // Periodo preseleccionado opcional: <div data-calc="cts" data-periodo="2026-11">
    if (root.dataset.periodo && p.lista.some((x) => x.id === root.dataset.periodo)) p.defecto = root.dataset.periodo;
    root.innerHTML = plantilla(id, p);
    const form = root.querySelector("form");
    const out = root.querySelector(".calc-result");
    const ceseBox = root.querySelector(".calc-ingreso");
    const gratiInput = form.elements.grati;
    let gratiEditada = false;
    gratiInput.addEventListener("input", () => (gratiEditada = gratiInput.value !== ""));

    const calcular = () => {
      const f = new FormData(form);
      const periodo = p.lista.find((x) => x.id === f.get("periodo"));
      const sigue = f.get("sigue") === "si";
      ceseBox.hidden = sigue;
      root.querySelector("[data-pregunta-cese]").textContent = `¿Seguirá laborando hasta el ${periodo.finTexto}?`;
      root.querySelector("[data-grati-label]").textContent = `Gratificación de ${periodo.grati}`;

      const regimen = f.get("regimen");
      const factor = FACTOR_REGIMEN[regimen];
      const sueldo = parseFloat(f.get("sueldo")) || 0;
      const variable = parseFloat(f.get("variable")) || 0;
      const ingreso = f.get("ingreso");
      let cese = sigue ? "" : f.get("cese");
      if (cese && cese >= periodo.fin) cese = "";
      const corte = cese || periodo.fin;

      const rmv = rmvEn(corte);
      const asig = redondear(rmv.monto * 0.1);
      root.querySelector("[data-asig]").textContent = `(${soles(asig)})`;
      const conAsig = f.get("asignacion") === "si" ? asig : 0;

      // Sugerir la gratificación del semestre (sueldo + asignación + variables)
      if (!gratiEditada) {
        const mg = ingreso ? mesesGrati(periodo.gratiSem, ingreso) : 6;
        const sugerida = sueldo > 0 ? redondear((sueldo + conAsig + variable) * Math.max(factor, 0) * (mg / 6)) : 0;
        gratiInput.value = sugerida ? sugerida.toFixed(2) : "";
      }
      const grati = parseFloat(gratiInput.value) || 0;

      if (regimen === "micro") {
        out.innerHTML = `<div class="calc-note"><strong>No corresponde CTS.</strong> Los trabajadores de una microempresa inscrita en el REMYPE no tienen derecho a la compensación por tiempo de servicios.</div>`;
        return;
      }
      if (sueldo <= 0) {
        out.innerHTML = `<p class="calc-empty">Ingrese el sueldo básico para ver el cálculo.</p>`;
        return;
      }
      if (!ingreso) {
        out.innerHTML = `<p class="calc-empty">Indique su fecha de ingreso a la empresa.</p>`;
        return;
      }
      if (!sigue && !f.get("cese")) {
        out.innerHTML = `<p class="calc-empty">Indique la fecha de cese para calcular la CTS trunca.</p>`;
        return;
      }
      if (cese && cese < ingreso) {
        out.innerHTML = `<p class="calc-empty">La fecha de cese no puede ser anterior a la fecha de ingreso.</p>`;
        return;
      }

      // Requisito: al menos un mes de servicio desde el ingreso
      const servicio = tiempo(ingreso, corte);
      if (servicio.meses < 1) {
        out.innerHTML = `<div class="calc-note"><strong>No corresponde CTS.</strong> La CTS se genera a partir del primer mes completo de servicios.</div>`;
        return;
      }

      const desde = ingreso > periodo.ini ? ingreso : periodo.ini;
      const t = tiempo(desde, corte);
      if (t.meses === 0 && t.dias === 0) {
        out.innerHTML = `<div class="calc-note"><strong>No corresponde CTS en este periodo</strong> (${periodo.rango}): no hay tiempo laborado dentro del periodo.</div>`;
        return;
      }

      const sextoGrati = redondear(grati / 6);
      const computable = redondear(sueldo + conAsig + variable + sextoGrati);
      // Se calcula con el valor exacto del sexto para evitar diferencias de un céntimo
      const base = (sueldo + conAsig + variable + grati / 6) * factor;
      const porMeses = redondear((base / 12) * t.meses);
      const porDias = redondear((base / 360) * t.dias);
      const total = redondear(porMeses + porDias);
      const trunca = Boolean(cese);
      const tiempoTexto = `${t.meses} ${t.meses === 1 ? "mes" : "meses"}${t.dias ? ` y ${t.dias} ${t.dias === 1 ? "día" : "días"}` : ""}`;

      out.innerHTML = `
        <table class="calc-table">
          <caption class="visually-hidden">Resultado del cálculo de CTS</caption>
          <tbody>
            <tr><th scope="row">Sueldo básico</th><td>${soles(sueldo)}</td></tr>
            ${conAsig ? `<tr><th scope="row">Asignación familiar</th><td>${soles(conAsig)}</td></tr>` : ""}
            ${variable ? `<tr><th scope="row">Promedio de remuneraciones variables</th><td>${soles(variable)}</td></tr>` : ""}
            <tr><th scope="row">1/6 de la gratificación de ${periodo.grati}</th><td>${soles(sextoGrati)}</td></tr>
            <tr><th scope="row"><strong>Remuneración computable</strong></th><td><strong>${soles(computable)}</strong></td></tr>
            <tr><th scope="row">Tiempo computable</th><td>${tiempoTexto}</td></tr>
            <tr><th scope="row">CTS por meses <small>(${factor === 0.5 ? "RC × 50 % ÷ 12" : "RC ÷ 12"} × ${t.meses})</small></th><td>${soles(porMeses)}</td></tr>
            ${t.dias ? `<tr><th scope="row">CTS por días <small>(${factor === 0.5 ? "RC × 50 % ÷ 360" : "RC ÷ 360"} × ${t.dias})</small></th><td>${soles(porDias)}</td></tr>` : ""}
          </tbody>
          <tfoot>
            <tr><th scope="row">${trunca ? "CTS trunca" : "CTS a depositar"}</th><td>${soles(total)}</td></tr>
          </tfoot>
        </table>
        ${trunca
          ? `<div class="calc-note">Como el cese es el <strong>${fechaLarga(cese)}</strong>, antes del cierre del periodo (${periodo.finTexto}), corresponde la <strong>CTS trunca</strong> por el tiempo laborado hasta el cese. Se deposita junto con la liquidación de beneficios sociales.</div>`
          : `<p class="calc-deadline">Fecha límite de depósito: <strong>15 de ${periodo.mesDeposito} de ${periodo.anio}</strong>, en la cuenta CTS del trabajador.</p>`}
        <p class="calc-disclaimer">
          Resultado referencial. No considera descuentos por inasistencias injustificadas.
          ${factor === 0.5 ? "En la pequeña empresa la CTS equivale a 15 remuneraciones diarias por año. " : ""}Asignación familiar calculada con una RMV de ${soles(rmv.monto)} (${rmv.norma}).
        </p>
        <aside class="calc-cta">
          <p class="calc-cta-title">¿Tiene trabajadores en planilla?</p>
          <p>Calculamos y gestionamos la CTS, las gratificaciones y las boletas de pago de toda su empresa, a tiempo y sin errores.</p>
          <a class="btn btn-brand" href="/#contact">Solicitar cotización</a>
        </aside>`;
    };

    form.addEventListener("input", calcular);
    form.addEventListener("change", calcular);
    form.addEventListener("submit", (e) => e.preventDefault());
    calcular();
  };

  document.querySelectorAll('[data-calc="cts"]').forEach(iniciar);
})();
