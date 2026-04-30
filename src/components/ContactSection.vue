<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'
import { Check, X } from 'lucide-vue-next'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const sectionRef = ref(null)
const form = ref({ type: '', name: '', email: '', message: '' })
const submitted = ref(false)
const sending = ref(false)
const touched = ref({ name: false, email: false, type: false })

const MESSAGE_MAX = 500

const emailValid = computed(() => {
  if (!form.value.email) return null
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)
})

const messageChars = computed(() => form.value.message.length)

const contactTypes = [
  { value: 'job', label: 'お仕事の依頼' },
  { value: 'estimate', label: 'お見積り' },
  { value: 'consult', label: 'ご相談' },
  { value: 'chat', label: '雑談' },
]

function resetForm() {
  form.value     = { type: '', name: '', email: '', message: '' }
  touched.value  = { name: false, email: false, type: false }
  submitted.value = false
}

function handleSubmit() {
  // Mark all fields as touched to show errors
  touched.value.name  = true
  touched.value.email = true
  touched.value.type  = true

  // Guard: block if required fields invalid
  if (!form.value.type || !form.value.name || emailValid.value !== true) return

  sending.value = true
  const typeLabel = contactTypes.find(t => t.value === form.value.type)?.label ?? form.value.type
  const subject = encodeURIComponent(`[Portfolio] ${typeLabel} — ${form.value.name}`)
  const body = encodeURIComponent(
    `お名前: ${form.value.name}\nEmail: ${form.value.email}\n種類: ${typeLabel}\n\n${form.value.message}`
  )
  setTimeout(() => {
    window.location.href = `mailto:ahiroto1234@gmail.com?subject=${subject}&body=${body}`
    sending.value = false
    submitted.value = true
  }, 900)
}

let observer
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!reducedMotion) {
        const ctx = sectionRef.value
        gsap.fromTo(ctx.querySelector('.contact-label'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.7 })
        gsap.fromTo(ctx.querySelector('.contact-heading'), { clipPath: 'inset(0 0 100% 0)', y: 14, opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out' })
        gsap.fromTo(ctx.querySelector('.contact-sub'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.2 })
        gsap.fromTo(ctx.querySelector('.contact-info-card'), { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.75, delay: 0.3, ease: 'power2.out' })
        gsap.fromTo(ctx.querySelector('.contact-form-wrap'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.35, ease: 'power2.out' })
      }
      observer.disconnect()
    }
  }, { threshold: 0.15 })
  if (sectionRef.value) observer.observe(sectionRef.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section id="contact" class="contact-section" ref="sectionRef" aria-labelledby="contact-heading">
    <div class="section-inner">
      <div class="section-header">
        <span class="contact-label section-label">04 — Contact</span>
        <h2 id="contact-heading" class="contact-heading section-heading">お問い合わせ</h2>
        <p class="contact-sub">
          お仕事のご依頼やご相談など、お気軽にご連絡ください。<br>
          返信までにお時間をいただく場合がございます。
        </p>
      </div>

      <div class="contact-grid">
        <div class="contact-info-side">
          <div class="contact-info-card">
            <h3 class="info-card-title">Direct Contact</h3>
            <a href="mailto:ahiroto1234@gmail.com" class="email-link" data-cursor-hover>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" stroke="currentColor" stroke-width="1.5"/>
                <path d="M22 6l-10 7L2 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              ahiroto1234@gmail.com
            </a>

            <div class="contact-divider" />

            <h3 class="info-card-title">GitHub</h3>
            <a href="https://github.com/ojagao" target="_blank" rel="noopener noreferrer" class="github-link" data-cursor-hover>
              <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              @ojagao
            </a>
          </div>
        </div>

        <div class="contact-form-wrap">
          <Transition name="fade">
            <div v-if="submitted" class="success-msg" role="status" aria-live="polite">
              <div class="success-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" width="32" height="32" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="var(--color-accent2)" stroke-width="1.5"/>
                  <path d="M8 12l3 3 5-5" stroke="var(--color-accent2)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h3>送信完了</h3>
              <p>ありがとうございます。返信をお待ちください。</p>
              <button class="reset-btn" @click="resetForm" data-cursor-hover>
                もう一度送る
              </button>
            </div>

            <form v-else @submit.prevent="handleSubmit" class="contact-form" novalidate>
              <div class="form-group">
                <label id="contact-type-label" class="form-label">
                  <span class="required" aria-hidden="true">*</span> お問い合わせ内容
                </label>
                <div class="radio-group" role="group" aria-labelledby="contact-type-label">
                  <label
                    v-for="type in contactTypes"
                    :key="type.value"
                    class="radio-item"
                    :class="{ checked: form.type === type.value }"
                    data-cursor-hover
                  >
                    <input v-model="form.type" type="radio" :value="type.value" required @change="touched.type = true" />
                    {{ type.label }}
                  </label>
                </div>
                <span v-if="touched.type && !form.type" class="input-error" role="alert">お問い合わせ内容を選択してください</span>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="contact-name" class="form-label"><span class="required" aria-hidden="true">*</span> 名前</label>
                  <input
                    id="contact-name"
                    v-model="form.name"
                    type="text"
                    class="form-input"
                    :class="{ 'input-filled': form.name }"
                    placeholder="麻生 大翔"
                    required
                    :aria-invalid="touched.name && !form.name"
                    :aria-describedby="touched.name && !form.name ? 'contact-name-error' : undefined"
                    data-cursor-hover
                    @blur="touched.name = true"
                    autocomplete="name"
                  />
                  <span v-if="touched.name && !form.name" id="contact-name-error" class="input-error" role="alert">名前を入力してください</span>
                </div>
                <div class="form-group">
                  <label for="contact-email" class="form-label"><span class="required" aria-hidden="true">*</span> メールアドレス</label>
                  <div class="input-wrap">
                    <input
                      id="contact-email"
                      v-model="form.email"
                      type="email"
                      class="form-input"
                      :class="{
                        'input-filled': form.email,
                        'input-valid': emailValid === true,
                        'input-invalid': emailValid === false && touched.email,
                      }"
                      placeholder="info@example.com"
                      required
                      :aria-invalid="emailValid === false && touched.email"
                      :aria-describedby="emailValid === false && touched.email ? 'contact-email-error' : undefined"
                      data-cursor-hover
                      @blur="touched.email = true"
                      autocomplete="email"
                    />
                    <span v-if="emailValid === true" class="input-icon valid" aria-hidden="true"><Check :size="13" :stroke-width="2.5" /></span>
                    <span v-else-if="emailValid === false && touched.email" class="input-icon invalid" aria-hidden="true"><X :size="13" :stroke-width="2.5" /></span>
                  </div>
                  <span v-if="touched.email && emailValid === false" id="contact-email-error" class="input-error" role="alert">有効なメールアドレスを入力してください</span>
                </div>
              </div>

              <div class="form-group">
                <div class="label-row">
                  <label for="contact-message" class="form-label">お問い合わせ詳細</label>
                  <span class="char-count" aria-hidden="true" :class="{ warn: messageChars > MESSAGE_MAX * 0.85, over: messageChars > MESSAGE_MAX }">
                    {{ messageChars }} / {{ MESSAGE_MAX }}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  v-model="form.message"
                  class="form-textarea"
                  rows="5"
                  :maxlength="MESSAGE_MAX"
                  placeholder="例）こんなページを作りたいがいくらか、サイトの規模感のご相談等"
                  data-cursor-hover
                />
              </div>

              <div class="form-footer">
                <p class="form-note"><span class="required" aria-hidden="true">*</span><span class="visually-hidden">アスタリスク（*）</span>は必須項目です</p>
                <button type="submit" class="submit-btn" :disabled="sending" :aria-busy="sending" data-cursor-hover>
                  <span v-if="!sending">送信する</span>
                  <span v-else class="sending-spinner" aria-label="送信中" />
                </button>
              </div>
            </form>
          </Transition>
        </div>
      </div>
    </div>

    <footer class="site-footer" role="contentinfo">
      <div class="footer-inner">
        <div class="footer-left">
          <span class="footer-name">ASO<span class="footer-dot">.</span></span>
          <span class="footer-copy">© {{ new Date().getFullYear() }} Designed &amp; Built with Vue 3 + Three.js</span>
        </div>
        <div class="footer-right">
          <a href="https://github.com/ojagao" target="_blank" rel="noopener noreferrer" class="footer-link" aria-label="GitHub" data-cursor-hover>
            <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
            </svg>
            ojagao
          </a>
          <a href="mailto:ahiroto1234@gmail.com" class="footer-link" aria-label="メール" data-cursor-hover>
            <svg viewBox="0 0 24 24" fill="none" width="16" height="16" aria-hidden="true">
              <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" stroke="currentColor" stroke-width="1.5"/>
              <path d="M22 6l-10 7L2 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            Mail
          </a>
        </div>
      </div>
    </footer>

    <div class="section-bg-number" aria-hidden="true">04</div>
  </section>
</template>

<style scoped>
.contact-section {
  position: relative;
  padding: 140px 0 0;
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
  margin-bottom: 64px;
}

.contact-sub {
  font-size: 0.9rem;
  line-height: 1.8;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
  margin-top: 16px;
  opacity: 0;
}

.contact-grid {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 60px;
  align-items: start;
}

.contact-info-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 32px;
  opacity: 0;
}

.info-card-title {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  margin-bottom: 14px;
}

.email-link,
.github-link {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.82rem;
  color: var(--color-text);
  cursor: none;
  transition: color 0.2s;
  word-break: break-all;
}

.email-link:hover,
.github-link:hover {
  color: var(--color-accent2);
}

.email-link:focus-visible,
.github-link:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 3px;
  border-radius: 4px;
}

.contact-divider {
  height: 1px;
  background: var(--color-border);
  margin: 24px 0;
}

.contact-form-wrap {
  opacity: 0;
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.form-label {
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
}

.required {
  color: var(--color-accent2);
  margin-right: 4px;
}

.visually-hidden {
  position: absolute;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 50px;
  border: 1px solid var(--color-border);
  font-size: 0.82rem;
  color: var(--color-text-muted);
  cursor: none;
  transition: all 0.2s;
  font-family: 'Noto Sans JP', sans-serif;
}

/* Visually hidden but still in the accessibility tree for screen readers */
.radio-item input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.radio-item.checked,
.radio-item:hover {
  border-color: var(--color-accent2);
  color: white;
  background: rgba(167, 139, 250, 0.12);
}

/* Show focus ring on the label when its hidden radio is keyboard-focused */
.radio-item:has(input:focus-visible) {
  outline: 2px solid var(--color-accent2);
  outline-offset: 2px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-input,
.form-textarea {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 14px 16px;
  color: var(--color-text);
  font-size: 0.88rem;
  font-family: var(--font-main);
  outline: none;
  transition: border-color 0.25s, box-shadow 0.25s;
  resize: vertical;
  cursor: none;
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: var(--color-text-muted);
  opacity: 0.5;
}

.form-input:focus,
.form-textarea:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(124, 106, 245, 0.12);
}

.input-wrap {
  position: relative;
}

.input-wrap .form-input {
  width: 100%;
  padding-right: 36px;
}

.input-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  pointer-events: none;
}

.input-icon.valid   { color: #4ade80; }
.input-icon.invalid { color: #f87171; }

.input-valid   { border-color: rgba(74, 222, 128, 0.4) !important; }
.input-invalid,
.form-input[aria-invalid="true"] { border-color: rgba(248, 113, 113, 0.4) !important; }

.input-error {
  display: block;
  margin-top: 5px;
  font-size: 0.72rem;
  color: #f87171;
  font-family: 'Noto Sans JP', sans-serif;
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.char-count {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--color-text-muted);
  transition: color 0.2s;
}

.char-count.warn { color: #fb923c; }
.char-count.over { color: #f87171; }

.form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.form-note {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  font-family: 'Noto Sans JP', sans-serif;
}

.submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 40px;
  background: linear-gradient(135deg, var(--color-accent), var(--color-accent2));
  border: none;
  border-radius: 50px;
  color: white;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  cursor: none;
  font-family: var(--font-main);
  transition: transform 0.2s, box-shadow 0.3s, opacity 0.2s;
  min-width: 140px;
  min-height: 50px;
  position: relative;
  overflow: hidden;
}

.submit-btn::before {
  content: '';
  position: absolute;
  top: 0; left: -100%;
  width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
  transform: skewX(-20deg);
}

.submit-btn:hover:not(:disabled)::before {
  left: 140%;
  transition: left 0.55s ease;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(124, 106, 245, 0.4);
}

.submit-btn:disabled {
  opacity: 0.7;
}

.submit-btn:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}

.sending-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.success-msg {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 40px 0;
}

.success-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  background: rgba(167, 139, 250, 0.1);
  border-radius: 50%;
  border: 1px solid rgba(167, 139, 250, 0.3);
}

.success-msg h3 {
  font-size: 1.4rem;
  color: white;
  font-family: 'Noto Sans JP', sans-serif;
}

.success-msg p {
  color: var(--color-text-muted);
  font-size: 0.9rem;
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
  line-height: 1.7;
}

.reset-btn {
  margin-top: 8px;
  padding: 10px 24px;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: 50px;
  color: var(--color-text-muted);
  font-size: 0.82rem;
  font-family: var(--font-main);
  cursor: none;
  transition: border-color 0.25s, color 0.25s, background 0.25s;
}

.reset-btn:hover {
  border-color: var(--color-accent2);
  color: white;
  background: rgba(167, 139, 250, 0.08);
}

.reset-btn:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 3px;
}

.site-footer {
  margin-top: 120px;
  border-top: 1px solid var(--color-border);
  padding: 32px 80px;
}

.footer-inner {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.footer-name {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 700;
  color: white;
  letter-spacing: 0.1em;
}

.footer-dot {
  color: var(--color-accent2);
}

.footer-copy {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--color-text-muted);
  letter-spacing: 0.03em;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--color-text-muted);
  letter-spacing: 0.06em;
  transition: color 0.2s;
  cursor: none;
}

.footer-link:hover {
  color: var(--color-accent2);
}

.footer-link:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 3px;
  border-radius: 3px;
}

.section-bg-number {
  position: absolute;
  left: -20px;
  top: 40%;
  font-family: var(--font-mono);
  font-size: clamp(6rem, 12vw, 14rem);
  font-weight: 700;
  color: rgba(124, 106, 245, 0.04);
  pointer-events: none;
  user-select: none;
  line-height: 1;
}

.fade-enter-active,
.fade-leave-active { transition: opacity 0.4s; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }

@media (max-width: 900px) {
  .contact-grid {
    grid-template-columns: 1fr;
  }

  .section-inner {
    padding: 0 32px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .form-textarea {
    resize: none;
  }

  .site-footer {
    padding: 28px 32px;
  }

  .footer-inner {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}
</style>
