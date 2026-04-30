<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const progress = ref(0)

function onScroll() {
  const docH = document.documentElement.scrollHeight - window.innerHeight
  progress.value = docH > 0 ? (window.scrollY / docH) * 100 : 0
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div class="scroll-progress-wrap" aria-hidden="true">
    <div class="scroll-progress" :style="{ width: progress + '%' }" />
    <div class="scroll-progress-glow" :style="{ left: progress + '%' }" />
  </div>
</template>

<style scoped>
.scroll-progress-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 999;
  pointer-events: none;
}

.scroll-progress {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: linear-gradient(90deg, var(--color-accent), var(--color-accent2), var(--color-accent3));
  transition: width 0.08s linear;
}

.scroll-progress-glow {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 80px;
  height: 8px;
  background: radial-gradient(ellipse, rgba(167, 139, 250, 0.7) 0%, transparent 70%);
  filter: blur(4px);
  transition: left 0.08s linear;
  pointer-events: none;
}
</style>
