<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import gsap from 'gsap'
import { Star, ChevronDown } from 'lucide-vue-next'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const sectionRef = ref(null)
const tabBarRef = ref(null)
const inView = ref(false)
const activeTab = ref('frontend')
const activeSkill = ref(null)
const tabPillStyle = ref({ left: '0px', width: '0px', opacity: 0 })

function updateTabPill(id) {
  nextTick(() => {
    const bar = tabBarRef.value
    if (!bar) return
    const btn = bar.querySelector(`[data-tab-id="${id}"]`)
    if (!btn) return
    const barRect = bar.getBoundingClientRect()
    const btnRect = btn.getBoundingClientRect()
    tabPillStyle.value = {
      left: (btnRect.left - barRect.left) + 'px',
      width: btnRect.width + 'px',
      opacity: 1,
    }
  })
}

const tabs = [
  { id: 'frontend', label: 'Frontend', years: '4yr', color: '#a78bfa' },
  { id: 'backend', label: 'Backend', years: '2yr', color: '#38bdf8' },
  { id: 'infra', label: 'AWS Infra', years: '2yr', color: '#fb923c' },
]

const skills = {
  frontend: [
    { name: 'HTML / CSS', level: 92, stars: 5, desc: 'W3C標準準拠・セマンティックHTML・SCSS・アニメーション実装。カンプを見た瞬間に構造が浮かび、デザイン崩れの修正も得意。' },
    { name: 'JavaScript / TypeScript', level: 82, stars: 4, desc: 'DOM操作・非同期処理・型設計まで幅広くカバー。Zodによるバリデーションやジェネリクスを用いた型安全な実装が得意。' },
    { name: 'Vue 3 / Nuxt', level: 90, stars: 5, desc: 'Composition API・Piniaによるstate管理・SSR/SSGまで。Vite + Vue構成が最も好む技術スタック。当ポートフォリオもこの構成で実装。' },
    { name: 'React / Next.js', level: 78, stars: 4, desc: 'App Router・Server Components・TanStack Queryを活用。旧ポートフォリオもReactで実装しており、プロダクト開発でも使用中。' },
    { name: 'Three.js / WebGL', level: 55, stars: 3, desc: 'カスタムGLSLシェーダー・パーティクルシステム・インタラクティブな3D表現に取り組んでいる。当サイトのヒーロー背景もスクラッチ実装。' },
    { name: 'GSAP / アニメーション', level: 70, stars: 3, desc: 'ScrollTrigger・タイムライン制御・スムーズなUIトランジション。UXを意識した動きの設計が得意。' },
  ],
  backend: [
    { name: 'Ruby on Rails', level: 75, stars: 4, desc: 'APIモード・ActiveRecord・Sidekiq・RSpec。業務でのAPI開発経験が豊富。Rails方式に沿った設計を心がけている。' },
    { name: 'NestJS / TypeScript', level: 72, stars: 4, desc: 'DI・Guards・Interceptors・OpenAPI連携。Prismaを組み合わせた型安全なバックエンド設計が得意。' },
    { name: 'Hono', level: 65, stars: 3, desc: 'Edge Runtimeに最適化された超軽量フレームワーク。AWS Lambda + API Gatewayとの組み合わせでサーバーレスAPIを構築。' },
    { name: 'AWS Lambda / Serverless', level: 78, stars: 4, desc: 'イベント駆動アーキテクチャ・コールドスタート対策・Lambda Layersを活用。Honoと組み合わせたAPIサーバー構築経験あり。' },
    { name: 'REST API / 外部API連携', level: 85, stars: 4, desc: '某SNS APIを用いた国内初事例サービスを開発・音楽フェスで本番運用。APIバグをOSSとして本国エンジニアに報告し採用された実績あり。' },
    { name: 'PostgreSQL / DynamoDB', level: 70, stars: 3, desc: 'RDBのテーブル設計・インデックス最適化からDynamoDBのNoSQLモデリングまで。用途に応じた選択ができる。' },
  ],
  infra: [
    { name: 'S3 / CloudFront', level: 88, stars: 4, desc: '静的サイトホスティング・CDN配信・キャッシュ戦略・OAC設定。フロントエンドデプロイの標準構成として使いこなしている。' },
    { name: 'ECS / ECR / AppRunner', level: 80, stars: 4, desc: 'Dockerコンテナのビルド・ECRプッシュ・ECSタスク定義・AppRunnerによるゼロ設定デプロイまで対応。' },
    { name: 'Lambda / API Gateway', level: 82, stars: 4, desc: 'REST API / HTTP API構築・Lambdaプロキシ統合・CORS設定・カスタムドメイン対応。サーバーレス全体の設計ができる。' },
    { name: 'RDS / DynamoDB', level: 72, stars: 3, desc: 'Multi-AZ構成・パラメータグループ調整・DynamoDBのGSI/LSI設計。本番運用での運用知見あり。' },
    { name: 'Route53 / ACM', level: 85, stars: 4, desc: 'カスタムドメイン設定・ACM証明書発行・レコード管理・フェイルオーバールーティング。DNS設計は一通りできる。' },
    { name: 'Bedrock / Knowledge Base / S3 Vectors', level: 68, stars: 3, desc: 'RAGアーキテクチャ・Knowledge BaseによるベクトルDB連携・S3 Vectorsを使ったセマンティック検索。生成AI機能の実装経験あり。' },
    { name: 'EC2 / NAT Gateway / VPC', level: 75, stars: 4, desc: 'VPC設計・サブネット分割・セキュリティグループ・NAT Gateway経由のアウトバウンド制御。ネットワーク設計の基礎が身についている。' },
  ],
}

function setActive(name) {
  activeSkill.value = activeSkill.value === name ? null : name
}

function onCardEnter(e, color) {
  e.currentTarget.style.borderColor = color + '50'
  e.currentTarget.style.background  = color + '09'
}

function onCardLeave(e, name) {
  if (activeSkill.value !== name) {
    e.currentTarget.style.borderColor = ''
    e.currentTarget.style.background  = ''
  }
}

function switchTab(id) {
  activeTab.value = id
  activeSkill.value = null
  updateTabPill(id)
  if (reducedMotion) {
    nextTick(() => animateBars(sectionRef.value))
    return
  }
  // Reset bars to 0 first, then animate in after Vue rerenders
  gsap.set(sectionRef.value?.querySelectorAll('.skill-bar-fill') ?? [], { width: '0%' })
  gsap.fromTo(
    sectionRef.value?.querySelectorAll('.skill-card') ?? [],
    { opacity: 0, y: 16, scale: 0.97 },
    { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.04, ease: 'power2.out' }
  )
  // Wait for Vue to render new skill list, then a rAF to ensure layout is ready
  nextTick(() => requestAnimationFrame(() => animateBars(sectionRef.value)))
}

function onTabKeydown(e, currentId) {
  const ids = tabs.map(t => t.id)
  const idx = ids.indexOf(currentId)
  let target = null

  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    target = ids[(idx + 1) % ids.length]
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    target = ids[(idx - 1 + ids.length) % ids.length]
  } else if (e.key === 'Home') {
    target = ids[0]
  } else if (e.key === 'End') {
    target = ids[ids.length - 1]
  }

  if (target) {
    e.preventDefault()
    switchTab(target)
    nextTick(() => tabBarRef.value?.querySelector(`[data-tab-id="${target}"]`)?.focus())
  }
}

function animateBars(ctx) {
  const root = ctx ?? sectionRef.value
  if (!root) return
  const fills = root.querySelectorAll('.skill-bar-fill')
  gsap.to(fills, {
    width: (i, el) => el.dataset.level + '%',
    duration: reducedMotion ? 0.01 : 1.0,
    ease: 'power2.out',
    stagger: reducedMotion ? 0 : 0.05,
    overwrite: true,
  })
}

function onResize() {
  updateTabPill(activeTab.value)
}

let observer
onMounted(() => {
  window.addEventListener('resize', onResize, { passive: true })
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !inView.value) {
      inView.value = true
      if (!reducedMotion) {
        const ctx = sectionRef.value
        gsap.fromTo(ctx.querySelector('.skill-label'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.7 })
        gsap.fromTo(ctx.querySelector('.skill-heading'), { clipPath: 'inset(0 0 100% 0)', y: 14, opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out' })
        gsap.fromTo(ctx.querySelectorAll('.tab-btn'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, delay: 0.2,
          onComplete: () => updateTabPill(activeTab.value)
        })
        gsap.fromTo(ctx.querySelectorAll('.skill-card'), { opacity: 0, y: 24, scale: 0.97 }, {
          opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.05, delay: 0.35, ease: 'power2.out',
          onComplete: () => animateBars(ctx),
        })
      } else {
        updateTabPill(activeTab.value)
        animateBars(sectionRef.value)
      }
    }
  }, { threshold: 0.1 })
  if (sectionRef.value) observer.observe(sectionRef.value)
})
onUnmounted(() => {
  observer?.disconnect()
  window.removeEventListener('resize', onResize)
})

const currentTabColor = computed(() => tabs.find(t => t.id === activeTab.value)?.color ?? '#a78bfa')
</script>

<template>
  <section id="skills" class="skills-section" ref="sectionRef" aria-labelledby="skills-heading">
    <div class="section-inner">
      <div class="section-header">
        <span class="skill-label section-label">02 — Skills</span>
        <h2 id="skills-heading" class="skill-heading section-heading">スキルセット</h2>
      </div>

      <!-- Tab bar -->
      <div class="tab-bar" ref="tabBarRef" role="tablist" aria-label="スキルカテゴリ">
        <!-- Animated sliding pill — color tinted to active tab -->
        <span class="tab-pill" :style="{
          ...tabPillStyle,
          background: currentTabColor + '22',
          borderColor: currentTabColor + '55',
        }" aria-hidden="true" />

        <button
          v-for="tab in tabs"
          :key="tab.id"
          :id="'skills-tab-' + tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          :data-tab-id="tab.id"
          :style="{ '--tc': tab.color }"
          role="tab"
          :aria-selected="activeTab === tab.id"
          :tabindex="activeTab === tab.id ? 0 : -1"
          aria-controls="skills-panel"
          @click="switchTab(tab.id)"
          @keydown="onTabKeydown($event, tab.id)"
          data-cursor-hover
        >
          <span class="tab-label">{{ tab.label }}</span>
          <span class="tab-years" :style="activeTab === tab.id ? {
            background: tab.color + '33',
            color: tab.color,
          } : {}">{{ tab.years }}</span>
        </button>
      </div>

      <!-- Skill cards -->
      <div
        id="skills-panel"
        class="skills-grid"
        role="tabpanel"
        :aria-labelledby="'skills-tab-' + activeTab"
      >
        <div
          v-for="skill in skills[activeTab]"
          :key="skill.name"
          class="skill-card"
          :class="{ active: activeSkill === skill.name }"
          :style="{
            '--card-accent': currentTabColor,
            borderColor: activeSkill === skill.name
              ? currentTabColor + '59'
              : undefined,
            background: activeSkill === skill.name
              ? currentTabColor + '0d'
              : undefined,
          }"
          role="button"
          :tabindex="0"
          :aria-expanded="activeSkill === skill.name"
          :aria-label="`${skill.name}、習熟度 ${skill.level}%、${activeSkill === skill.name ? '閉じる' : '詳細を見る'}`"
          @mouseenter="e => onCardEnter(e, currentTabColor)"
          @mouseleave="e => onCardLeave(e, skill.name)"
          @click="setActive(skill.name)"
          @keydown.enter.prevent="setActive(skill.name)"
          @keydown.space.prevent="setActive(skill.name)"
          @keydown.escape="activeSkill === skill.name && (activeSkill = null)"
          data-cursor-hover
        >
          <div class="skill-card-top" aria-hidden="true">
            <div class="skill-info">
              <span class="skill-name">{{ skill.name }}</span>
              <div class="skill-stars">
                <Star
                  v-for="n in 5"
                  :key="n"
                  :size="10"
                  :stroke-width="1.5"
                  :fill="n <= skill.stars ? '#fbbf24' : 'none'"
                  :color="n <= skill.stars ? '#fbbf24' : 'rgba(255,255,255,0.15)'"
                />
              </div>
            </div>
            <div class="skill-card-right">
              <span class="skill-pct">{{ skill.level }}%</span>
              <span class="skill-chevron" :class="{ open: activeSkill === skill.name }">
                <ChevronDown :size="13" :stroke-width="2" />
              </span>
            </div>
          </div>

          <div class="skill-bar-track" aria-hidden="true">
            <div
              class="skill-bar-fill"
              :data-level="skill.level"
              :style="{ background: `linear-gradient(90deg, ${currentTabColor}88, ${currentTabColor})` }"
            />
          </div>

          <p
            class="skill-desc"
            :class="{ visible: activeSkill === skill.name }"
            :id="`skill-desc-${skill.name.replace(/\s+/g, '-')}`"
          >
            {{ skill.desc }}
          </p>
        </div>
      </div>

      <!-- Tech tag cloud -->
      <div class="tech-cloud">
        <span class="tech-cloud-title" id="tech-cloud-label">All Technologies</span>
        <ul class="tech-tags" role="list" :style="{ '--tc': currentTabColor }" aria-labelledby="tech-cloud-label">
          <li
            v-for="tech in ['HTML', 'CSS', 'SCSS', 'JavaScript', 'TypeScript', 'Vue 3', 'Nuxt', 'React', 'Next.js', 'Vite', 'Three.js', 'GSAP', 'Ruby on Rails', 'NestJS', 'Hono', 'AWS Lambda', 'REST API', 'PostgreSQL', 'DynamoDB', 'Redis', 'Docker', 'S3', 'CloudFront', 'ECS', 'ECR', 'AppRunner', 'API Gateway', 'Route53', 'RDS', 'EC2', 'VPC', 'Bedrock', 'Terraform', 'GitHub Actions', 'Prisma', 'GraphQL']"
            :key="tech"
            class="tech-tag"
          >{{ tech }}</li>
        </ul>
      </div>
    </div>

    <div class="section-bg-number" aria-hidden="true">02</div>
  </section>
</template>

<style scoped>
.skills-section {
  position: relative;
  padding: 140px 0;
  background: linear-gradient(180deg, transparent 0%, rgba(13, 13, 26, 0.5) 50%, transparent 100%);
  overflow: hidden;
}

.section-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 80px;
}

.section-label {
  display: inline-flex;
  align-items: center;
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

.section-header {
  display: flex;
  flex-direction: column;
  margin-bottom: 48px;
}

/* Tabs */
.tab-bar {
  display: flex;
  gap: 4px;
  margin-bottom: 40px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 6px;
  width: fit-content;
  position: relative;
}

/* Animated sliding pill */
.tab-pill {
  position: absolute;
  top: 6px;
  bottom: 6px;
  border-radius: 8px;
  background: rgba(124, 106, 245, 0.15);
  border: 1px solid rgba(124, 106, 245, 0.28);
  pointer-events: none;
  transition: left 0.35s cubic-bezier(0.34, 1.2, 0.64, 1), width 0.35s cubic-bezier(0.34, 1.2, 0.64, 1), opacity 0.3s;
  will-change: left, width;
  z-index: 0;
}

.tab-btn {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 24px;
  border-radius: 8px;
  border: none;
  background: transparent;
  cursor: none;
  transition: color 0.25s;
  opacity: 0;
  font-family: var(--font-main);
}

.tab-btn:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 2px;
}

.tab-btn.active {
  /* pill handles the background via absolute positioning */
}

.tab-label {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--color-text-muted);
  letter-spacing: 0.03em;
  transition: color 0.25s;
}

.tab-btn.active .tab-label {
  color: white;
}

.tab-btn.active .tab-pill-color {
  color: var(--tc);
}

.tab-years {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  padding: 2px 8px;
  border-radius: 50px;
  background: rgba(255,255,255,0.06);
  color: var(--color-text-muted);
  transition: background 0.25s, color 0.25s;
}

.tab-btn.active .tab-years {
  /* colors applied via :style binding in template */
}

/* Skill grid */
.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 16px;
  margin-bottom: 60px;
}

.skill-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 22px 22px 20px;
  cursor: none;
  transition: border-color 0.3s, background 0.3s, transform 0.2s;
  opacity: 0;
}

.skill-card:hover,
.skill-card.active {
  /* color-mix() replaced for cross-browser compat — handled via JS :style */
  transform: translateY(-2px);
}

.skill-card:focus-visible {
  outline: 2px solid var(--card-accent, var(--color-accent2));
  outline-offset: 2px;
}

.skill-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 14px;
  gap: 12px;
}

.skill-info {
  flex: 1;
  min-width: 0;
}

.skill-name {
  display: block;
  font-size: 0.9rem;
  font-weight: 600;
  color: white;
  margin-bottom: 5px;
  letter-spacing: 0.01em;
}

.skill-stars {
  display: flex;
  gap: 3px;
  align-items: center;
}

.skill-card-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
}

.skill-pct {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.skill-chevron {
  color: var(--color-text-muted);
  display: flex;
  transition: transform 0.3s ease, color 0.2s;
  opacity: 0.6;
}

.skill-chevron.open {
  transform: rotate(180deg);
  color: var(--card-accent, #a78bfa);
  opacity: 1;
}

.skill-bar-track {
  height: 2px;
  background: rgba(255,255,255,0.06);
  border-radius: 99px;
  position: relative;
}

.skill-bar-fill {
  height: 100%;
  border-radius: 99px;
  width: 0%;
  position: relative;
}

/* Glowing leading-edge dot that travels with the fill */
.skill-bar-fill::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translate(50%, -50%);
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--card-accent, #a78bfa);
  box-shadow: 0 0 7px 3px var(--card-accent, #a78bfa);
  opacity: 0.9;
  pointer-events: none;
}

.skill-desc {
  font-size: 0.79rem;
  line-height: 1.75;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.4s ease, margin-top 0.3s ease;
  margin-top: 0;
}

.skill-desc.visible {
  max-height: 140px;
  margin-top: 14px;
}

/* Tech cloud */
.tech-cloud {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tech-cloud-title {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  padding: 0;
  margin: 0;
}

.tech-tag {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  padding: 5px 12px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--color-text-muted);
  letter-spacing: 0.04em;
  transition: border-color 0.2s, color 0.2s, background 0.2s, transform 0.15s;
  cursor: none;
  display: inline-block;
}

.tech-tag:hover {
  /* Fallback for browsers without color-mix */
  border-color: rgba(124, 106, 245, 0.35);
  background: rgba(124, 106, 245, 0.06);
  /* Tab-tinted override when supported */
  border-color: color-mix(in srgb, var(--tc, #7c6af5) 55%, transparent);
  background: color-mix(in srgb, var(--tc, #7c6af5) 9%, transparent);
  color: var(--color-text);
  transform: translateY(-1px);
}

/* BG number */
.section-bg-number {
  position: absolute;
  left: -20px;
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

@media (max-width: 768px) {
  .section-inner {
    padding: 0 32px;
  }

  .skills-grid {
    grid-template-columns: 1fr;
  }

  .tab-bar {
    width: 100%;
    flex-direction: column;
  }

  /* Pill doesn't work in column layout — hide it, use CSS active state */
  .tab-pill { display: none; }

  .tab-btn.active {
    background: rgba(124, 106, 245, 0.15);
    border: 1px solid rgba(124, 106, 245, 0.3) !important;
  }

  .tab-btn {
    justify-content: space-between;
  }
}
</style>
