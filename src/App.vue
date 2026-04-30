<script setup>
import CustomCursor from './components/CustomCursor.vue'
import NavBar from './components/NavBar.vue'
import HeroSection from './components/HeroSection.vue'
import AboutSection from './components/AboutSection.vue'
import SkillsSection from './components/SkillsSection.vue'
import WorksSection from './components/WorksSection.vue'
import ContactSection from './components/ContactSection.vue'
import LoadingScreen from './components/LoadingScreen.vue'
import ScrollProgress from './components/ScrollProgress.vue'
import TimelineSection from './components/TimelineSection.vue'
import ScrollToTop from './components/ScrollToTop.vue'
import { ref } from 'vue'

const loaded = ref(false)

// Marquee items — duplicated for seamless loop
const marqueeItems = [
  'Vue 3', 'Nuxt', 'React', 'Next.js', 'TypeScript',
  'Ruby on Rails', 'NestJS', 'Hono', 'AWS Lambda',
  'S3', 'CloudFront', 'ECS', 'DynamoDB', 'Bedrock',
  'Three.js', 'GSAP', 'WebGL', 'Docker', 'GitHub Actions',
]
</script>

<template>
  <a href="#main-content" class="skip-link">メインコンテンツへスキップ</a>
  <LoadingScreen @done="loaded = true" />
  <CustomCursor />
  <ScrollProgress />
  <NavBar />

  <!-- Film grain overlay — cinematic texture on the whole page -->
  <div class="grain-overlay" aria-hidden="true" />

  <main id="main-content" tabindex="-1" :class="{ 'main-revealed': loaded }">
    <HeroSection />

    <TimelineSection />

    <!-- Marquee strip 1 -->
    <div class="marquee-strip" aria-hidden="true">
      <div class="marquee-track">
        <span v-for="(item, i) in [...marqueeItems, ...marqueeItems]" :key="`m1-${i}`" class="marquee-item">
          {{ item }}<span class="marquee-sep">◆</span>
        </span>
      </div>
    </div>

    <AboutSection />

    <div class="section-divider" aria-hidden="true">
      <div class="divider-line" />
      <span class="divider-diamond" />
      <div class="divider-line" />
    </div>

    <SkillsSection />

    <!-- Marquee strip 2 (reverse) -->
    <div class="marquee-strip" aria-hidden="true">
      <div class="marquee-track marquee-reverse">
        <span v-for="(item, i) in [...marqueeItems, ...marqueeItems]" :key="`m2-${i}`" class="marquee-item">
          {{ item }}<span class="marquee-sep">◆</span>
        </span>
      </div>
    </div>

    <WorksSection />

    <div class="section-divider" aria-hidden="true">
      <div class="divider-line" />
      <span class="divider-diamond" />
      <div class="divider-line" />
    </div>

    <ContactSection />
  </main>

  <ScrollToTop />
</template>

<style>
/* Skip-to-content link — visible only on keyboard focus */
.skip-link {
  position: fixed;
  top: -100%;
  left: 16px;
  z-index: 10000;
  padding: 10px 20px;
  background: var(--color-accent);
  color: #fff;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  border-radius: 0 0 8px 8px;
  text-decoration: none;
  transition: top 0.2s;
}
.skip-link:focus {
  top: 0;
}

/* Prevent content flash before LoadingScreen exits */
main {
  opacity: 0;
  transition: opacity 0.4s ease;
}
main.main-revealed {
  opacity: 1;
}

/* Film grain — SVG feTurbulence noise filter at low opacity */
.grain-overlay {
  position: fixed;
  inset: 0;
  z-index: 9998;
  pointer-events: none;
  opacity: 0.028;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  background-size: 256px 256px;
  mix-blend-mode: overlay;
  animation: grainShift 0.12s steps(1) infinite;
}

@keyframes grainShift {
  0%   { background-position:   0%   0%; }
  20%  { background-position:  30%  40%; }
  40%  { background-position: -20%  60%; }
  60%  { background-position:  50% -30%; }
  80%  { background-position: -40%  20%; }
  100% { background-position:  10%  80%; }
}

@media (prefers-reduced-motion: reduce) {
  .grain-overlay { animation: none; }
  .divider-diamond { animation: none; }
}

.marquee-reverse {
  animation-direction: reverse !important;
}

.section-divider {
  display: flex;
  align-items: center;
  gap: 16px;
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 80px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(124, 106, 245, 0.2), transparent);
}

.divider-diamond {
  width: 6px;
  height: 6px;
  background: var(--color-accent);
  transform: rotate(45deg);
  flex-shrink: 0;
  opacity: 0.5;
  animation: diamondPulse 3s ease-in-out infinite;
}

@keyframes diamondPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(124, 106, 245, 0); opacity: 0.5; }
  50%       { box-shadow: 0 0 8px 3px rgba(124, 106, 245, 0.35); opacity: 0.9; }
}

@media (max-width: 768px) {
  .section-divider {
    padding: 0 32px;
  }
}
</style>
