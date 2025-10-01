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

// Typing animation for quote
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
        setTimeout(type, 1400)
        el.textContent = fullText
        return
      }
    } else {
      i--
      if (i <= 0) {
        forward = true
        i = 0
      }
    }
    el.textContent = fullText.slice(0, i)
    setTimeout(type, forward ? 35 : 18)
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
    { threshold: 0.15 },
  )
  items.forEach((item) => io.observe(item))
})()

// Carousel controls
;(function carousel() {
  const track = document.querySelector(".carousel-track")
  if (!track) return
  const prev = document.querySelector(".carousel-controls .prev")
  const next = document.querySelector(".carousel-controls .next")

  const updateButtons = () => {
    const maxScroll = track.scrollWidth - track.clientWidth - 2 // fudge factor for border
    prev?.setAttribute("disabled", track.scrollLeft <= 0 ? "true" : "false")
    next?.setAttribute("disabled", track.scrollLeft >= maxScroll ? "true" : "false")
  }

  prev?.addEventListener("click", () => {
    track.scrollBy({ left: -track.clientWidth * 0.9, behavior: "smooth" })
    setTimeout(updateButtons, 350)
  })
  next?.addEventListener("click", () => {
    track.scrollBy({ left: track.clientWidth * 0.9, behavior: "smooth" })
    setTimeout(updateButtons, 350)
  })
  track.addEventListener("scroll", updateButtons, { passive: true })
  updateButtons()
})()

// Hover tilt effect
;(function tiltCards() {
  const maxTilt = 8 // degrees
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
      card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`
    })
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg)"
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
