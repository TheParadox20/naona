import './style.css'

/* ---------- Mobile menu ---------- */
const menuToggle = document.querySelector<HTMLButtonElement>('#menu-toggle')
const mobileMenu = document.querySelector<HTMLDivElement>('#mobile-menu')
const menuIcon = document.querySelector<SVGUseElement>('#menu-icon use')

function setMenu(open: boolean) {
  if (!menuToggle || !mobileMenu) return
  mobileMenu.classList.toggle('hidden', !open)
  menuToggle.setAttribute('aria-expanded', String(open))
  menuToggle.setAttribute('aria-label', open ? 'Funga menyu — Close menu' : 'Fungua menyu — Open menu')
  menuIcon?.setAttribute('href', open ? '#i-close' : '#i-menu')
}

menuToggle?.addEventListener('click', () => {
  setMenu(mobileMenu?.classList.contains('hidden') ?? false)
})
mobileMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)))

/* ---------- County tabs ----------
   Both panels are in the HTML and visible by default, so the site list still
   works with JavaScript off. Tab behaviour is layered on top here. */
const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.county-tab'))
const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-panel]'))
const countySelect = document.querySelector<HTMLSelectElement>('#county-select')

function selectCounty(county: string, focusTab = false) {
  tabs.forEach((tab) => {
    const active = tab.dataset.county === county
    tab.setAttribute('aria-selected', String(active))
    tab.tabIndex = active ? 0 : -1
    if (active && focusTab) tab.focus()
  })
  panels.forEach((panel) => {
    panel.classList.toggle('hidden', panel.dataset.panel !== county)
    // Only one panel shows at a time now, so they share the same top spacing.
    panel.classList.remove('mt-16')
    panel.classList.add('mt-12')
  })
  if (countySelect && countySelect.value !== county) countySelect.value = county
}

if (tabs.length && panels.length) {
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectCounty(tab.dataset.county ?? ''))
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      event.preventDefault()
      const step = event.key === 'ArrowRight' ? 1 : -1
      const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length]
      selectCounty(next.dataset.county ?? '', true)
    })
  })
  selectCounty(tabs[0].dataset.county ?? '')
}

/* ---------- Hero county finder ---------- */
document.querySelector<HTMLFormElement>('#finder')?.addEventListener('submit', (event) => {
  event.preventDefault()
  if (countySelect) selectCounty(countySelect.value)
  document.querySelector('#vituo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
})

/* ---------- Scroll reveals ---------- */
const revealTargets = document.querySelectorAll('.reveal, .reveal-stagger')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealTargets.forEach((el) => el.classList.add('is-visible'))
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  )
  revealTargets.forEach((el) => observer.observe(el))
}

/* ---------- Nav highlight ---------- */
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'))
const sections = navLinks
  .map((link) => document.querySelector<HTMLElement>(link.getAttribute('href') ?? ''))
  .filter((section): section is HTMLElement => Boolean(section))

if (sections.length && 'IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (!visible) return
      navLinks.forEach((link) => {
        link.setAttribute('aria-current', String(link.getAttribute('href') === `#${visible.target.id}`))
      })
    },
    { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.25, 0.5] },
  )
  sections.forEach((section) => navObserver.observe(section))
}

/* ---------- Footer year ---------- */
const year = document.querySelector('#year')
if (year) year.textContent = String(new Date().getFullYear())
