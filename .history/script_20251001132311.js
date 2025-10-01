// Utility: Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href")
    if (!href || href === "#") return
    const target = document.querySelector(href)
    if (!target) return
    e.preventDefault()
    target.scrollIntoView({ behavior: "smooth", block: "start" })
    // close mobile nav if open
    const list = document.querySelector(".nav-list")
    if (list?.classList.contains("open")) {
      list.classList.remove("open")
      navToggle?.setAttribute("aria-expanded", "false")
    }
  })
})

// Mobile nav toggle
const navToggle = document.querySelector(".nav-toggle")
navToggle?.addEventListener("click", () => {
  const list = document.querySelector(".nav-list")
  const expanded = navToggle.getAttribute("aria-expanded") === "true"
  navToggle.setAttribute("aria-expanded", String(!expanded))
  list?.classList.toggle("open")
})

// Typing animation for quote (diperbaiki agar loop lebih smooth)
;(function runTyping() {
  const el = document.querySelector(".typing")
  if (!el) return
  const fullText = el.getAttribute("data-text") || ""
  let i = 0
  let forward = true

  const type = () => {
    if (forward) {
      i++
      if (i >= fullText.length) {
        forward = false
        setTimeout(type, 2000) // Pause lebih lama sebelum backspace
        el.textContent = fullText
        return
      }
    } else {
      i--
      if (i <= 0) {
        forward = true
        setTimeout(type, 1000) // Pause sebelum ketik ulang
        return
      }
    }
    el.textContent = fullText.slice(0, i) + (forward ? '|' : '') // Tambah cursor blink
    setTimeout(type, forward ? 40 : 20)
  }
  type()
})()

// Reveal on scroll
;(function revealOnScroll() {
  const items = document.querySelectorAll(".reveal")
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible")
          io.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.2 }, // Threshold lebih tinggi untuk animasi lebih awal
  )
  items.forEach((item) => io.observe(item))
})()

// Staggered section animations
;(function staggerObserver() {
  const groups = document.querySelectorAll(".stagger")
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in")
          io.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.2 },
  )
  groups.forEach((g) => io.observe(g))
})()

// Lightbox for reflection gallery (tambah keyboard navigation)
;(function lightbox() {
  const overlay = document.querySelector(".lightbox")
  const img = overlay?.querySelector(".lightbox-img")
  const cap = overlay?.querySelector(".lightbox-cap")
  const closeBtn = overlay?.querySelector(".lightbox-close")

  const open = (src, caption) => {
    if (!overlay || !img) return
    img.setAttribute("src", src)
    cap && (cap.textContent = caption || "")
    overlay.classList.add("open")
    overlay.setAttribute("aria-hidden", "false")
    document.body.style.overflow = 'hidden' // Prevent scroll
  }
  const close = () => {
    if (!overlay) return
    overlay.classList.remove("open")
    overlay.setAttribute("aria-hidden", "true")
    document.body.style.overflow = '' // Restore scroll
  }

  document.querySelectorAll("[data-lightbox]").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const src = thumb.getAttribute("src") || ""
      const caption = thumb.closest("figure")?.querySelector("figcaption")?.textContent?.trim() || ""
      open(src, caption)
    })
  })
  closeBtn?.addEventListener("click", close)
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) close()
  })
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close()
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      // Bisa tambah navigasi antar gambar jika ada multiple, tapi skip dulu
    }
  })
})()

// Section-level transitions
;(function sectionTransitions() {
  const sections = document.querySelectorAll(".fade-section")
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in")
          io.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.2 },
  )
  sections.forEach((s) => io.observe(s))
})()

// Hover tilt effect (diperkuat sedikit)
;(function tiltCards() {
  const maxTilt = 6 // degrees lebih besar untuk efek lebih menarik
  const cards = document.querySelectorAll(".tilt")
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / (rect.width / 2)
      const dy = (e.clientY - cy) / (rect.height / 2)
      const rx = (-dy * maxTilt).toFixed(2)
      const ry = (dx * maxTilt).toFixed(2)
      card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`
    })
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)"
    })
  })
})()

// Contact form validation
;(function contactForm() {
  const form = document.getElementById("contactForm")
  const status = document.querySelector(".form-status")

  const validators = {
    name: (v) => v.trim().length >= 2 || "Please enter your name.",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Please enter a valid email.",
    message: (v) => v.trim().length >= 10 || "Please write a longer message (10+ characters).",
  }

  const setError = (input, message) => {
    const small = input.closest("label")?.querySelector(".error")
    if (small) small.textContent = message || ""
    input.setAttribute("aria-invalid", message ? "true" : "false")
  }

  form?.addEventListener("input", (e) => {
    const t = e.target
    if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) return
    const name = t.name
    const val = t.value
    if (validators[name]) {
      const ok = validators[name](val)
      setError(t, typeof ok === "string" ? ok : "")
    }
  })

  form?.addEventListener("submit", (e) => {
    e.preventDefault()
    let valid = true
    const formData = new FormData(form)
    for (const [key, val] of formData.entries()) {
      const input = form.querySelector(`[name="${key}"]`)
      if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) continue
      const check = validators[key]?.(String(val))
      if (check !== true) {
        valid = false
        setError(input, typeof check === "string" ? check : "Invalid field.")
      } else {
        setError(input, "")
      }
    }
    if (!valid) {
      status && (status.textContent = "Please fix the errors above.")
      return
    }
    status &&
      (status.textContent =
        "Thanks! Your message has been validated locally. You can wire this up to your preferred backend or email service.")
    form.reset()
    // Clear inline errors after successful "submit"
    form.querySelectorAll(".error").forEach((e) => (e.textContent = ""))
  })
})()

// Footer year
document.getElementById("year").textContent = String(new Date().getFullYear())

// Hero Parallax (diperhalus)
;(function heroParallax() {
  const hero = document.querySelector(".hero")
  if (!hero) return
  const grid = hero.querySelector(".bg-grid")
  const aurora = hero.querySelector(".bg-accent-aurora")
  if (!grid && !aurora) return

  // Normalize x,y to [-1, 1] within hero bounds
  const calc = (e) => {
    const r = hero.getBoundingClientRect()
    const x = ((e.clientX ?? r.left + r.width / 2) - (r.left + r.width / 2)) / (r.width / 2)
    const y = ((e.clientY ?? r.top + r.height / 2) - (r.top + r.height / 2)) / (r.height / 2)
    return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) }
  }

  const move = (x, y) => {
    if (grid) grid.style.transform = `translate(${(-x * 10).toFixed(1)}px, ${(-y * 10).toFixed(1)}px)`
    if (aurora) aurora.style.transform = `translate(${(x * 12).toFixed(1)}px, ${(y * 12).toFixed(1)}px)`
  }

  const onMove = (e) => {
    const { x, y } = calc(e)
    move(x, y)
  }
  const onLeave = () => move(0, 0)

  hero.addEventListener("mousemove", onMove)
  hero.addEventListener("mouseleave", onLeave)
})()

// Fitur Baru: Dark Mode Toggle
const toggleButton = document.getElementById('dark-mode-toggle');
toggleButton.addEventListener('click', () => {
  document.body.classList.toggle('light-mode');
  toggleButton.textContent = document.body.classList.contains('light-mode') ? 'Toggle Dark Mode' : 'Toggle Light Mode';
});

// Fitur Baru: Back to Top Button
const backToTop = document.getElementById('back-to-top');
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Fitur Baru: Hero Portrait Click Animation
const heroPortrait = document.getElementById('hero-portrait');
heroPortrait?.addEventListener('click', () => {
  heroPortrait.classList.add('clicked');
  setTimeout(() => {
    heroPortrait.classList.remove('clicked');
  }, 500);
});

// Download CV with Confirmation
const downloadCvBtn = document.getElementById('download-cv');
downloadCvBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  if (confirm('Do you want to download the CV?')) {
    window.location.href = 'assets/cv.pdf';
  }
});

// Ripple Effect for Buttons
document.querySelectorAll('.ripple-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const ripple = document.createElement('span');
    ripple.classList.add('ripple');
    const x = e.clientX - btn.getBoundingClientRect().left;
    const y = e.clientY - btn.getBoundingClientRect().top;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    btn.appendChild(ripple);
    setTimeout(() => {
      ripple.remove();
    }, 600);
  });
});