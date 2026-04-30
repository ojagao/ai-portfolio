<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'

const isScrolled = ref(false)
const menuOpen = ref(false)
const activeSection = ref('hero')
const navLinksRef = ref(null)
const pillStyle = ref({ left: '0px', width: '0px', opacity: 0 })

const navItems = [
  { id: 'hero',    label: 'Home',    ja: 'ホーム' },
  { id: 'career',  label: 'Career',  ja: 'キャリア' },
  { id: 'about',   label: 'About',   ja: '自己紹介' },
  { id: 'skills',  label: 'Skills',  ja: 'スキル' },
  { id: 'works',   label: 'Works',   ja: '制作物' },
  { id: 'contact', label: 'Contact', ja: 'お問い合わせ' },
]

// Lock body scroll when mobile drawer is open
watch(menuOpen, open => {
  document.body.style.overflow = open ? 'hidden' : ''
})

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
    menuOpen.value = false
  }
}

function updatePill(id) {
  nextTick(() => {
    const container = navLinksRef.value
    if (!container) return
    const btn = container.querySelector(`[data-nav-id="${id}"]`)
    if (!btn) return
    const containerRect = container.getBoundingClientRect()
    const btnRect = btn.getBoundingClientRect()
    pillStyle.value = {
      left: (btnRect.left - containerRect.left) + 'px',
      width: btnRect.width + 'px',
      opacity: 1,
    }
  })
}

function onScroll() {
  isScrolled.value = window.scrollY > 60

  const sections = navItems.map(item => document.getElementById(item.id)).filter(Boolean)
  const scrollY = window.scrollY + window.innerHeight * 0.35

  for (let i = sections.length - 1; i >= 0; i--) {
    if (sections[i].offsetTop <= scrollY) {
      const newId = navItems[i].id
      if (newId !== activeSection.value) {
        activeSection.value = newId
        updatePill(newId)
      }
      break
    }
  }
}

function onKeydown(e) {
  if (e.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    return
  }
  // Focus trap inside the mobile drawer
  if (e.key === 'Tab' && menuOpen.value && navLinksRef.value) {
    const focusable = navLinksRef.value.querySelectorAll(
      'button, [href], input, [tabindex]:not([tabindex="-1"])'
    )
    const first = focusable[0]
    const last  = focusable[focusable.length - 1]
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last?.focus() }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first?.focus() }
    }
  }
}

function onResize() {
  updatePill(activeSection.value)
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', onResize, { passive: true })
  // Initialize pill on first render
  nextTick(() => updatePill('hero'))
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', onResize)
  document.body.style.overflow = ''
})
</script>

<template>
  <header class="navbar" :class="{ scrolled: isScrolled, open: menuOpen }">
    <div class="nav-inner">
      <button class="logo" @click="scrollTo('hero')" data-cursor-hover aria-label="ページトップ — ASO.">
        <span class="logo-text">ASO<span class="accent">.</span></span>
      </button>

      <nav id="nav-drawer" class="nav-links" :class="{ open: menuOpen }" ref="navLinksRef" aria-label="メインナビゲーション">
        <!-- Sliding pill indicator (desktop only) -->
        <span class="nav-pill" :style="pillStyle" aria-hidden="true" />

        <button
          v-for="item in navItems"
          :key="item.id"
          class="nav-item"
          :class="{ active: activeSection === item.id }"
          :data-nav-id="item.id"
          :aria-current="activeSection === item.id ? 'page' : undefined"
          @click="scrollTo(item.id)"
          data-cursor-hover
        >
          <span class="nav-en">{{ item.label }}</span>
          <span class="nav-ja">{{ item.ja }}</span>
        </button>
      </nav>

      <button class="hamburger" :class="{ open: menuOpen }" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen" aria-controls="nav-drawer" aria-label="メニュー" data-cursor-hover>
        <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
      </button>
    </div>
  </header>

  <div class="nav-overlay" :class="{ open: menuOpen }" @click="menuOpen = false" aria-hidden="true" />
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding: 0 40px;
  transition: background 0.4s, backdrop-filter 0.4s, padding 0.3s;
}

.navbar.scrolled {
  background: rgba(6, 6, 15, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(124, 106, 245, 0.1);
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
  max-width: 1200px;
  margin: 0 auto;
}

.logo {
  background: none;
  border: none;
  cursor: none;
  padding: 0;
}

.logo-text {
  font-family: 'Space Mono', monospace;
  font-size: 1.4rem;
  font-weight: 700;
  color: white;
  letter-spacing: 0.05em;
  transition: color 0.25s;
}

.logo:hover .logo-text {
  color: var(--color-accent2);
}

.accent {
  color: var(--color-accent2);
}

.nav-links {
  display: flex;
  gap: 4px;
  position: relative;
}

/* Animated sliding pill */
.nav-pill {
  position: absolute;
  top: 0;
  bottom: 0;
  border-radius: 8px;
  background: rgba(124, 106, 245, 0.15);
  border: 1px solid rgba(124, 106, 245, 0.25);
  pointer-events: none;
  transition: left 0.35s cubic-bezier(0.34, 1.2, 0.64, 1), width 0.35s cubic-bezier(0.34, 1.2, 0.64, 1), opacity 0.3s;
  will-change: left, width;
  z-index: 0;
}

.nav-item {
  position: relative;
  z-index: 1;
  background: none;
  border: none;
  cursor: none;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  border-radius: 8px;
}

.nav-item:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 2px;
}

.logo:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 4px;
  border-radius: 4px;
}

.hamburger:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 4px;
  border-radius: 4px;
}

.nav-en {
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  transition: color 0.3s;
}

.nav-ja {
  font-size: 0.6rem;
  font-family: 'Noto Sans JP', sans-serif;
  color: transparent;
  transition: color 0.3s;
}

.nav-item:hover .nav-en,
.nav-item.active .nav-en {
  color: white;
}

.nav-item:hover .nav-ja,
.nav-item.active .nav-ja {
  color: var(--color-accent2);
}

.hamburger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: none;
  padding: 8px;
}

.hamburger span {
  display: block;
  width: 24px;
  height: 1.5px;
  background: var(--color-text);
  transition: transform 0.3s, opacity 0.3s;
  transform-origin: center;
}

.hamburger.open span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
.hamburger.open span:nth-child(2) { opacity: 0; }
.hamburger.open span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }

.nav-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 99;
  backdrop-filter: blur(4px);
}

/* Medium screens — 6 items need tighter spacing */
@media (max-width: 1024px) and (min-width: 769px) {
  .navbar { padding: 0 24px; }
  .nav-item { padding: 8px 10px; }
  .nav-en { font-size: 0.74rem; letter-spacing: 0.05em; }
  .nav-ja { font-size: 0.55rem; }
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 20px;
  }

  .hamburger { display: flex; }

  .nav-links {
    position: fixed;
    top: 0;
    right: -280px;
    bottom: 0;
    width: 280px;
    background: var(--color-bg2);
    border-left: 1px solid var(--color-border);
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    padding: 80px 40px;
    gap: 4px;
    transition: right 0.4s cubic-bezier(0.77, 0, 0.175, 1);
    z-index: 101;
  }

  .nav-links.open {
    right: 0;
  }

  .nav-pill { display: none; }

  .nav-item {
    align-items: flex-start;
    padding: 12px 0;
    border-radius: 0;
  }

  .nav-en { font-size: 1.1rem; }
  .nav-ja { font-size: 0.75rem; color: var(--color-text-muted); }
  .nav-item:hover .nav-ja,
  .nav-item.active .nav-ja { color: var(--color-accent2); }

  .nav-overlay.open { display: block; }
}
</style>
