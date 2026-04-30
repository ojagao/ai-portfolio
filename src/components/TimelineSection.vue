<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'
import { Compass, Code2, Building2, Zap, Cloud, Music, Rocket, Sparkles } from 'lucide-vue-next'

const sectionRef = ref(null)

const events = [
  {
    year: '2019',
    title: '高校卒業 → 放浪の旅へ',
    desc: '北海道から飛び出し、各地のホテル・旅館で働きながら日本を転々とする。',
    icon: Compass,
    side: 'left',
  },
  {
    year: '2020',
    title: 'コロナ禍で失業 → プログラミング開始',
    desc: 'COVID-19の影響で職を失う。「スキルを持つ人間は強い」と痛感し、独学でプログラミングを開始。HTML / CSS / JavaScriptから学び始める。',
    icon: Code2,
    side: 'right',
  },
  {
    year: '2021',
    title: '職業訓練校 → Web制作会社入社',
    desc: '職業訓練校でWebデザイン・フロントエンドを体系的に学習。卒業後、デザイン会社へ入社。実務でのHTML/CSS/jQueryを用いたサイト制作が始まる。',
    icon: Building2,
    side: 'left',
  },
  {
    year: '2022',
    title: 'React / Vue を習得',
    desc: 'React でポートフォリオを刷新。Vue も習得し、Vite + Vue の構成が主力スタックに。Three.js・GSAPを使ったクリエイティブ表現にも挑戦開始。',
    icon: Zap,
    side: 'right',
  },
  {
    year: '2023',
    title: 'バックエンド / AWS に領域拡大',
    desc: 'Ruby on Rails・NestJS・TypeScriptでのAPI開発を習得。AWSインフラ（S3、CloudFront、ECS、Lambda等）を実務で構築。フルスタックエンジニアとして活動開始。',
    icon: Cloud,
    side: 'left',
  },
  {
    year: '2023',
    title: '国内初事例 SNS API サービスを音楽フェスで本番運用',
    desc: '某SNSの国内初事例APIサービスを開発し音楽フェスにて実際に運用。本国エンジニアにAPIバグを報告し、そのフィードバックがAPIに採用される。',
    icon: Music,
    side: 'right',
    highlight: true,
  },
  {
    year: '2024',
    title: '社内プロダクトの PDM へ',
    desc: '業務外で開発した社内ツールをプロダクト化。PDMとしてデリバリしやすい形に整えメンバーへ展開。実際に社内プロダクトとして販売され、好調に売上を伸ばす。',
    icon: Rocket,
    side: 'left',
    highlight: true,
  },
  {
    year: 'Now',
    title: 'フルスタック × プロダクト開発',
    desc: 'フロントエンド・バックエンド・AWS インフラを横断しながら、コードを書くだけでなく届けるエンジニアとして活動中。Bedrock・S3 Vectors を使った生成AI機能の開発にも取り組んでいる。',
    icon: Sparkles,
    side: 'right',
    isCurrent: true,
  },
]

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let observer

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!reducedMotion) {
        const ctx = sectionRef.value
        gsap.fromTo(ctx.querySelector('.tl-label'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.7 })
        gsap.fromTo(ctx.querySelector('.tl-heading'), { clipPath: 'inset(0 0 100% 0)', y: 14, opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out' })
        gsap.fromTo(ctx.querySelector('.tl-line'), { scaleY: 0 }, { scaleY: 1, duration: 1.4, delay: 0.3, ease: 'power2.inOut', transformOrigin: 'top center' })
        gsap.fromTo(ctx.querySelectorAll('.tl-item'), { opacity: 0, x: (i, el) => el.classList.contains('left') ? -30 : 30 }, {
          opacity: 1, x: 0, duration: 0.65, stagger: 0.12, delay: 0.4, ease: 'power2.out'
        })
      }
      observer.disconnect()
    }
  }, { threshold: 0.08 })
  if (sectionRef.value) observer.observe(sectionRef.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section id="career" class="tl-section" ref="sectionRef" aria-labelledby="career-heading">
    <div class="section-inner">
      <div class="section-header">
        <span class="tl-label section-label">00 — Career</span>
        <h2 id="career-heading" class="tl-heading section-heading">キャリア</h2>
      </div>

      <ol class="timeline" aria-label="経歴タイムライン">
        <!-- Central line -->
        <div class="tl-line" aria-hidden="true" />

        <li
          v-for="(ev, i) in events"
          :key="i"
          class="tl-item"
          :class="[ev.side, { highlight: ev.highlight, current: ev.isCurrent }]"
        >
          <!-- Dot on the spine -->
          <div class="tl-dot" :class="{ highlight: ev.highlight, current: ev.isCurrent }" aria-hidden="true" />

          <!-- Card -->
          <div class="tl-card">
            <div class="tl-card-header">
              <span class="tl-icon" aria-hidden="true" :style="{
                color: ev.isCurrent ? '#4ade80'
                     : ev.highlight ? '#ffffff'
                     : ev.side === 'left' ? 'var(--color-accent2)'
                     : 'var(--color-accent3)'
              }"><component :is="ev.icon" :size="22" :stroke-width="1.5" /></span>
              <time
                class="tl-year"
                :datetime="ev.isCurrent ? undefined : ev.year"
              >{{ ev.year }}</time>
            </div>
            <h3 class="tl-title">{{ ev.title }}</h3>
            <p class="tl-desc">{{ ev.desc }}</p>

            <div v-if="ev.isCurrent" class="tl-current-badge">
              <span class="current-dot" aria-hidden="true" />
              現在
            </div>
          </div>
        </li>
      </ol>
    </div>

    <div class="section-bg-number" aria-hidden="true">00</div>
  </section>
</template>

<style scoped>
.tl-section {
  position: relative;
  padding: 140px 0;
  overflow: hidden;
}

.section-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 80px;
}

.section-header { margin-bottom: 72px; }

.section-label {
  display: inline-flex;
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
  clip-path: inset(0 0 100% 0);
}

/* ── Timeline spine ────────────────────────────────────────── */
.timeline {
  position: relative;
  padding: 0 0 40px;
  list-style: none;
  margin: 0;
}

.tl-line {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 1px;
  background: linear-gradient(180deg,
    var(--color-accent) 0%,
    var(--color-accent2) 50%,
    rgba(56, 189, 248, 0.4) 100%
  );
  transform: translateX(-50%);
}

/* Soft glow behind the spine */
.tl-line::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 7px;
  left: -3px;
  background: linear-gradient(180deg,
    rgba(124, 106, 245, 0.18) 0%,
    rgba(167, 139, 250, 0.12) 50%,
    rgba(56, 189, 248, 0.10) 100%
  );
  filter: blur(3px);
}

/* ── Timeline item ─────────────────────────────────────────── */
.tl-item {
  position: relative;
  width: 45%;
  margin-bottom: 52px;
  opacity: 0;
  list-style: none;
}

.tl-item.left  { margin-right: auto; padding-right: 48px; }
.tl-item.right { margin-left: auto;  padding-left: 48px; }

/* Dot on spine */
.tl-dot {
  position: absolute;
  top: 20px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-surface);
  border: 2px solid var(--color-accent);
  z-index: 2;
}
.tl-item.left  .tl-dot { right: -5px; }
.tl-item.right .tl-dot { left: -5px; }

.tl-dot.highlight {
  background: var(--color-accent2);
  border-color: var(--color-accent2);
  box-shadow: 0 0 0 4px rgba(167, 139, 250, 0.2);
}

.tl-dot.current {
  background: #4ade80;
  border-color: #4ade80;
  box-shadow: 0 0 0 6px rgba(74, 222, 128, 0.15);
  animation: dotPulse 2s ease-in-out infinite;
}
@keyframes dotPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.4); }
  50%       { box-shadow: 0 0 0 8px rgba(74, 222, 128, 0); }
}

/* Card */
.tl-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 22px 24px;
  transition: border-color 0.3s, transform 0.25s, box-shadow 0.25s;
  position: relative;
  overflow: hidden;
}

.tl-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--color-accent), transparent);
  opacity: 0;
  transition: opacity 0.3s;
}

.tl-item.highlight .tl-card {
  border-color: rgba(167, 139, 250, 0.3);
}

.tl-item.highlight .tl-card::before { opacity: 1; }

.tl-card:hover {
  border-color: rgba(124, 106, 245, 0.4);
  transform: translateY(-3px);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.25);
}

.tl-card::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--color-accent2), transparent);
  opacity: 0;
  transition: opacity 0.3s;
}

.tl-card:hover::after { opacity: 0.5; }

.tl-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.tl-icon {
  display: flex;
  align-items: center;
  color: var(--color-accent2);
}

.tl-year {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--color-accent2);
  letter-spacing: 0.12em;
  padding: 3px 10px;
  border-radius: 50px;
  background: rgba(167, 139, 250, 0.1);
  border: 1px solid rgba(167, 139, 250, 0.2);
}

.tl-item.current .tl-year {
  color: #4ade80;
  background: rgba(74, 222, 128, 0.08);
  border-color: rgba(74, 222, 128, 0.25);
}

.tl-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: white;
  font-family: 'Noto Sans JP', sans-serif;
  margin-bottom: 10px;
  line-height: 1.5;
}

.tl-desc {
  font-size: 0.8rem;
  line-height: 1.8;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
}

.tl-current-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 14px;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: #4ade80;
  letter-spacing: 0.1em;
}

.current-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
  animation: dotPulse 2s ease-in-out infinite;
}

/* BG number */
.section-bg-number {
  position: absolute;
  right: -20px;
  top: 50%;
  transform: translateY(-50%);
  font-family: var(--font-mono);
  font-size: clamp(6rem, 12vw, 14rem);
  font-weight: 700;
  color: rgba(124, 106, 245, 0.04);
  pointer-events: none;
  user-select: none;
  line-height: 1;
}

/* Mobile — single column */
@media (max-width: 768px) {
  .section-inner { padding: 0 24px; }

  .tl-line { left: 20px; }

  .tl-item {
    width: 100%;
    margin-left: 0 !important;
    margin-right: 0 !important;
    padding-left: 48px !important;
    padding-right: 0 !important;
  }

  .tl-item .tl-dot {
    left: 15px !important;
    right: auto !important;
  }
}
</style>
