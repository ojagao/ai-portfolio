<script setup>
import { ref, onMounted } from 'vue'
import gsap from 'gsap'

const emit      = defineEmits(['done'])
const visible   = ref(true)
const progress  = ref(0)
const leftRef   = ref(null)
const rightRef  = ref(null)
const innerRef  = ref(null)
const charsRef  = ref(null)

onMounted(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const tl = gsap.timeline()

  if (reducedMotion) {
    // Skip letter animation — show name immediately
    gsap.set(charsRef.value.querySelectorAll('.l-char'), { opacity: 1, y: 0, rotateX: 0 })
  } else {
    // Stagger each letter of "ASO." in
    tl.fromTo(charsRef.value.querySelectorAll('.l-char'),
      { opacity: 0, y: 12, rotateX: -40 },
      { opacity: 1, y: 0, rotateX: 0, duration: 0.45, stagger: 0.09, ease: 'power3.out' }
    )
  }

  // Count up 0 → 100
  tl.to({ val: 0 }, {
    val: 100,
    duration: reducedMotion ? 0.8 : 1.35,
    ease: 'power2.inOut',
    onUpdate: function () {
      progress.value = Math.round(this.targets()[0].val)
    },
  }, '-=0.1')
  // Fade inner content
  .to(innerRef.value, {
    scale: 0.92,
    opacity: 0,
    duration: reducedMotion ? 0.01 : 0.45,
    ease: 'power2.in',
  }, '-=0.10')
  // Split curtain: left panel slides left, right panel slides right
  .to(leftRef.value, {
    x: '-100%',
    duration: reducedMotion ? 0.01 : 0.70,
    ease: 'power3.inOut',
  }, '-=0.05')
  .to(rightRef.value, {
    x: '100%',
    duration: reducedMotion ? 0.01 : 0.70,
    ease: 'power3.inOut',
    onComplete: () => {
      visible.value = false
      emit('done')
    },
  }, '<')
})
</script>

<template>
  <div v-if="visible" class="loading-wrap" role="status" aria-live="polite" aria-label="読み込み中">
    <!-- Left curtain panel -->
    <div class="curtain curtain-left" ref="leftRef" />
    <!-- Right curtain panel -->
    <div class="curtain curtain-right" ref="rightRef" />

    <!-- Centered content sits above both panels -->
    <div class="loading-inner" ref="innerRef">
      <div class="loading-name" ref="charsRef">
        <span class="l-char">A</span><span class="l-char">S</span><span class="l-char">O</span><span class="l-char dot">.</span>
      </div>

      <div class="loading-bar-track" aria-hidden="true">
        <div class="loading-bar-fill" :style="{ width: progress + '%' }" />
      </div>

      <div class="loading-num" aria-hidden="true">
        {{ String(progress).padStart(3, '0') }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.loading-wrap {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

/* Two half-screen panels */
.curtain {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  background: var(--color-bg);
  will-change: transform;
}

.curtain-left  { left: 0; }
.curtain-right { right: 0; }

/* Subtle gradient edge where panels meet */
.curtain-left::after {
  content: '';
  position: absolute;
  right: 0; top: 0; bottom: 0;
  width: 2px;
  background: linear-gradient(180deg, transparent, var(--color-accent), transparent);
  opacity: 0.4;
}

.loading-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  will-change: transform, opacity;
}

.loading-name {
  font-family: 'Space Mono', monospace;
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  letter-spacing: 0.15em;
  perspective: 400px;
  display: flex;
  align-items: baseline;
}

.l-char {
  display: inline-block;
  opacity: 0;
  transform-origin: bottom center;
  will-change: transform, opacity;
}

.l-char.dot { color: var(--color-accent2); }

.loading-bar-track {
  width: 200px;
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 99px;
  overflow: hidden;
  position: relative;
}

.loading-bar-track::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
  animation: shimmer 1.8s ease-in-out infinite;
}

@keyframes shimmer {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

@media (prefers-reduced-motion: reduce) {
  .loading-bar-track::after { animation: none; }
}

.loading-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-accent), var(--color-accent2));
  border-radius: 99px;
  transition: width 0.04s linear;
  position: relative;
  z-index: 1;
}

.loading-num {
  font-family: 'Space Mono', monospace;
  font-size: 0.75rem;
  color: var(--color-text-muted);
  letter-spacing: 0.25em;
}
</style>
