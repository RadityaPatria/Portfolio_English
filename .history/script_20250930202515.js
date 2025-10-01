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

  // Typing effect
  const elems = document.querySelectorAll(".typing[data-phrases]")
  const type = (el) => {
    const phrases = JSON.parse(el.getAttribute("data-phrases"))
    const speed = Number(el.getAttribute("data-speed") || 24)
    const backSpeed = Number(el.getAttribute("data-back-speed") || Math.max(16, speed - 6))
    const delay = Number(el.getAttribute("data-delay") || 600)
    const pause = Number(el.getAttribute("data-pause") || 1200)
    const loop = el.getAttribute("data-loop") === "true"
    let i = 0
    let j = 0
    let deleting = false

    const tick = () => {
      const current = phrases[i] || ""
      if (!deleting) {
        el.textContent = current.slice(0, j + 1)
        j++
        if (j === current.length) {
          if (loop || i < phrases.length - 1) {
            deleting = true
            setTimeout(tick, pause)
            return
          } else {
            // stop after final phrase if not looping
            return
          }
        }
        setTimeout(tick, speed)
      } else {
        el.textContent = current.slice(0, j - 1)
        j--
        if (j <= 0) {
          deleting = false
          i = (i + 1) % phrases.length
          setTimeout(tick, delay)
          return
        }
        setTimeout(tick, backSpeed)
      }
    }
    setTimeout(tick, delay)
  }
  elems.forEach(type)

  // 3D tilt for project cards
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
  const tiltCards = document.querySelectorAll(".project-card[data-tilt]")
  tiltCards.forEach((card) => {
    let rect = card.getBoundingClientRect()
    const onEnter = () => {
      rect = card.getBoundingClientRect()
      card.style.transition = "transform 160ms ease"
    }
    const onMove = (e) => {
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      const rotX = clamp((0.5 - y) * 10, -8, 8)
      const rotY = clamp((x - 0.5) * 12, -10, 10)
      card.style.setProperty("--mx", `${x * 100}%`)
      card.style.setProperty("--my", `${y * 100}%`)
      card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`
    }
    const onLeave = () => {
      card.style.transition = "transform 280ms ease"
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateZ(0)"
    }
    card.addEventListener("pointerenter", onEnter)
    card.addEventListener("pointermove", onMove)
    card.addEventListener("pointerleave", onLeave)
  })
})
