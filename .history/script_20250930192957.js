;(() => {
  const qs = (s, el = document) => el.querySelector(s)
  const qsa = (s, el = document) => Array.from(el.querySelectorAll(s))

  // State
  const state = {
    theme: "light",
    links: [],
    observer: null,
    slideshow: { images: [], index: 0 },
  }

  // Utils
  const setTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme)
    localStorage.setItem("theme", theme)
    state.theme = theme
  }

  // Init Theme
  const saved = localStorage.getItem("theme")
  if (saved) setTheme(saved)

  // Header: Mobile menu
  const siteNav = qs("#siteNav")
  const menuToggle = qs("#menuToggle")
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const open = siteNav.classList.toggle("open")
      menuToggle.setAttribute("aria-expanded", String(open))
    })
  }

  // Theme toggle
  const themeToggle = qs("#themeToggle")
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      setTheme(state.theme === "light" ? "dark" : "light")
    })
  }

  // Smooth scroll
  qsa('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href")
      if (!id || id === "#") return
      const target = qs(id)
      if (!target) return
      e.preventDefault()
      const y = target.getBoundingClientRect().top + window.scrollY - 72 // offset for sticky header
      window.scrollTo({ top: y, behavior: "smooth" })
      // close menu on mobile
      siteNav.classList.remove("open")
      menuToggle?.setAttribute("aria-expanded", "false")
    })
  })

  // Scrollspy (active nav link)
  state.links = qsa(".site-nav .nav-link")
  const sections = state.links.map((a) => qs(a.getAttribute("href"))).filter(Boolean)

  const onIntersect = (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = "#" + entry.target.id
        state.links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id))
      }
    })
  }

  const spyObserver = new IntersectionObserver(onIntersect, {
    root: null,
    rootMargin: "-40% 0px -55% 0px",
    threshold: 0.01,
  })
  sections.forEach((sec) => spyObserver.observe(sec))

  // Reveal on scroll
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("revealed")
          obs.unobserve(e.target)
        }
      })
    },
    { threshold: 0.08 },
  )
  qsa("[data-reveal]").forEach((el) => revealObserver.observe(el))

  // Back to top
  const btt = qs("#backToTop")
  const toggleBtt = () => {
    if (window.scrollY > 480) btt.classList.add("show")
    else btt.classList.remove("show")
  }
  toggleBtt()
  window.addEventListener("scroll", toggleBtt)
  btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }))

  // Footer year
  const yearEl = qs("#year")
  if (yearEl) yearEl.textContent = new Date().getFullYear()

  // Contact: mailto compose
  const contactForm = qs("#contactForm")
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault()
      const data = new FormData(contactForm)
      const name = data.get("name")
      const email = data.get("email")
      const message = data.get("message")
      const subject = encodeURIComponent(`[Portofolio] Pesan dari ${name}`)
      const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${message}`)
      window.location.href = `mailto:email@contoh.com?subject=${subject}&body=${body}`
    })
  }

  // Lightbox slideshow
  const lightbox = qs("#lightbox")
  const imgEl = qs("#lightboxImg")
  const captionEl = qs("#lightboxCaption")
  const prevBtn = qs("#prevBtn")
  const nextBtn = qs("#nextBtn")
  const closeBtn = qs("#closeBtn")

  const openLightbox = (images, startIndex = 0, title = "") => {
    state.slideshow.images = images
    state.slideshow.index = startIndex
    const show = () => {
      const idx = state.slideshow.index
      imgEl.src = images[idx] || ""
      captionEl.textContent = title ? `${title} (${idx + 1}/${images.length})` : `${idx + 1}/${images.length}`
    }
    show()
    lightbox.classList.add("open")
    lightbox.setAttribute("aria-hidden", "false")
    document.body.style.overflow = "hidden"
  }

  const closeLightbox = () => {
    lightbox.classList.remove("open")
    lightbox.setAttribute("aria-hidden", "true")
    document.body.style.overflow = ""
    imgEl.src = ""
  }

  prevBtn.addEventListener("click", () => {
    const len = state.slideshow.images.length
    state.slideshow.index = (state.slideshow.index - 1 + len) % len
    imgEl.src = state.slideshow.images[state.slideshow.index]
    captionEl.textContent = `${state.slideshow.index + 1}/${len}`
  })
  nextBtn.addEventListener("click", () => {
    const len = state.slideshow.images.length
    state.slideshow.index = (state.slideshow.index + 1) % len
    imgEl.src = state.slideshow.images[state.slideshow.index]
    captionEl.textContent = `${state.slideshow.index + 1}/${len}`
  })
  closeBtn.addEventListener("click", closeLightbox)
  qs(".lightbox-backdrop").addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close")) closeLightbox()
  })
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return
    if (e.key === "Escape") closeLightbox()
    if (e.key === "ArrowLeft") prevBtn.click()
    if (e.key === "ArrowRight") nextBtn.click()
  })

  qsa(".btn-slideshow").forEach((btn) => {
    btn.addEventListener("click", () => {
      const list = (btn.getAttribute("data-images") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      const card = btn.closest(".card")
      const title = card ? card.querySelector(".card-title")?.textContent?.trim() || "" : ""
      if (list.length) openLightbox(list, 0, title)
    })
  })

  const progressEl = qs("#scrollProgress")
  const onScrollProgress = () => {
    const scrollTop = window.scrollY
    const docHeight = document.body.scrollHeight - window.innerHeight
    const progress = Math.max(0, Math.min(1, scrollTop / docHeight))
    progressEl.style.width = `${progress * 100}%`
  }
  onScrollProgress()
  window.addEventListener("scroll", onScrollProgress)

  const sectionEls = qsa("[data-section]")
  const getCurrentSectionIndex = () => {
    let idx = 0
    let minDist = Number.POSITIVE_INFINITY
    sectionEls.forEach((sec, i) => {
      const dist = Math.abs(sec.getBoundingClientRect().top - 72)
      if (dist < minDist) {
        minDist = dist
        idx = i
      }
    })
    return idx
  }
  const scrollToSectionIndex = (i) => {
    const target = sectionEls[Math.max(0, Math.min(sectionEls.length - 1, i))]
    if (!target) return
    const y = target.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top: y, behavior: "smooth" })
  }
  qs("#prevSection").addEventListener("click", () => {
    scrollToSectionIndex(getCurrentSectionIndex() - 1)
  })
  qs("#nextSection").addEventListener("click", () => {
    scrollToSectionIndex(getCurrentSectionIndex() + 1)
  })
  document.addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown", "j"].includes(e.key)) {
      e.preventDefault()
      scrollToSectionIndex(getCurrentSectionIndex() + 1)
    }
    if (["ArrowUp", "PageUp", "k"].includes(e.key)) {
      e.preventDefault()
      scrollToSectionIndex(getCurrentSectionIndex() - 1)
    }
  })

  const tiltEls = qsa(".tilt")
  tiltEls.forEach((el) => {
    const strength = Number(el.getAttribute("data-tilt-strength") || 8)
    const tgt = el.querySelector(".tilt-target") || el
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      const rx = (+py * strength).toFixed(2)
      const ry = (-px * strength).toFixed(2)
      el.classList.add("is-tilting")
      tgt.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`
    }
    const onLeave = () => {
      tgt.style.transform = ""
      el.classList.remove("is-tilting")
    }
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerleave", onLeave)
  })

  qsa(".btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const rect = btn.getBoundingClientRect()
      const span = document.createElement("span")
      const size = Math.max(rect.width, rect.height)
      span.className = "ripple"
      span.style.width = span.style.height = `${size}px`
      span.style.left = `${e.clientX - rect.left - size / 2}px`
      span.style.top = `${e.clientY - rect.top - size / 2}px`
      btn.appendChild(span)
      setTimeout(() => span.remove(), 650)
    })
  })

  const chips = qsa(".chip")
  const projects = qsa(".project")
  const applyFilter = (key) => {
    projects.forEach((card) => {
      if (key === "all") {
        card.style.display = ""
        return
      }
      const tags = (card.getAttribute("data-tags") || "").toLowerCase()
      card.style.display = tags.includes(key) ? "" : "none"
    })
  }
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"))
      chip.classList.add("active")
      chips.forEach((c) => c.setAttribute("aria-selected", String(c === chip)))
      applyFilter((chip.getAttribute("data-filter") || "all").toLowerCase())
    })
  })

  qsa(".collapsible-trigger").forEach((t) => {
    const container = t.closest(".collapsible")
    const item = t.closest(".timeline-item")
    const toggle = () => {
      const open = container.getAttribute("data-open") !== "true"
      container.setAttribute("data-open", String(open))
      t.setAttribute("aria-expanded", String(open))
      item.classList.toggle("open", open)
    }
    t.addEventListener("click", toggle)
    t.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        toggle()
      }
    })
  })
})()
