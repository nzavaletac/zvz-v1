// ZVZ Consulting Group — main.js

// Animaciones al hacer scroll
AOS.init({
  offset: 120,
  delay: 0,
  duration: 800,
  easing: "ease-out",
  once: true,
});

// Sombra del navbar al hacer scroll
const navbar = document.querySelector(".navbar");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 40);
});

// Cerrar el menú móvil al hacer clic en un enlace
document.querySelectorAll(".navbar-nav .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    const nav = document.getElementById("navbarNav");
    if (nav.classList.contains("show")) {
      bootstrap.Collapse.getInstance(nav).hide();
    }
  });
});

// Contadores animados (se activan al entrar en pantalla)
const counters = document.querySelectorAll(".count");
const animateCounter = (el) => {
  const target = +el.dataset.count;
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

if ("IntersectionObserver" in window && counters.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((c) => observer.observe(c));
} else {
  counters.forEach((c) => (c.textContent = c.dataset.count));
}

// Año dinámico en el footer
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ============================================================
// BLOG DINÁMICO — consume los últimos artículos de zvzgroup.blog
// (API REST de WordPress). Si la API no responde, se mantienen
// las tarjetas estáticas como respaldo.
// ============================================================
const BLOG_URL = "https://zvzgroup.blog";
const BLOG_API = BLOG_URL + "/wp-json/wp/v2/posts?_embed&per_page=3&orderby=date&order=desc";

const stripHtml = (html) => {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return (tmp.textContent || "").trim();
};

const truncate = (text, max = 130) =>
  text.length > max ? text.slice(0, max).replace(/\s+\S*$/, "") + "…" : text;

const getFeaturedImage = (post) => {
  const media = post._embedded && post._embedded["wp:featuredmedia"];
  if (media && media[0]) {
    // Imagen original: exactamente la misma que se muestra en el blog
    if (media[0].source_url) return media[0].source_url;
    const sizes = media[0].media_details && media[0].media_details.sizes;
    if (sizes) {
      const pick = sizes.full || sizes.large || sizes.medium_large || sizes.medium;
      if (pick) return pick.source_url;
    }
  }
  return null;
};

const getCategory = (post) => {
  const terms = post._embedded && post._embedded["wp:term"];
  if (terms && terms[0] && terms[0][0] && terms[0][0].name) return terms[0][0].name;
  return "Blog";
};

const buildBlogCard = (post, delay) => {
  const col = document.createElement("div");
  col.className = "col-md-4";
  col.setAttribute("data-aos", "fade-up");
  col.setAttribute("data-aos-delay", String(delay));

  const article = document.createElement("article");
  article.className = "blog-card image-zoom";

  const imgUrl = getFeaturedImage(post);
  if (imgUrl) {
    const linkImg = document.createElement("a");
    linkImg.href = post.link;
    linkImg.target = "_blank";
    linkImg.rel = "noopener";
    const wrapper = document.createElement("div");
    wrapper.className = "image-zoom-wrapper";
    const img = document.createElement("img");
    img.src = imgUrl;
    img.alt = stripHtml(post.title.rendered);
    img.className = "img-fluid";
    img.loading = "lazy";
    wrapper.appendChild(img);
    linkImg.appendChild(wrapper);
    article.appendChild(linkImg);
  }

  const body = document.createElement("div");
  body.className = "blog-card-body";

  const tag = document.createElement("span");
  tag.className = "blog-tag";
  tag.textContent = getCategory(post);

  const date = document.createElement("span");
  date.className = "blog-date";
  date.textContent = new Date(post.date).toLocaleDateString("es-PE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const title = document.createElement("h3");
  title.className = "h5 mt-2 mb-2";
  title.textContent = stripHtml(post.title.rendered);

  const excerpt = document.createElement("p");
  excerpt.textContent = truncate(stripHtml(post.excerpt.rendered));

  const readMore = document.createElement("a");
  readMore.href = post.link;
  readMore.target = "_blank";
  readMore.rel = "noopener";
  readMore.className = "blog-link";
  readMore.textContent = "Leer más →";

  body.append(tag, date, title, excerpt, readMore);
  article.appendChild(body);
  col.appendChild(article);
  return col;
};

const loadBlogPosts = async () => {
  const container = document.getElementById("blog-posts");
  if (!container) return;
  try {
    const res = await fetch(BLOG_API);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const posts = await res.json();
    if (!Array.isArray(posts) || posts.length === 0) return;
    container.innerHTML = "";
    posts.forEach((post, i) => container.appendChild(buildBlogCard(post, 100 + i * 100)));
    if (window.AOS) AOS.refresh();
  } catch (err) {
    // Si la API no responde, se mantienen las tarjetas estáticas
    console.warn("Blog: usando contenido de respaldo.", err);
  }
};

loadBlogPosts();


// Línea de títulos: crece desde el centro al entrar en pantalla
const lines = document.querySelectorAll(".section-title .line");
if ("IntersectionObserver" in window && lines.length) {
  const lineObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("line-visible");
          lineObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  lines.forEach((l) => lineObserver.observe(l));
} else {
  lines.forEach((l) => l.classList.add("line-visible"));
}


// Carrusel de clientes: duplicar la pista para un bucle continuo
const clientsTrack = document.getElementById("clients-track");
if (clientsTrack) {
  clientsTrack.innerHTML += clientsTrack.innerHTML;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    clientsTrack.style.animation = "none";
  }
}

// ============================================================
// FORMULARIO DE CONTACTO — envío sin salir de la página.
// Usa el endpoint AJAX de FormSubmit; si JS fallara, el form
// se envía normal y redirige a gracias.html (_next).
// ============================================================
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const textoOriginal = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Enviando…";

    // limpiar error previo
    const errPrevio = contactForm.querySelector(".form-error");
    if (errPrevio) errPrevio.remove();

    try {
      const res = await fetch("https://formsubmit.co/ajax/nzavaletac@zvzgroup.com", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(contactForm),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      await res.json();

      // Limpiar campos y confirmar discretamente bajo el formulario
      contactForm.reset();
      btn.disabled = false;
      btn.textContent = textoOriginal;

      const previo = contactForm.querySelector(".form-sent");
      if (previo) previo.remove();

      const ok = document.createElement("p");
      ok.className = "form-sent col-12";
      ok.innerHTML =
        '<i class="ri-checkbox-circle-fill"></i> ¡Solicitud enviada! Te contactaremos en menos de 24 horas.';
      contactForm.appendChild(ok);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = textoOriginal;
      const aviso = document.createElement("p");
      aviso.className = "form-error col-12";
      aviso.textContent =
        "No se pudo enviar el mensaje. Inténtalo de nuevo o escríbenos por WhatsApp.";
      btn.closest(".form-group").after(aviso);
    }
  });
}

// Botón "volver arriba": aparece tras bajar media pantalla larga
const backToTop = document.getElementById("back-to-top");
if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("visible", window.scrollY > 600);
  });
}
