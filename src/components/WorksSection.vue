<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import gsap from 'gsap'
import { GraduationCap, Heart, Building2, Target, Scissors, Cookie, CheckSquare, Sun, FileText, Bot, Globe, ArrowUpRight } from 'lucide-vue-next'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const sectionRef = ref(null)
const activeModal = ref(null)
const activeFilter = ref('all')
const modalBoxRef = ref(null)
const triggerEl = ref(null)
const filterBarRef = ref(null)
const filterPillStyle = ref({ left: '0px', top: '0px', width: '0px', height: '0px', opacity: 0 })

function updateFilterPill(id) {
  nextTick(() => {
    const bar = filterBarRef.value
    if (!bar) return
    const btn = bar.querySelector(`[data-filter-id="${id}"]`)
    if (!btn) return
    const barRect = bar.getBoundingClientRect()
    const btnRect = btn.getBoundingClientRect()
    filterPillStyle.value = {
      left:   (btnRect.left   - barRect.left) + 'px',
      top:    (btnRect.top    - barRect.top)  + 'px',
      width:  btnRect.width  + 'px',
      height: btnRect.height + 'px',
      opacity: 1,
    }
  })
}

const categories = [
  { id: 'all', label: 'All' },
  { id: 'website', label: 'Website' },
  { id: 'app', label: 'App' },
  { id: 'wordpress', label: 'WordPress' },
]

const categoryCounts = computed(() => {
  const map = { all: works.length }
  for (const w of works) map[w.category] = (map[w.category] ?? 0) + 1
  return map
})

const works = [
  {
    id: 1,
    title: '北関東学院',
    category: 'website',
    tags: ['HTML', 'CSS', 'jQuery'],
    color: '#4f8ef7',
    desc: '学校法人のコーポレートサイト。レスポンシブ対応、アクセシビリティを重視した実装。',
    url: 'https://ojagao.github.io/kitakanto/',
    icon: GraduationCap,
    live: true,
  },
  {
    id: 2,
    title: '猫カフェ ごろごろ',
    category: 'website',
    tags: ['HTML', 'CSS', 'jQuery'],
    color: '#f7884f',
    desc: '猫カフェのコーポレートサイト。ほんわかとした雰囲気とUXを意識したデザイン。',
    url: 'https://ojagao.github.io/catcafe-index.html',
    icon: Heart,
    live: true,
  },
  {
    id: 3,
    title: '株式会社 Diz',
    category: 'website',
    tags: ['HTML', 'CSS', 'jQuery'],
    color: '#4ff7a0',
    desc: 'デザイン会社のコーポレートサイト。モダンなレイアウトとアニメーションを実装。',
    url: 'https://ojagao.github.io/Diz-company.html',
    icon: Building2,
    live: true,
  },
  {
    id: 4,
    title: 'Hunter.',
    category: 'website',
    tags: ['HTML', 'CSS', 'jQuery'],
    color: '#f7e24f',
    desc: 'スポーツ・アウトドア系サイト。ダイナミックなレイアウトとビジュアルを実現。',
    url: '#',
    icon: Target,
  },
  {
    id: 5,
    title: 'North C East',
    category: 'website',
    tags: ['HTML', 'CSS', 'jQuery'],
    color: '#f74f8e',
    desc: 'ビューティサロンのサイト。エレガントなデザインと使いやすいUIを両立。',
    url: '#',
    icon: Scissors,
  },
  {
    id: 6,
    title: '北関堂',
    category: 'website',
    tags: ['HTML', 'CSS', 'jQuery'],
    color: '#a04ff7',
    desc: '和菓子店のサイト。和のテイストを活かしつつ、現代的なUIデザインを採用。',
    url: '#',
    icon: Cookie,
  },
  {
    id: 7,
    title: 'Todo List App',
    category: 'app',
    tags: ['JavaScript', 'LocalStorage'],
    color: '#4ff7f7',
    desc: 'バニラJSで実装したTodoアプリ。DOM操作・配列処理・LocalStorage連携を実装。',
    url: 'https://ojagao.github.io/TodoReact/',
    icon: CheckSquare,
    live: true,
  },
  {
    id: 8,
    title: 'Weather Sapporo',
    category: 'app',
    tags: ['JavaScript', 'API', 'Ajax'],
    color: '#4fc3f7',
    desc: '札幌の天気情報アプリ。OpenWeather APIを使用したリアルタイム天気表示。',
    url: '#',
    icon: Sun,
  },
  {
    id: 9,
    title: 'Vanilla Todo',
    category: 'app',
    tags: ['Vanilla JS', 'CSS'],
    color: '#81f74f',
    desc: 'Vanilla JSで実装したTodoアプリ。フレームワークなしでのDOM操作を練習。',
    url: 'https://ojagao.github.io/vanillaTodo/',
    icon: FileText,
    live: true,
  },
  {
    id: 10,
    title: 'Chat BOT',
    category: 'app',
    tags: ['JavaScript', 'API'],
    color: '#f7b14f',
    desc: 'チャットボットアプリ。JavaScriptを使ったインタラクティブなUI実装。',
    url: 'https://ojagao.github.io/chatbot/',
    icon: Bot,
    live: true,
  },
  {
    id: 11,
    title: 'Diz WordPress化',
    category: 'wordpress',
    tags: ['WordPress', 'PHP', 'CSS'],
    color: '#4f8ef7',
    desc: '既存のHTMLサイトをWordPressに移行。カスタムテーマとテンプレートタグを実装。',
    url: '#',
    icon: Globe,
  },
]

const filteredWorks = computed(() =>
  activeFilter.value === 'all' ? works : works.filter(w => w.category === activeFilter.value)
)

function filterWorks(cat) {
  activeFilter.value = cat
  updateFilterPill(cat)
  if (reducedMotion) return
  // Animate after Vue re-renders the new computed list
  nextTick(() => {
    const cards = sectionRef.value?.querySelectorAll('.work-card') ?? []
    gsap.fromTo(cards, { opacity: 0, y: 20, scale: 0.96 }, {
      opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out', overwrite: 'auto',
    })
  })
}

function openModal(work, event) {
  triggerEl.value = event?.currentTarget ?? null
  activeModal.value = work
  document.body.style.overflow = 'hidden'
  nextTick(() => {
    modalBoxRef.value?.focus()
  })
}

function closeModal() {
  activeModal.value = null
  document.body.style.overflow = ''
  nextTick(() => {
    triggerEl.value?.focus()
  })
}

function onModalKeydown(e) {
  if (e.key === 'Escape') {
    closeModal()
    return
  }
  if (e.key === 'Tab' && modalBoxRef.value) {
    const focusable = modalBoxRef.value.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last?.focus() }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first?.focus() }
    }
  }
}

function onFilterResize() {
  updateFilterPill(activeFilter.value)
}

function onFilterKeydown(e) {
  const ids = categories.map(c => c.id)
  const idx = ids.indexOf(activeFilter.value)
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
    filterWorks(target)
    nextTick(() => filterBarRef.value?.querySelector(`[data-filter-id="${target}"]`)?.focus())
  }
}

let observer
onMounted(() => {
  window.addEventListener('resize', onFilterResize, { passive: true })
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!reducedMotion) {
        const ctx = sectionRef.value
        gsap.fromTo(ctx.querySelector('.works-label'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.7 })
        gsap.fromTo(ctx.querySelector('.works-heading'), { clipPath: 'inset(0 0 100% 0)', y: 14, opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out' })
        gsap.fromTo(ctx.querySelectorAll('.filter-btn'), { opacity: 0, y: 10 }, {
          opacity: 1, y: 0, duration: 0.5, stagger: 0.05, delay: 0.2,
          onComplete: () => updateFilterPill(activeFilter.value)
        })
        gsap.fromTo(ctx.querySelectorAll('.work-card'), { opacity: 0, y: 30, scale: 0.96 }, {
          opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.06, delay: 0.3, ease: 'power2.out'
        })
      } else {
        updateFilterPill(activeFilter.value)
      }
      observer.disconnect()
    }
  }, { threshold: 0.1 })
  if (sectionRef.value) observer.observe(sectionRef.value)
})
onUnmounted(() => {
  observer?.disconnect()
  window.removeEventListener('resize', onFilterResize)
  document.body.style.overflow = ''
})
</script>

<template>
  <section id="works" class="works-section" ref="sectionRef" aria-labelledby="works-heading">
    <div class="section-inner">
      <div class="section-header">
        <span class="works-label section-label">03 — Works</span>
        <h2 id="works-heading" class="works-heading section-heading">制作物</h2>
      </div>

      <div class="filter-bar" ref="filterBarRef" role="toolbar" aria-label="作品フィルター" @keydown="onFilterKeydown">
        <!-- Sliding pill indicator -->
        <span class="filter-pill" :style="filterPillStyle" aria-hidden="true" />

        <button
          v-for="cat in categories"
          :key="cat.id"
          class="filter-btn"
          :class="{ active: activeFilter === cat.id }"
          :data-filter-id="cat.id"
          :aria-pressed="activeFilter === cat.id"
          @click="filterWorks(cat.id)"
          data-cursor-hover
        >
          {{ cat.label }}
          <span class="filter-count">{{ categoryCounts[cat.id] }}</span>
        </button>
      </div>

      <div class="works-grid" :aria-label="`制作物一覧 ${filteredWorks.length}件`">
        <div
          v-for="work in filteredWorks"
          :key="work.id"
          class="work-card"
          role="button"
          tabindex="0"
          :style="{ '--wc': work.color + '66' }"
          :aria-label="`${work.title} の詳細を見る`"
          @click="openModal(work, $event)"
          @keydown.enter.space.prevent="openModal(work, $event)"
          data-cursor-hover
        >
          <div class="card-glow" :style="{ background: work.color + '1a' }" aria-hidden="true" />
          <div class="card-icon" aria-hidden="true" :style="{ color: work.color }"><component :is="work.icon" :size="32" :stroke-width="1.5" /></div>
          <div class="card-body">
            <div class="card-title-row">
              <h3 class="card-title">{{ work.title }}</h3>
              <span v-if="work.live" class="card-live-badge">Live</span>
            </div>
            <div class="card-tags">
              <span v-for="tag in work.tags" :key="tag" class="card-tag">{{ tag }}</span>
            </div>
          </div>
          <!-- Hover description preview -->
          <p class="card-desc-preview">{{ work.desc }}</p>
          <div class="card-line" :style="{ background: `linear-gradient(90deg, ${work.color}, transparent)` }" aria-hidden="true" />
          <div class="card-arrow" aria-hidden="true"><ArrowUpRight :size="16" :stroke-width="2" /></div>
        </div>
      </div>
    </div>

    <div class="section-bg-number" aria-hidden="true">03</div>

    <!-- Modal -->
    <Transition name="modal">
      <div
        v-if="activeModal"
        class="modal-overlay"
        @click.self="closeModal"
        @keydown="onModalKeydown"
        aria-modal="true"
        role="dialog"
        aria-labelledby="modal-title"
      >
        <div class="modal-box" ref="modalBoxRef" tabindex="-1">
          <button class="modal-close" @click="closeModal" data-cursor-hover aria-label="モーダルを閉じる">
            <svg viewBox="0 0 24 24" fill="none" width="20" height="20" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>

          <div class="modal-icon" aria-hidden="true" :style="{ color: activeModal.color }"><component :is="activeModal.icon" :size="48" :stroke-width="1.2" /></div>
          <h3 id="modal-title" class="modal-title">{{ activeModal.title }}</h3>

          <div class="modal-tags">
            <span v-for="tag in activeModal.tags" :key="tag" class="card-tag">{{ tag }}</span>
          </div>

          <p class="modal-desc">{{ activeModal.desc }}</p>

          <a
            v-if="activeModal.url && activeModal.url !== '#'"
            :href="activeModal.url"
            target="_blank"
            rel="noopener noreferrer"
            class="modal-link"
            data-cursor-hover
          >
            サイトを見る
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6m0 0v6m0-6L10 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </a>
          <div v-else class="modal-wip">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/>
              <path d="M12 8v4l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            公開準備中
          </div>
        </div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.works-section {
  position: relative;
  padding: 140px 0;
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

.filter-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 48px;
  flex-wrap: wrap;
  position: relative;
}

.filter-pill {
  position: absolute;
  border-radius: 50px;
  background: rgba(167, 139, 250, 0.15);
  border: 1px solid rgba(167, 139, 250, 0.35);
  pointer-events: none;
  z-index: 0;
  will-change: left, top, width, height;
  transition:
    left   0.35s cubic-bezier(0.34, 1.2, 0.64, 1),
    top    0.35s cubic-bezier(0.34, 1.2, 0.64, 1),
    width  0.35s cubic-bezier(0.34, 1.2, 0.64, 1),
    height 0.35s cubic-bezier(0.34, 1.2, 0.64, 1),
    opacity 0.3s;
}

.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 20px;
  border-radius: 50px;
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text-muted);
  font-size: 0.82rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  cursor: none;
  transition: color 0.25s, border-color 0.25s;
  font-family: var(--font-main);
  opacity: 0;
  position: relative;
  z-index: 1;
}

.filter-count {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  padding: 1px 6px;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--color-text-muted);
  transition: background 0.25s, color 0.25s;
}

.filter-btn.active .filter-count,
.filter-btn:hover .filter-count {
  background: rgba(167, 139, 250, 0.15);
  color: var(--color-accent2);
}

.filter-btn.active {
  border-color: rgba(167, 139, 250, 0.35);
  color: white;
  background: rgba(167, 139, 250, 0.12);
}

/* Pill overlays the button background — the slight double-alpha is imperceptible */
.filter-btn:hover:not(.active) {
  border-color: rgba(167, 139, 250, 0.4);
  color: var(--color-text);
}

.filter-btn:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 2px;
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.work-card {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 28px 24px;
  cursor: none;
  transition: border-color 0.3s, transform 0.25s, box-shadow 0.3s;
  overflow: hidden;
  opacity: 0;
  --wc: rgba(124, 106, 245, 0.4);
}

.work-card:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 3px;
  border-color: rgba(167, 139, 250, 0.4);
}

.work-card:hover {
  border-color: var(--wc);
  transform: translateY(-4px);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
}

.card-desc-preview {
  font-size: 0.76rem;
  line-height: 1.7;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
  margin-top: 12px;
  max-height: 0;
  overflow: hidden;
  opacity: 0;
  transition: max-height 0.35s ease, opacity 0.3s ease, margin-top 0.3s ease;
}

.work-card:hover .card-desc-preview {
  max-height: 80px;
  opacity: 1;
}

.card-glow {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}

.work-card:hover .card-glow {
  opacity: 1;
}

.card-icon {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  color: var(--color-accent2);
  transition: color 0.3s;
}

.work-card:hover .card-icon {
  color: white;
}

.card-body {
  margin-bottom: 8px;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: white;
  font-family: 'Noto Sans JP', sans-serif;
}

.card-live-badge {
  font-family: var(--font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #4ade80;
  border: 1px solid rgba(74, 222, 128, 0.35);
  background: rgba(74, 222, 128, 0.08);
  padding: 2px 7px;
  border-radius: 50px;
  flex-shrink: 0;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.card-tag {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  padding: 3px 10px;
  border-radius: 50px;
  background: rgba(124, 106, 245, 0.12);
  border: 1px solid rgba(124, 106, 245, 0.2);
  color: var(--color-accent2);
  letter-spacing: 0.05em;
}

.card-line {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  width: 0;
  transition: width 0.4s ease;
}

.work-card:hover .card-line {
  width: 60%;
}

.card-arrow {
  position: absolute;
  top: 24px;
  right: 24px;
  color: var(--color-text-muted);
  font-size: 1rem;
  transition: transform 0.3s, color 0.3s;
}

.work-card:hover .card-arrow {
  transform: translate(4px, -4px);
  color: var(--color-accent2);
}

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

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(12px);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-box {
  position: relative;
  background: var(--color-bg2);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 48px;
  max-width: 480px;
  width: 100%;
  outline: none;
  max-height: calc(100dvh - 80px);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.modal-close {
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  color: var(--color-text-muted);
  cursor: none;
  padding: 8px;
  border-radius: 8px;
  transition: color 0.2s, background 0.2s;
  display: flex;
}

.modal-close:hover {
  color: white;
  background: rgba(255, 255, 255, 0.05);
}

.modal-close:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 2px;
}

.modal-icon {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  color: var(--color-accent2);
}

.modal-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: white;
  margin-bottom: 16px;
  font-family: 'Noto Sans JP', sans-serif;
}

.modal-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 24px;
}

.modal-desc {
  font-size: 0.9rem;
  line-height: 1.8;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
  margin-bottom: 32px;
}

.modal-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  background: linear-gradient(135deg, var(--color-accent), var(--color-accent2));
  border-radius: 50px;
  color: white;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: none;
  transition: transform 0.2s, box-shadow 0.3s;
}

.modal-link:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(124, 106, 245, 0.4);
}

.modal-link:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}

.modal-wip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50px;
  color: var(--color-text-muted);
  font-size: 0.82rem;
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
  background: rgba(255, 255, 255, 0.03);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.28s ease;
}

.modal-enter-active .modal-box {
  transition: transform 0.32s cubic-bezier(0.34, 1.3, 0.64, 1), opacity 0.28s ease;
}

.modal-leave-active .modal-box {
  transition: transform 0.22s ease-in, opacity 0.22s ease-in;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-box {
  transform: scale(0.92) translateY(24px);
  opacity: 0;
}

.modal-leave-to .modal-box {
  transform: scale(0.95) translateY(12px);
  opacity: 0;
}

/* Touch devices: always show description since hover never fires */
@media (hover: none) {
  .card-desc-preview {
    max-height: 80px;
    opacity: 0.8;
  }
}

@media (max-width: 768px) {
  .section-inner {
    padding: 0 32px;
  }
  .works-grid {
    grid-template-columns: 1fr;
  }
  .modal-box {
    padding: 32px 24px;
  }
}
</style>
