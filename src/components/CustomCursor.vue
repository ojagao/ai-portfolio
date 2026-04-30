<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const cursorX = ref(-100)
const cursorY = ref(-100)
const followerX = ref(-100)
const followerY = ref(-100)
const isHovering = ref(false)
const isClicking = ref(false)

let mouseX = -100
let mouseY = -100
let raf
// Throttle elementFromPoint: only run every N frames
let hoverCheckFrame = 0
const HOVER_CHECK_INTERVAL = 4

function lerp(a, b, t) { return a + (b - a) * t }

function tick() {
  cursorX.value = mouseX
  cursorY.value = mouseY
  followerX.value = lerp(followerX.value, mouseX, 0.12)
  followerY.value = lerp(followerY.value, mouseY, 0.12)

  // Throttle hover check to every 4 frames (~67ms at 60fps)
  if (++hoverCheckFrame >= HOVER_CHECK_INTERVAL) {
    hoverCheckFrame = 0
    const el = document.elementFromPoint(mouseX, mouseY)
    isHovering.value = !!(el && el.closest('a, button, [data-cursor-hover], input, textarea, label'))
  }

  raf = requestAnimationFrame(tick)
}

// Single mousemove handler
function onMouseMove(e) {
  mouseX = e.clientX
  mouseY = e.clientY
}

function onMouseDown() { isClicking.value = true }
function onMouseUp()   { isClicking.value = false }

onMounted(() => {
  window.addEventListener('mousemove', onMouseMove, { passive: true })
  window.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mouseup',   onMouseUp)
  raf = requestAnimationFrame(tick)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mousedown', onMouseDown)
  window.removeEventListener('mouseup',   onMouseUp)
  cancelAnimationFrame(raf)
})
</script>

<template>
  <div class="cursor-dot" :class="{ hover: isHovering }"
    :style="{ transform: `translate(${cursorX}px, ${cursorY}px) scale(${isClicking ? 0.5 : 1})` }"
    aria-hidden="true" />
  <div class="cursor-ring" :class="{ hover: isHovering, click: isClicking }"
    :style="{ transform: `translate(${followerX}px, ${followerY}px)` }"
    aria-hidden="true" />
</template>

<style scoped>
.cursor-dot,
.cursor-ring {
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 9999;
  border-radius: 50%;
  transform-origin: center;
  will-change: transform;
}

.cursor-dot {
  width: 6px;
  height: 6px;
  background: var(--color-accent2);
  margin-left: -3px;
  margin-top: -3px;
  transition: width 0.2s, height 0.2s, background 0.2s;
}

.cursor-dot.hover {
  width: 10px;
  height: 10px;
  margin-left: -5px;
  margin-top: -5px;
  background: white;
}

/* Hide custom cursor on touch/stylus devices */
@media (pointer: coarse) {
  .cursor-dot,
  .cursor-ring { display: none; }
}

.cursor-ring {
  width: 36px;
  height: 36px;
  border: 1.5px solid rgba(124, 106, 245, 0.6);
  margin-left: -18px;
  margin-top: -18px;
  transition: width 0.25s, height 0.25s, border-color 0.25s, opacity 0.25s;
}

.cursor-ring.hover {
  width: 52px;
  height: 52px;
  margin-left: -26px;
  margin-top: -26px;
  border-color: rgba(167, 139, 250, 0.8);
}

.cursor-ring.click {
  width: 28px;
  height: 28px;
  margin-left: -14px;
  margin-top: -14px;
}
</style>
