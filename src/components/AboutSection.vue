<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'
import { Rocket, Music, Zap, MapPin } from 'lucide-vue-next'

const sectionRef = ref(null)
const inView = ref(false)
const expCounts = ref([0, 0, 0])
const expTargets = [4, 2, 2]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const info = [
  { label: '氏名', value: '麻生 大翔 (Aso Hiroto)' },
  { label: '生年月日', value: '2000年12月6日' },
  { label: '出身地', value: '北海道' },
  { label: '現住所', value: '北海道札幌市' },
  { label: 'Frontend', value: '4年' },
  { label: 'Backend', value: '2年' },
  { label: 'AWS Infra', value: '2年' },
  { label: 'E-mail', value: 'ahiroto1234@gmail.com', href: 'mailto:ahiroto1234@gmail.com' },
]

const achievements = [
  {
    icon: Rocket,
    title: 'プロダクト開発 → PDM',
    desc: '社内ツールの開発から始まり、そのままプロダクトのPDMへ。デリバリしやすい形に整えて別メンバーへ展開し、実際の社内プロダクトとして販売中。',
    tag: 'Product',
    color: '#a78bfa',
  },
  {
    icon: Music,
    title: '国内初事例 SNS API × 音楽フェス',
    desc: '某SNSの国内初事例としてAPIを活用したサービスを開発・音楽フェスにて本番運用。ドキュメントを読み込み、本国エンジニアにAPIバグを報告し、そのフィードバックが実際のAPIに採用された。',
    tag: 'Pioneer',
    color: '#38bdf8',
  },
  {
    icon: Zap,
    title: 'ディレクションなしで回せる',
    desc: '営業・デザイナーと連携を取りながら、案件によっては一人で完結。社内で改善したい動きをキャッチし、プレイスホルダーとの調整から本番運用まで自走できる。',
    tag: 'Initiative',
    color: '#4ade80',
  },
]

let observer

onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !inView.value) {
        inView.value = true
        animateIn()
      }
    },
    { threshold: 0.1 }
  )
  if (sectionRef.value) observer.observe(sectionRef.value)
})

onUnmounted(() => observer?.disconnect())

function animateIn() {
  if (reducedMotion) {
    // CSS prefers-reduced-motion media query already sets opacity:1/transform:none
    expCounts.value = [...expTargets]
    return
  }
  const ctx = sectionRef.value
  gsap.fromTo(ctx.querySelector('.about-label'), { opacity: 0, x: -20 }, {
    opacity: 1, x: 0, duration: 0.7, delay: 0.05, ease: 'power2.out'
  })
  gsap.fromTo(ctx.querySelector('.about-heading'), { clipPath: 'inset(0 0 100% 0)', y: 14, opacity: 1 }, {
    clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out'
  })
  gsap.fromTo(ctx.querySelector('.about-photo-wrap'), { opacity: 0, scale: 0.92 }, {
    opacity: 1, scale: 1, duration: 1, delay: 0.25, ease: 'power2.out'
  })
  gsap.fromTo(ctx.querySelector('.about-bio'), { opacity: 0, y: 20 }, {
    opacity: 1, y: 0, duration: 0.8, delay: 0.3, ease: 'power2.out'
  })
  gsap.fromTo(ctx.querySelectorAll('.info-row'), { opacity: 0, x: 20 }, {
    opacity: 1, x: 0, duration: 0.55, delay: 0.4, stagger: 0.06, ease: 'power2.out'
  })
  gsap.fromTo(ctx.querySelectorAll('.achievement-card'), { opacity: 0, y: 28, scale: 0.97 }, {
    opacity: 1, y: 0, scale: 1, duration: 0.65, delay: 0.5, stagger: 0.1, ease: 'power2.out'
  })
  // Count-up animation for experience badges
  expTargets.forEach((target, i) => {
    const obj = { val: 0 }
    gsap.to(obj, {
      val: target,
      duration: 1.4,
      delay: 0.55 + i * 0.1,
      ease: 'power2.out',
      onUpdate() { expCounts.value[i] = Math.round(obj.val) },
    })
  })
}
</script>

<template>
  <section id="about" class="about-section" ref="sectionRef" aria-labelledby="about-heading">
    <div class="section-inner">
      <div class="section-header">
        <span class="about-label section-label">01 — About</span>
        <h2 id="about-heading" class="about-heading section-heading">自己紹介</h2>
      </div>

      <div class="about-grid">
        <!-- Left: photo + basic info -->
        <div class="about-left">
          <div class="about-photo-wrap">
            <div class="photo-glow" aria-hidden="true" />
            <div class="photo-placeholder">
              <!-- Decorative mesh grid -->
              <div class="photo-grid" aria-hidden="true">
                <div v-for="n in 16" :key="n" class="grid-cell" />
              </div>
              <div class="photo-inner">
                <svg viewBox="0 0 80 80" fill="none" width="52" height="52" aria-hidden="true">
                  <circle cx="40" cy="30" r="16" stroke="rgba(167,139,250,0.6)" stroke-width="1.5"/>
                  <path d="M10 74c0-16.57 13.43-30 30-30s30 13.43 30 30" stroke="rgba(167,139,250,0.6)" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <span class="photo-name">Aso Hiroto</span>
                <span class="photo-location"><MapPin :size="10" :stroke-width="1.5" aria-hidden="true" /> Sapporo, JP</span>
              </div>
              <!-- Corner accents -->
              <span class="corner corner-tl" aria-hidden="true" />
              <span class="corner corner-tr" aria-hidden="true" />
              <span class="corner corner-bl" aria-hidden="true" />
              <span class="corner corner-br" aria-hidden="true" />
            </div>
          </div>

          <div class="exp-badges">
            <div
              v-for="(label, i) in ['Frontend', 'Backend', 'AWS Infra']"
              :key="label"
              class="exp-badge"
              :aria-label="`${label} 経験 ${expTargets[i]}年`"
            >
              <span class="exp-num" aria-hidden="true">{{ expCounts[i] }}<span class="exp-unit">yr</span></span>
              <span class="exp-label" aria-hidden="true">{{ label }}</span>
            </div>
          </div>
        </div>

        <!-- Right: bio + info table -->
        <div class="about-right">
          <p class="about-bio">
            北海道出身。高校卒業後に各地でホテル・旅館の仕事をしていたが、コロナ禍で失業。
            「スキルを持つ人間は強い」と感じプログラミングを独学で開始。
            職業訓練校を経てデザイン会社に入社し、フロントエンドから始まりバックエンド・AWS インフラまで領域を拡大。
            現在はコードを書くだけでなく、社内プロダクトの<strong>PDM</strong>として企画・開発・デリバリまで一貫して担当し、
            実際に販売に至るプロダクトを生み出している。
            「作るだけで終わらない、届けるエンジニア」を目指している。
          </p>

          <dl class="info-table">
            <div v-for="item in info" :key="item.label" class="info-row">
              <dt class="info-label">{{ item.label }}</dt>
              <dd class="info-value">
                <a v-if="item.href" :href="item.href" class="info-link" data-cursor-hover>{{ item.value }}</a>
                <template v-else>{{ item.value }}</template>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Achievement cards -->
      <div class="achievements">
        <div
          v-for="item in achievements"
          :key="item.title"
          class="achievement-card"
          :style="{
            borderColor: `${item.color}26`,
            '--ac-color': item.color,
          }"
        >
          <div class="ac-top">
            <span class="ac-icon" aria-hidden="true" :style="{ color: item.color }"><component :is="item.icon" :size="26" :stroke-width="1.5" /></span>
            <span class="ac-tag" :style="{
              color: item.color,
              background: item.color + '1a',
              borderColor: item.color + '4d',
            }">{{ item.tag }}</span>
          </div>
          <h3 class="ac-title">{{ item.title }}</h3>
          <p class="ac-desc">{{ item.desc }}</p>
          <div class="ac-glow" aria-hidden="true" :style="{
            background: `radial-gradient(circle, ${item.color}33 0%, transparent 70%)`
          }" />
        </div>
      </div>
    </div>

    <div class="section-bg-number" aria-hidden="true">01</div>
  </section>
</template>

<style scoped>
.about-section {
  position: relative;
  padding: 140px 0;
  overflow: hidden;
}

.section-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 80px;
}

.section-header {
  margin-bottom: 72px;
}

.section-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-accent2);
  margin-bottom: 16px;
  opacity: 0;
}

.section-heading {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  color: white;
  font-family: 'Noto Sans JP', sans-serif;
  line-height: 1.2;
  clip-path: inset(0 0 100% 0);
}

/* Grid */
.about-grid {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 80px;
  align-items: start;
  margin-bottom: 80px;
}

/* Left column */
.about-left {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.about-photo-wrap {
  position: relative;
  width: 240px;
  height: 280px;
  opacity: 0;
}

.photo-glow {
  position: absolute;
  inset: -20px;
  background: radial-gradient(ellipse, rgba(124, 106, 245, 0.25) 0%, transparent 70%);
  border-radius: 20px;
  filter: blur(20px);
}

.photo-placeholder {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: linear-gradient(145deg, var(--color-surface) 0%, rgba(124, 106, 245, 0.08) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: border-color 0.4s;
}

.about-photo-wrap:hover .photo-placeholder {
  border-color: rgba(167, 139, 250, 0.35);
}

/* Mesh grid background */
.photo-grid {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 1fr);
  pointer-events: none;
}

.grid-cell {
  border-right: 1px solid rgba(124, 106, 245, 0.07);
  border-bottom: 1px solid rgba(124, 106, 245, 0.07);
}

.photo-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.photo-name {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-text-muted);
  letter-spacing: 0.12em;
}

.photo-location {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  color: rgba(167, 139, 250, 0.6);
  letter-spacing: 0.08em;
}

/* Scanning gradient top bar */
.photo-placeholder::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--color-accent), transparent);
  z-index: 2;
}

/* Scan line animation */
.photo-placeholder::after {
  content: '';
  position: absolute;
  left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(167, 139, 250, 0.3), transparent);
  animation: scanLine 3.5s ease-in-out infinite;
  z-index: 2;
  pointer-events: none;
}

@keyframes scanLine {
  0%   { top: 0%; opacity: 0; }
  5%   { opacity: 1; }
  95%  { opacity: 1; }
  100% { top: 100%; opacity: 0; }
}

/* Corner accents — expand outward on hover like a targeting reticle */
.corner {
  position: absolute;
  width: 14px;
  height: 14px;
  z-index: 2;
  transition: width 0.35s ease, height 0.35s ease, border-color 0.35s;
}

.about-photo-wrap:hover .corner { width: 20px; height: 20px; border-color: var(--color-accent2) !important; }

.corner-tl { top: 10px; left: 10px; border-top: 1.5px solid rgba(167,139,250,0.5); border-left: 1.5px solid rgba(167,139,250,0.5); }
.corner-tr { top: 10px; right: 10px; border-top: 1.5px solid rgba(167,139,250,0.5); border-right: 1.5px solid rgba(167,139,250,0.5); }
.corner-bl { bottom: 10px; left: 10px; border-bottom: 1.5px solid rgba(167,139,250,0.5); border-left: 1.5px solid rgba(167,139,250,0.5); }
.corner-br { bottom: 10px; right: 10px; border-bottom: 1.5px solid rgba(167,139,250,0.5); border-right: 1.5px solid rgba(167,139,250,0.5); }

/* Experience badges */
.exp-badges {
  display: flex;
  gap: 10px;
}

.exp-badge {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 14px 8px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  transition: border-color 0.3s;
}

.exp-badge:hover {
  border-color: rgba(124, 106, 245, 0.4);
}

.exp-num {
  font-family: var(--font-mono);
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--color-accent2);
  line-height: 1;
  min-width: 2ch;
  text-align: center;
}

.exp-unit {
  font-size: 0.65rem;
  font-weight: 400;
  margin-left: 1px;
}

.exp-label {
  font-size: 0.62rem;
  color: var(--color-text-muted);
  letter-spacing: 0.05em;
  font-family: var(--font-mono);
  text-align: center;
}

/* Right column */
.about-right {
  padding-top: 8px;
}

.about-bio {
  font-size: 0.97rem;
  line-height: 2.05;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
  margin-bottom: 40px;
  opacity: 0;
}

.about-bio strong {
  color: var(--color-accent2);
  font-weight: 600;
}

.info-table {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  overflow: hidden;
  margin: 0;
  padding: 0;
}

.info-row {
  display: grid;
  grid-template-columns: 110px 1fr;
  padding: 12px 20px;
  border-bottom: 1px solid rgba(124, 106, 245, 0.08);
  opacity: 0;
  transition: background 0.2s;
}

.info-row:last-child { border-bottom: none; }
.info-row:hover { background: rgba(124, 106, 245, 0.05); }

.info-label {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-accent2);
  font-family: var(--font-mono);
}

.info-value {
  font-size: 0.85rem;
  color: var(--color-text);
  font-family: 'Noto Sans JP', sans-serif;
  margin: 0;
}

.info-link {
  color: var(--color-accent2);
  transition: opacity 0.2s;
  cursor: none;
}

.info-link:hover { opacity: 0.75; }

/* Achievement cards */
.achievements {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.achievement-card {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 28px 24px;
  overflow: hidden;
  opacity: 0;
  transition: border-color 0.3s, transform 0.25s;
}

.achievement-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--ac-color, rgba(167,139,250,0.5)), transparent);
  opacity: 0;
  transition: opacity 0.3s;
  border-radius: 16px 16px 0 0;
}

.achievement-card:hover::before { opacity: 1; }

.achievement-card:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--ac-color, #a78bfa) 40%, transparent);
}

.ac-glow {
  position: absolute;
  bottom: -30px;
  right: -30px;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  pointer-events: none;
  transition: opacity 0.35s;
  opacity: 0;
}

.achievement-card:hover .ac-glow { opacity: 1; }

.ac-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.ac-icon {
  display: flex;
  align-items: center;
  /* color set via :style binding — each card has its own accent color */
}

.ac-tag {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  padding: 3px 10px;
  border-radius: 50px;
  letter-spacing: 0.08em;
}

.ac-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: white;
  font-family: 'Noto Sans JP', sans-serif;
  margin-bottom: 12px;
  line-height: 1.45;
}

.ac-desc {
  font-size: 0.8rem;
  line-height: 1.75;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
}

/* BG number */
.section-bg-number {
  position: absolute;
  right: -20px;
  top: 40%;
  font-family: var(--font-mono);
  font-size: clamp(6rem, 12vw, 14rem);
  font-weight: 700;
  color: rgba(124, 106, 245, 0.04);
  pointer-events: none;
  user-select: none;
  line-height: 1;
}

@media (max-width: 1024px) {
  .achievements {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 900px) {
  .about-grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }

  .about-photo-wrap {
    width: 180px;
    height: 220px;
  }

  .section-inner {
    padding: 0 32px;
  }

  .achievements {
    grid-template-columns: 1fr;
  }
}
</style>
