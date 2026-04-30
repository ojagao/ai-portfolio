<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'

const visible = ref(false)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollTop() {
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
}

function onScroll() {
  visible.value = window.scrollY > window.innerHeight * 0.6
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <Transition name="fade-up">
    <button
      v-if="visible"
      class="scroll-top"
      @click="scrollTop"
      data-cursor-hover
      aria-label="ページトップへ戻る"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7"
              stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
  </Transition>
</template>

<style scoped>
.scroll-top {
  position: fixed;
  bottom: 40px;
  right: 44px;
  z-index: 90;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(124, 106, 245, 0.15);
  border: 1px solid rgba(124, 106, 245, 0.4);
  color: var(--color-accent2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: none;
  backdrop-filter: blur(8px);
  transition: background 0.25s, border-color 0.25s, transform 0.2s, box-shadow 0.25s;
}

.scroll-top:hover {
  background: rgba(124, 106, 245, 0.3);
  border-color: var(--color-accent2);
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(124, 106, 245, 0.3);
}

.scroll-top:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 3px;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.fade-up-enter-from,
.fade-up-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
