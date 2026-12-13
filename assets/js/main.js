// ZVZ Consulting Group — main.js
// Sin dependencias externas: no hay librerías que puedan fallar al cargar.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasIO = "IntersectionObserver" in window;

// Ejecuta `fn` una vez cuando cada elemento entra en pantalla
const onVisible = (elements, fn, threshold = 0.15) => {
  if (!elements.length) return;
  if (!hasIO) {
    elements.forEach(fn);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fn(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold, rootMargin: "0px 0px -60px 0px" }
  );
  elements.forEach((el) => io.observe(el));
};

// ------------------------------------------------------------
// Animaciones al hacer scroll (reemplaza a la librería AOS)
// ------------------------------------------------------------
const revealEls = document.querySelectorAll("[data-aos]");
revealEls.forEach((el) => {
  const delay = el.dataset.aosDelay;
  if (delay) el.style.transitionDelay = delay + "ms";
});
onVisible([...revealEls], (el) => el.classList.add("aos-animate"), 0.1);

// ------------------------------------------------------------
// Navbar: sombra al hacer scroll y botón "volver arriba"
// ------------------------------------------------------------
const navbar = document.querySelector(".navbar");
const backToTop = document.getElementById("back-to-top");
let ticking = false;
window.addEventListener(
  "scroll",
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      navbar.classList.toggle("scrolled", y > 40);
      if (backToTop) backToTop.classList.toggle("visible", y > 600);
      ticking = false;
    });
  },
  { passive: true }
);

// ------------------------------------------------------------
// Menú móvil (reemplaza al JS de Bootstrap)
// ------------------------------------------------------------
const toggler = document.querySelector(".navbar-toggler");
const navMenu = document.getElementById("navbarNav");
if (toggler && navMenu) {
  const setMenu = (open) => {
    navMenu.classList.toggle("show", open);
    toggler.setAttribute("aria-expanded", String(open));
    toggler.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
  };
  toggler.addEventListener("click", () => setMenu(!navMenu.classList.contains("show")));
  navMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu.classList.contains("show")) {
      setMenu(false);
      toggler.focus();
    }
  });
}

// ------------------------------------------------------------
// Resaltar la sección activa en el menú
// ------------------------------------------------------------
const navLinks = document.querySelectorAll('.navbar-nav .nav-link[href^="#"]');
if (navLinks.length) {
  const linkFor = new Map();
  navLinks.forEach((l) => {
    const section = document.querySelector(l.getAttribute("href"));
    if (section) linkFor.set(section, l);
  });
  // Todas las secciones de la página; las que no tienen enlace (blog,
  // preguntas frecuentes) no resaltan ninguno.
  const sections = [...document.querySelectorAll("main section[id]")];
  let actual = null;
  const marcar = () => {
    const linea = window.innerHeight * 0.4;
    const finPagina = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let visible = null;
    if (finPagina) visible = sections[sections.length - 1];
    else for (const sec of sections) if (sec.getBoundingClientRect().top <= linea) visible = sec;
    const link = visible ? linkFor.get(visible) || null : null;
    if (link === actual) return;
    navLinks.forEach((l) => {
      l.classList.remove("active");
      l.removeAttribute("aria-current");
    });
    if (link) {
      link.classList.add("active");
      link.setAttribute("aria-current", "true");
    }
    actual = link;
  };
  window.addEventListener("scroll", marcar, { passive: true });
  window.addEventListener("resize", marcar);
  marcar();
}

// ------------------------------------------------------------
// Contadores animados (el HTML ya trae el número final)
// ------------------------------------------------------------
const animateCounter = (el) => {
  const target = +el.dataset.count;
  if (reduceMotion) return;
  const duration = 1800;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
onVisible([...document.querySelectorAll(".count")], animateCounter, 0.6);

// Línea de títulos: crece desde el centro al entrar en pantalla
onVisible([...document.querySelectorAll(".section-title .line")], (l) => l.classList.add("line-visible"), 0.5);

// Año dinámico en el footer
document.querySelectorAll(".js-year").forEach((el) => (el.textContent = new Date().getFullYear()));

// ------------------------------------------------------------
// Carrusel de clientes: duplicar la pista para un bucle continuo.
// La copia se oculta a lectores de pantalla para no leer cada logo dos veces.
// ------------------------------------------------------------
const clientsTrack = document.getElementById("clients-track");
if (clientsTrack && !reduceMotion) {
  [...clientsTrack.children].forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("img").forEach((img) => (img.alt = ""));
    clientsTrack.appendChild(clone);
  });
  clientsTrack.classList.add("is-animated");
}

// ------------------------------------------------------------
// FORMULARIO DE CONTACTO — envío sin salir de la página.
// Si JS fallara, el form se envía normal y redirige a gracias.html (_next).
// ------------------------------------------------------------
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const status = document.getElementById("form-status");
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const textoOriginal = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Enviando…";
    status.className = "col-12";
    status.textContent = "";

    try {
      const res = await fetch("https://formsubmit.co/ajax/nzavaletac@zvzgroup.com", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(contactForm),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      await res.json();

      contactForm.reset();
      status.className = "col-12 form-sent";
      status.innerHTML =
        '<i class="ri-checkbox-circle-fill" aria-hidden="true"></i> ¡Solicitud enviada! Te contactaremos en menos de 24 horas.';
    } catch (err) {
      status.className = "col-12 form-error";
      status.textContent = "No se pudo enviar el mensaje. Inténtalo de nuevo o escríbenos por WhatsApp.";
    } finally {
      btn.disabled = false;
      btn.textContent = textoOriginal;
    }
  });
}

// ------------------------------------------------------------
// Blog: filtro por categoría (también funciona con /blog/?categoria=laboral)
// ------------------------------------------------------------
const blogList = document.getElementById("blog-list");
const filterButtons = document.querySelectorAll("[data-filtro]");
if (blogList && filterButtons.length) {
  const items = [...blogList.querySelectorAll("[data-categoria]")];
  const empty = document.getElementById("blog-empty");
  const aplicar = (cat, actualizarUrl) => {
    if (![...filterButtons].some((b) => b.dataset.filtro === cat)) cat = "todas";
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtro === cat)));
    let visibles = 0;
    items.forEach((el) => {
      const ok = cat === "todas" || el.dataset.categoria === cat;
      el.hidden = !ok;
      if (ok) visibles++;
    });
    if (empty) empty.hidden = visibles > 0;
    if (actualizarUrl) {
      const url = cat === "todas" ? location.pathname : location.pathname + "?categoria=" + cat;
      history.replaceState(null, "", url);
    }
  };
  filterButtons.forEach((b) => b.addEventListener("click", () => aplicar(b.dataset.filtro, true)));
  aplicar(new URLSearchParams(location.search).get("categoria") || "todas", false);
}
