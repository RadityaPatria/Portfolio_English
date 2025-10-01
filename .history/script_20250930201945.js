// Utility: on DOM ready
const ready = (fn) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn())

ready(() => {
  // Header scroll state
  const header = document.getElementById("site-header")
  const setHeaderState = () => {
    if (window.scrollY > 10) header.classList.add("scrolled")
    else header.classList.remove("scrolled")
  }
  setHeaderState()
  window.addEventListener("scroll", setHeaderState, { passive: true })

  // Mobile nav toggle
  const toggle = document.querySelector(".nav-toggle")
  const menu = document.getElementById("nav-menu")
  const toggleMenu = () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true"
    toggle.setAttribute("aria-expanded", String(!expanded))
    menu.style.display = expanded ? "none" : "block"
  }
  toggle.addEventListener("click", toggleMenu)
  // Close menu on link click (mobile)
  menu.querySelectorAll("a[data-nav]").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 900) {
        menu.style.display = "none"
        toggle.setAttribute("aria-expanded", "false")
      }
    })
  })

  // Active nav link highlighting
  const sections = ["home", "about", "resume", "projects", "reflections", "contact"].map((id) =>
    document.getElementById(id),
  )
  const navLinks = [...document.querySelectorAll("a[data-nav]")]
  const setActiveLink = () => {
    let current = "home"
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect()
      if (rect.top <= 120 && rect.bottom >= 120) current = sec.id
    })
    navLinks.forEach((a) => a.removeAttribute("aria-current"))
    const active = navLinks.find((a) => a.getAttribute("href") === `#${current}`)
    if (active) active.setAttribute("aria-current", "page")
  }
  setActiveLink()
  window.addEventListener("scroll", setActiveLink, { passive: true })

  // Reveal on scroll
  const revealEls = document.querySelectorAll(".reveal")
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in-view")
      })
    },
    { threshold: 0.1 },
  )
  revealEls.forEach((el) => io.observe(el))

  // Projects carousel controls
  const track = document.getElementById("projects-track")
  const prevBtn = document.querySelector("[data-prev]")
  const nextBtn = document.querySelector("[data-next]")

  const updateButtons = () => {
    // Determine if at start or end
    const maxScrollLeft = track.scrollWidth - track.clientWidth - 1 // fudge factor
    prevBtn.disabled = track.scrollLeft <= 0
    nextBtn.disabled = track.scrollLeft >= maxScrollLeft
  }
  updateButtons()

  const getCardWidth = () => {
    // Width of one auto column plus gap: approximate by first card width + computed gap
    const firstCard = track.querySelector(".project-card")
    if (!firstCard) return track.clientWidth * 0.9
    const style = window.getComputedStyle(track)
    const gap = Number.parseInt(style.columnGap || style.gap || "12", 10)
    return firstCard.clientWidth + gap
  }

  prevBtn.addEventListener("click", () => {
    track.scrollBy({ left: -getCardWidth(), behavior: "smooth" })
  })
  nextBtn.addEventListener("click", () => {
    track.scrollBy({ left: getCardWidth(), behavior: "smooth" })
  })
  track.addEventListener("scroll", updateButtons, { passive: true })
  window.addEventListener("resize", updateButtons)

  // Contact form validation
  const form = document.getElementById("contact-form")
  const status = form.querySelector(".form-status")

  const setError = (name, msg) => {
    const el = form.querySelector(`[data-error-for="${name}"]`)
    if (el) el.textContent = msg || ""
  }

  const validate = () => {
    let ok = true
    const name = form.name.value.trim()
    const email = form.email.value.trim()
    const message = form.message.value.trim()

    setError("name", "")
    setError("email", "")
    setError("message", "")
    status.textContent = ""

    if (!name) {
      setError("name", "Please enter your name.")
      ok = false
    }
    if (!email) {
      setError("email", "Please enter your email.")
      ok = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("email", "Please enter a valid email address.")
      ok = false
    }
    if (!message) {
      setError("message", "Please enter a message.")
      ok = false
    } else if (message.length < 10) {
      setError("message", "Message should be at least 10 characters.")
      ok = false
    }

    return ok
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault()
    if (!validate()) return

    // Simulate success (no backend)
    status.textContent = "Thanks! Your message has been received."
    form.reset()

    // Clear status after a while
    setTimeout(() => (status.textContent = ""), 5000)
  })

  // Footer year
  const year = document.getElementById("year")
  if (year) year.textContent = new Date().getFullYear()
})
