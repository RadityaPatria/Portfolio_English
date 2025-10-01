// Tema: set dari localStorage
(function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "dark") document.documentElement.setAttribute("data-theme", "dark");
})();

const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));

/* Smooth scroll + Scrollspy */
(function navEnhance() {
  const links = $$(".nav-link");
  links.forEach(a => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const id = a.getAttribute("href");
      const target = $(id);
      if (!target) return;
      const y = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: "smooth" });
      // tutup menu mobile
      $("#nav-list")?.classList.remove("open");
      $(".nav-toggle")?.setAttribute("aria-expanded", "false");
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = `#${entry.target.id}`;
      const link = links.find(a => a.getAttribute("href") === id);
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove("active"));
        link?.classList.add("active");
      }
    });
  }, { rootMargin: "-50% 0px -40% 0px", threshold: 0.01 });

  ["home","about","resume","projects","reflections","contact"].forEach(id => {
    const sec = document.getElementById(id);
    if (sec) observer.observe(sec);
  });
})();

/* Mobile nav toggle */
(function mobileNav() {
  const toggle = $(".nav-toggle");
  const list = $("#nav-list");
  if (!toggle || !list) return;
  toggle.addEventListener("click", () => {
    const open = list.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
})();

/* Theme toggle */
$("#theme-toggle")?.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const next = isDark ? "light" : "dark";
  if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  localStorage.setItem("theme", next);
});

/* Reveal on scroll */
(function revealOnScroll() {
  const els = $$(".reveal");
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

/* Back to top */
(function backToTop() {
  const btn = $("#back-to-top");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    const scrolled = window.scrollY > 600;
    btn.classList.toggle("show", scrolled);
  });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();

/* Footer year */
$("#year").textContent = new Date().getFullYear();

/* Modal & Carousel Proyek */
(function projectModal() {
  const modal = $("#project-modal");
  const img = $("#modal-image");
  const title = $("#modal-title");
  const desc = $("#modal-desc");
  const dotsWrap = $("#modal-dots");
  const closeBtn = $(".modal-close");

  let pictures = [];
  let idx = 0;

  function renderDots() {
    dotsWrap.innerHTML = "";
    pictures.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-selected", String(i === idx));
      b.setAttribute("aria-label", `Slide ${i+1}`);
      b.addEventListener("click", () => go(i));
      dotsWrap.appendChild(b);
    });
  }

  function go(newIndex) {
    if (!pictures.length) return;
    idx = (newIndex + pictures.length) % pictures.length;
    img.src = pictures[idx];
    img.onerror = () => {
      img.onerror = null;
      img.src = `https://picsum.photos/seed/fallback${idx}/1000/700`;
    };
    renderDots();
  }

  $$(".open-project").forEach(btn => {
    btn.addEventListener("click", () => {
      const data = btn.getAttribute("data-images") || "[]";
      try { pictures = JSON.parse(data); } catch { pictures = []; }
      title.textContent = btn.getAttribute("data-title") || "Detail Proyek";
      desc.textContent = btn.getAttribute("data-desc") || "";
      go(0);
      if (typeof modal.showModal === "function") modal.showModal();
      else modal.setAttribute("open", "true");
      img.focus();
    });
  });

  $(".carousel-btn.prev")?.addEventListener("click", () => go(idx - 1));
  $(".carousel-btn.next")?.addEventListener("click", () => go(idx + 1));

  function close() {
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
  }
  closeBtn?.addEventListener("click", close);
  modal?.addEventListener("click", (e) => { if (e.target === modal) close(); });
  window.addEventListener("keydown", (e) => {
    if (!modal.open) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") go(idx + 1);
    if (e.key === "ArrowLeft") go(idx - 1);
  });
})();

/* Form Contact via mailto */
$("#contact-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const name = fd.get("name"); const email = fd.get("email"); const message = fd.get("message");
  const subject = encodeURIComponent(`[Portofolio] Pesan dari ${name}`);
  const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${message}`);
  window.location.href = `mailto:email@contoh.com?subject=${subject}&body=${body}`;
});