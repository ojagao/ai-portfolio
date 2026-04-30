<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import gsap from 'gsap'

const canvasRef = ref(null)
const heroRef = ref(null)

// Split name into individual character spans for animated reveal
const nameJaChars = '麻生 大翔'.split('')
const nameEnChars = 'ASO HIROTO'.split('')

// Typewriter cycling role
const roles = [
  'Full-Stack Engineer',
  'Product Developer',
  'AWS Architect',
  'Creative Coder',
]
const typedRole = ref('')
const roleIndex = ref(0)
let typeTimer = null

function typeRole() {
  const role = roles[roleIndex.value]
  let charIdx = 0
  typedRole.value = ''

  function typeChar() {
    if (charIdx <= role.length) {
      typedRole.value = role.slice(0, charIdx++)
      typeTimer = setTimeout(typeChar, 60)
    } else {
      // Hold full text then erase
      typeTimer = setTimeout(eraseRole, 2000)
    }
  }

  function eraseRole() {
    let len = typedRole.value.length
    function erase() {
      if (len > 0) {
        typedRole.value = typedRole.value.slice(0, --len)
        typeTimer = setTimeout(erase, 35)
      } else {
        roleIndex.value = (roleIndex.value + 1) % roles.length
        typeTimer = setTimeout(typeRole, 350)
      }
    }
    erase()
  }

  typeChar()
}

let renderer, scene, camera, particleMat, nebulaMat, coreMat, galaxyGroup, animId
let mouseX = 0, mouseY = 0
let targetMouseX = 0, targetMouseY = 0
let paused = false
let heroVisible = true
let heroObserver = null

const reducedMotion = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollToAbout() {
  document.getElementById('career')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
}

function scrollToContact() {
  document.getElementById('contact')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
}

// ─── Shaders ──────────────────────────────────────────────────────────────────

// Galaxy-orbit vertex: Kepler orbital mechanics along spiral arms
const VERT_SHADER = /* glsl */`
  uniform float uTime;
  uniform vec2  uMouse;
  attribute float aSize;
  attribute float aOffset;
  attribute float aSpeed;
  attribute float aRadius;
  attribute float aArm;
  attribute float aScatter;
  varying float vAlpha;
  varying float vDist;
  varying float vRadius;

  void main() {
    float r = aRadius;
    // Kepler angular velocity: omega ~ 1/sqrt(r)  (differential rotation like a real galaxy)
    float omega  = 0.18 / sqrt(r + 0.2);
    float armOff = aArm * 3.14159265;
    float angle  = armOff + r * 0.65 + aOffset * 0.15 + omega * uTime * aSpeed;

    float x = r * cos(angle) + aScatter;
    float y = r * sin(angle) * 0.28 + aScatter * 0.28;
    float z = aOffset * 0.06 / (r + 0.8);

    // Subtle turbulence rippling through the arms
    float toff = uTime * 0.14 + aOffset;
    x += sin(toff * 0.8 + r * 0.55) * 0.055;
    y += cos(toff * 0.6 + r * 0.40) * 0.040;
    z += sin(toff * 1.0 + angle)    * 0.060 * (1.0 / (r + 1.0));

    vec3 pos = vec3(x, y, z);

    // Gaussian mouse repulsion — much smoother than linear cutoff
    vec2 diff = pos.xy - uMouse * 3.8;
    float dist = length(diff);
    float repulsion = exp(-dist * dist * 0.42) * 1.05;
    if (dist > 0.001) pos.xy += normalize(diff) * repulsion;
    vDist = dist;

    vAlpha  = (0.35 + 0.65 * (1.0 - clamp(r / 7.8, 0.0, 1.0)))
            * smoothstep(4.0, 1.5, abs(pos.z));
    vRadius = r;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (340.0 / -mvPos.z);
    gl_Position  = projectionMatrix * mvPos;
  }
`

// Particle frag: radius-based palette, chromatic hint, mouse glow
const FRAG_SHADER = /* glsl */`
  uniform float uTime;
  uniform vec2  uResolution;
  varying float vAlpha;
  varying float vDist;
  varying float vRadius;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core  = smoothstep(0.5,  0.00, d);
    float glow  = smoothstep(0.5,  0.08, d) * 0.72;
    float alpha = (core * 0.68 + glow * 0.32) * vAlpha;

    // Color: core stars = near-white, mid = electric purple, rim = cyan
    float rn = clamp(vRadius / 7.8, 0.0, 1.0);
    vec3 coreC  = vec3(0.94, 0.91, 1.00);
    vec3 midC   = vec3(0.48, 0.36, 1.00);
    vec3 outerC = vec3(0.13, 0.62, 0.98);
    vec3 color  = mix(coreC, midC, min(rn * 2.0, 1.0));
    color       = mix(color, outerC, smoothstep(0.5, 1.0, rn));

    // Subtle chromatic aberration at particle edge
    float ca = 0.025 * smoothstep(0.18, 0.5, d);
    color.r  += ca * 0.35;
    color.b  -= ca * 0.20;

    // Mouse proximity — brighten + enlarge
    float prox  = exp(-vDist * vDist * 0.20);
    color       = mix(color, vec3(1.0), prox * 0.28);
    alpha      *= (1.0 + prox * 0.30);

    gl_FragColor = vec4(color, alpha * 0.92);
  }
`

// Aurora nebula: 6-octave domain-warped FBM + 5-stop palette
const NEBULA_FRAG = /* glsl */`
  uniform float uTime;
  varying vec2  vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  mat2 rot2(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
  float fbm(vec2 p){
    float v=0.0, a=0.5;
    for(int i=0;i<6;i++){
      v += a * noise(p);
      p  = rot2(0.5) * p * 2.02 + vec2(float(i)*1.7, float(i)*0.93);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv - 0.5;
    float t = uTime * 0.032;

    // Two-level domain warp for truly organic nebula clouds
    vec2 q = vec2(fbm(uv*1.6  + vec2(t,        t*0.65)),
                  fbm(uv*1.6  + vec2(t*0.78+5.2, t*0.55+1.3)));
    vec2 r = vec2(fbm(uv*2.1  + 2.8*q + vec2(t*0.5,  1.7)),
                  fbm(uv*2.1  + 2.8*q + vec2(t*0.35+8.3, 2.8)));
    float f = fbm(uv*2.9 + 3.2*r);

    float vignette = 1.0 - smoothstep(0.0, 0.70, length(uv)*1.5);

    // 5-stop aurora palette: void → deep purple → electric violet → deep blue → aurora cyan
    vec3 void_  = vec3(0.02, 0.01, 0.08);
    vec3 deep   = vec3(0.07, 0.02, 0.24);
    vec3 violet = vec3(0.16, 0.06, 0.50);
    vec3 blue   = vec3(0.04, 0.22, 0.58);
    vec3 aurora = vec3(0.06, 0.46, 0.74);

    vec3 col = void_;
    col = mix(col, deep,   smoothstep(0.10, 0.32, f));
    col = mix(col, violet, smoothstep(0.28, 0.52, f));
    col = mix(col, blue,   smoothstep(0.44, 0.68, f*(q.x+0.55)));
    col = mix(col, aurora, smoothstep(0.60, 0.88, f*r.y+0.08));

    // High-freq shimmer (faint star-field sparkle)
    float shimmer = noise(uv*20.0 + vec2(t*5.0, t*3.5)) * 0.055;
    col += vec3(shimmer*0.30, shimmer*0.38, shimmer);

    float alpha = (f * 0.52 + shimmer * 0.28) * vignette;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.80));
  }
`

// Central portal / glowing core — concentric rings that pulse
const CORE_FRAG = /* glsl */`
  uniform float uTime;
  varying vec2  vUv;

  void main() {
    vec2 uv = vUv - 0.5;
    float d = length(uv);

    float p1 = 0.88 + 0.12 * sin(uTime * 1.3);
    float p2 = 0.90 + 0.10 * sin(uTime * 2.0 + 1.0);
    float p3 = 0.85 + 0.15 * sin(uTime * 0.8 + 2.1);

    float ring1 = smoothstep(0.10, 0.06, abs(d - 0.07)) * 0.90 * p1;
    float ring2 = smoothstep(0.07, 0.03, abs(d - 0.19)) * 0.55 * p2;
    float ring3 = smoothstep(0.06, 0.02, abs(d - 0.34)) * 0.28 * p3;
    float core  = smoothstep(0.07, 0.0,  d)             * 0.95;
    float halo  = smoothstep(0.50, 0.0,  d)             * 0.20;

    float total = core + ring1 + ring2 + ring3 + halo;

    vec3 innerC = vec3(0.96, 0.92, 1.00);
    vec3 ringC1 = vec3(0.62, 0.40, 1.00);
    vec3 ringC2 = vec3(0.22, 0.52, 1.00);
    vec3 haloC  = vec3(0.10, 0.36, 0.82);

    vec3 col = haloC;
    col = mix(col, ringC2, ring2 + ring3);
    col = mix(col, ringC1, ring1);
    col = mix(col, innerC, core);

    gl_FragColor = vec4(col, clamp(total, 0.0, 0.92));
  }
`

const UV_VERT = /* glsl */`
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`

// ─── Three.js init ────────────────────────────────────────────────────────────

function initThree() {
  const canvas = canvasRef.value
  const W = window.innerWidth, H = window.innerHeight

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setSize(W, H)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  scene  = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100)
  camera.position.z = 5

  galaxyGroup = new THREE.Group()
  scene.add(galaxyGroup)

  buildGalaxyParticles(W, H)
  buildNebulaPlane()
  buildCoreGlow()
}

function buildGalaxyParticles(W, H) {
  const isMobile = W < 768
  const count    = isMobile ? 1600 : 3200

  const positions = new Float32Array(count * 3)
  const sizes     = new Float32Array(count)
  const offsets   = new Float32Array(count)
  const speeds    = new Float32Array(count)
  const radii     = new Float32Array(count)
  const arms      = new Float32Array(count)
  const scatters  = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const arm = i % 2
    // Power-law radius — more stars near center (like a real galaxy)
    const r   = Math.pow(Math.random(), 0.55) * 7.8 + 0.25
    const scatter = (Math.random() - 0.5) * 1.4 * Math.sqrt(r / 7.8)
    const spiralCoeff = 0.65
    const armAngle = arm * Math.PI
    const angle = armAngle + r * spiralCoeff + (Math.random() - 0.5) * 0.25

    positions[i*3]     = r * Math.cos(angle) + scatter
    positions[i*3 + 1] = r * Math.sin(angle) * 0.28 + scatter * 0.28
    positions[i*3 + 2] = (Math.random() - 0.5) * 0.8 * (1 / (r + 0.6))

    sizes[i]    = Math.random() * 2.4 + 0.5
    offsets[i]  = Math.random() * Math.PI * 2
    speeds[i]   = Math.random() * 0.55 + 0.30
    radii[i]    = r
    arms[i]     = arm
    scatters[i] = scatter
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aSize',    new THREE.BufferAttribute(sizes,     1))
  geo.setAttribute('aOffset',  new THREE.BufferAttribute(offsets,   1))
  geo.setAttribute('aSpeed',   new THREE.BufferAttribute(speeds,    1))
  geo.setAttribute('aRadius',  new THREE.BufferAttribute(radii,     1))
  geo.setAttribute('aArm',     new THREE.BufferAttribute(arms,      1))
  geo.setAttribute('aScatter', new THREE.BufferAttribute(scatters,  1))

  particleMat = new THREE.ShaderMaterial({
    vertexShader:   VERT_SHADER,
    fragmentShader: FRAG_SHADER,
    uniforms: {
      uTime:       { value: 0 },
      uMouse:      { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(W, H) },
    },
    transparent: true,
    depthWrite:  false,
    blending:    THREE.AdditiveBlending,
  })

  galaxyGroup.add(new THREE.Points(geo, particleMat))
}

function buildNebulaPlane() {
  const geo = new THREE.PlaneGeometry(24, 24)
  nebulaMat = new THREE.ShaderMaterial({
    vertexShader:   UV_VERT,
    fragmentShader: NEBULA_FRAG,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite:  false,
    blending:    THREE.AdditiveBlending,
    side:        THREE.DoubleSide,
  })
  const plane = new THREE.Mesh(geo, nebulaMat)
  plane.position.z = -3.5
  scene.add(plane)
}

function buildCoreGlow() {
  // Slightly larger plane so the halo has room
  const geo = new THREE.PlaneGeometry(4.5, 4.5)
  coreMat = new THREE.ShaderMaterial({
    vertexShader:   UV_VERT,
    fragmentShader: CORE_FRAG,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite:  false,
    blending:    THREE.AdditiveBlending,
    side:        THREE.DoubleSide,
  })
  const mesh = new THREE.Mesh(geo, coreMat)
  mesh.position.z = -0.5
  scene.add(mesh)
}

// ─── Animation loop ───────────────────────────────────────────────────────────

function animate() {
  animId = requestAnimationFrame(animate)
  if (paused || !heroVisible) return

  const t = performance.now() * 0.001

  // Smooth mouse interpolation for buttery camera movement
  mouseX += (targetMouseX - mouseX) * 0.055
  mouseY += (targetMouseY - mouseY) * 0.055

  // Update uniforms
  particleMat.uniforms.uTime.value  = t
  particleMat.uniforms.uMouse.value.set(mouseX, mouseY)
  nebulaMat.uniforms.uTime.value    = t
  coreMat.uniforms.uTime.value      = t

  // Camera orbit: mouse tilts the view
  camera.position.x += (mouseX * 0.55 - camera.position.x) * 0.035
  camera.position.y += (-mouseY * 0.30 - camera.position.y) * 0.030
  camera.lookAt(0, 0, 0)

  // Galaxy group rotation:
  //   - constant slow spin around Y (face-on view with slight tilt)
  //   - X tilt smoothly follows mouse (lerped to avoid snapping)
  galaxyGroup.rotation.y += 0.0035
  const targetRX = -0.38 + mouseY * 0.09
  galaxyGroup.rotation.x += (targetRX - galaxyGroup.rotation.x) * 0.04

  renderer.render(scene, camera)
}

// ─── Event handlers ───────────────────────────────────────────────────────────

function onMouseMove(e) {
  targetMouseX = (e.clientX / window.innerWidth)  * 2 - 1
  targetMouseY = (e.clientY / window.innerHeight) * 2 - 1
}

function onTouchMove(e) {
  if (!e.touches[0]) return
  targetMouseX = (e.touches[0].clientX / window.innerWidth)  * 2 - 1
  targetMouseY = (e.touches[0].clientY / window.innerHeight) * 2 - 1
}

function onResize() {
  const W = window.innerWidth, H = window.innerHeight
  camera.aspect = W / H
  camera.updateProjectionMatrix()
  renderer.setSize(W, H)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  particleMat.uniforms.uResolution.value.set(W, H)
}

function onVisibility() {
  paused = document.hidden
}

function onHeroScroll() {
  if (!heroRef.value) return
  const scrollY = window.scrollY
  const heroH   = heroRef.value.offsetHeight
  if (scrollY > heroH) return
  // Skip parallax transform when motion is reduced — only fade the scroll hint
  if (!reducedMotion) {
    const progress = scrollY / heroH
    const content  = heroRef.value.querySelector('.hero-content')
    if (content) content.style.transform = `translateY(${progress * 60}px)`
  }
  const progress = scrollY / heroH
  const hint = heroRef.value.querySelector('.hero-scroll-hint')
  if (hint) hint.style.opacity = String(1 - progress * 3)
}

// ─── Lifecycle ────────────────────────────────────────────────────────────────

onMounted(() => {
  // Skip heavy Three.js if user prefers reduced motion
  if (!reducedMotion) {
    initThree()
    animate()
  }

  // Pause render when hero scrolls out of viewport
  heroObserver = new IntersectionObserver(
    ([entry]) => { heroVisible = entry.isIntersecting },
    { threshold: 0 }
  )
  if (heroRef.value) heroObserver.observe(heroRef.value)

  window.addEventListener('mousemove',   onMouseMove,  { passive: true })
  window.addEventListener('touchmove',   onTouchMove,  { passive: true })
  window.addEventListener('resize',      onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)

  // Scroll parallax on hero content
  window.addEventListener('scroll', onHeroScroll, { passive: true })

  // Start typewriter after intro animation completes (skip if reduced motion)
  if (!reducedMotion) typeTimer = setTimeout(typeRole, 2800)

  // Under reduced motion, CSS already sets all hero elements to opacity:1/transform:none.
  // Running GSAP fromTo would set inline opacity:0 which overrides the !important CSS rules.
  if (!reducedMotion) {
    // Intro sequence — fires after LoadingScreen (~2.2 s total)
    const tl = gsap.timeline({ delay: 2.0 })
    const heroContent = heroRef.value.querySelector('.hero-content')

    // Reveal the content wrapper first (opacity only, no y — children do the movement)
    tl.set(heroContent, { opacity: 1 })
      // Available status chip fades in first
      .fromTo(heroContent.querySelector('.hero-status'),
        { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' })
      // Tag line slides up
      .fromTo(heroContent.querySelector('.hero-tag'),
        { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.2')
      // Japanese name chars cascade up with clip-path
      .fromTo(heroContent.querySelectorAll('.char-ja'),
        { opacity: 0, y: 40, rotateX: -60 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.65, stagger: 0.045, ease: 'power3.out' },
        '-=0.15')
      // English name chars
      .fromTo(heroContent.querySelectorAll('.char-en'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.030, ease: 'power2.out' },
        '-=0.35')
      // Desc + badges together
      .fromTo([heroContent.querySelector('.hero-desc'), heroContent.querySelector('.hero-badges')],
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power2.out' },
        '-=0.2')
      // CTA buttons
      .fromTo(heroContent.querySelectorAll('.hero-cta > *'),
        { opacity: 0, y: 16, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.10, ease: 'back.out(1.4)' },
        '-=0.3')
      // Scroll hint + social
      .fromTo(heroRef.value.querySelector('.hero-scroll-hint'),
        { opacity: 0 }, { opacity: 1, duration: 0.9 }, '-=0.2')
      .fromTo(heroRef.value.querySelector('.hero-social'),
        { opacity: 0, x: 12 }, { opacity: 1, x: 0, duration: 0.7 }, '-=0.7')
  }
})

onUnmounted(() => {
  clearTimeout(typeTimer)
  cancelAnimationFrame(animId)
  heroObserver?.disconnect()
  window.removeEventListener('mousemove',  onMouseMove)
  window.removeEventListener('touchmove',  onTouchMove)
  window.removeEventListener('resize',     onResize)
  window.removeEventListener('scroll',     onHeroScroll)
  document.removeEventListener('visibilitychange', onVisibility)

  scene?.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) {
      if (obj.material.uniforms) {
        Object.values(obj.material.uniforms).forEach(u => {
          if (u?.value?.dispose) u.value.dispose()
        })
      }
      obj.material.dispose()
    }
  })
  renderer?.dispose()
})
</script>

<template>
  <section id="hero" class="hero" ref="heroRef" aria-labelledby="hero-heading">
    <canvas ref="canvasRef" class="hero-canvas" role="presentation" aria-hidden="true" />
    <div class="hero-scanlines" aria-hidden="true" />
    <div class="hero-vignette"  aria-hidden="true" />
    <div class="hero-bottom-fade" aria-hidden="true" />

    <div class="hero-content">
      <div class="hero-status" aria-label="現在新規プロジェクト受付中">
        <span class="status-dot" aria-hidden="true" />
        Available for new projects
      </div>
      <p class="hero-tag">
        <span class="tag-dot" aria-hidden="true" />
        <span class="typed-role" aria-hidden="true">{{ typedRole }}<span class="cursor-blink">|</span></span>
        <span class="visually-hidden">Full-Stack Engineer / Product Developer / AWS Architect</span>
      </p>

      <h1 id="hero-heading" class="hero-name">
        <span class="name-ja" aria-label="麻生 大翔">
          <span
            v-for="(ch, i) in nameJaChars"
            :key="i"
            class="char-ja"
            :class="{ 'char-space': ch === ' ' }"
            aria-hidden="true"
          >{{ ch === ' ' ? '\u00a0' : ch }}</span>
        </span>
        <span class="name-en" aria-label="ASO HIROTO">
          <span
            v-for="(ch, i) in nameEnChars"
            :key="i"
            class="char-en"
            :class="{ 'char-space': ch === ' ' }"
            aria-hidden="true"
          >{{ ch === ' ' ? '\u00a0' : ch }}</span>
        </span>
      </h1>

      <p class="hero-desc">
        Frontend 4yr · Backend 2yr · AWS Infrastructure 2yr<br>
        コードを書くだけでなく、プロダクトを作り・売れる形にするエンジニア。
      </p>

      <div class="hero-badges">
        <span class="badge">Vue / Nuxt</span>
        <span class="badge">React / Next</span>
        <span class="badge">Rails / NestJS</span>
        <span class="badge">AWS</span>
      </div>

      <div class="hero-cta">
        <button class="btn-primary" @click="scrollToAbout" data-cursor-hover>
          My Story
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="btn-outline" @click="scrollToContact" data-cursor-hover>
          Contact
        </button>
      </div>
    </div>

    <div class="hero-scroll-hint" aria-hidden="true">
      <span>Scroll</span>
      <div class="scroll-line" />
    </div>

    <div class="hero-social">
      <a href="https://github.com/ojagao" target="_blank" rel="noopener noreferrer"
         class="social-link" data-cursor-hover aria-label="GitHub プロフィール">
        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483
            0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466
            -.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832
            .092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688
            -.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844
            a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651
            .64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855
            0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017
            C22 6.484 17.522 2 12 2z"/>
        </svg>
      </a>
      <span class="social-divider" aria-hidden="true" />
      <a href="mailto:ahiroto1234@gmail.com" class="social-link" data-cursor-hover aria-label="メールを送る">
        <svg viewBox="0 0 24 24" fill="none" width="20" height="20" aria-hidden="true">
          <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" stroke="currentColor" stroke-width="1.5"/>
          <path d="M22 6l-10 7L2 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </a>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 600px;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.hero-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* Fallback gradient background when Three.js is skipped (reduced-motion) */
@media (prefers-reduced-motion: reduce) {
  .hero {
    background: radial-gradient(ellipse 80% 60% at 60% 40%,
      rgba(124, 106, 245, 0.18) 0%,
      rgba(56, 189, 248, 0.08) 45%,
      transparent 70%),
      var(--color-bg);
  }

  /* Skip all opacity-0 initial states — show content immediately */
  .hero-content,
  .hero-status,
  .hero-tag,
  .hero-desc,
  .hero-badges,
  .hero-scroll-hint,
  .hero-social,
  .char-ja,
  .char-en {
    opacity: 1 !important;
    transform: none !important;
  }
}

/* Bottom gradient — softens the cut between hero canvas and next section */
.hero-bottom-fade {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 180px;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent 0%, var(--color-bg) 100%);
}

/* Subtle scanline texture */
.hero-scanlines {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.025) 2px,
    rgba(0, 0, 0, 0.025) 4px
  );
}

/* Radial vignette to darken edges */
.hero-vignette {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: radial-gradient(
    ellipse 80% 70% at 50% 50%,
    transparent 40%,
    rgba(6, 6, 15, 0.65) 100%
  );
}

.hero-content {
  position: relative;
  z-index: 2;
  padding: 0 80px;
  max-width: 900px;
  opacity: 0;
}

.hero-tag,
.hero-desc,
.hero-badges {
  opacity: 0;
}

/* Available-for-work status chip */
.hero-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px 6px 10px;
  border-radius: 50px;
  border: 1px solid rgba(74, 222, 128, 0.3);
  background: rgba(74, 222, 128, 0.06);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #4ade80;
  margin-bottom: 20px;
  opacity: 0;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
  flex-shrink: 0;
  animation: statusPulse 2s ease-in-out infinite;
}

@keyframes statusPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.5); }
  50%       { box-shadow: 0 0 0 6px rgba(74, 222, 128, 0); }
}

.hero-tag {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-accent2);
  margin-bottom: 28px;
}

.tag-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-accent2);
  display: inline-block;
  animation: pulse 2s ease-in-out infinite;
  flex-shrink: 0;
}

.typed-role {
  min-width: 1ch;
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

.cursor-blink {
  color: var(--color-accent2);
  font-weight: 300;
  animation: blink 1s step-end infinite;
  margin-left: 1px;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(167, 139, 250, 0.7); }
  50%       { box-shadow: 0 0 0 8px rgba(167, 139, 250, 0); }
}

.hero-name {
  display: flex;
  flex-direction: column;
  margin-bottom: 22px;
}

.name-ja {
  font-family: 'Noto Sans JP', sans-serif;
  font-size: clamp(2.2rem, 5vw, 3.8rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: 0.06em;
  display: block;
  perspective: 600px;
  background: linear-gradient(135deg, #ffffff 0%, #c4b5fd 55%, #67e8f9 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.char-ja {
  display: inline-block;
  opacity: 0;
  transform-origin: bottom center;
  will-change: transform, opacity;
}

.name-en {
  font-family: 'Space Mono', monospace;
  font-size: clamp(0.9rem, 2vw, 1.3rem);
  font-weight: 400;
  color: var(--color-text-muted);
  letter-spacing: 0.25em;
  margin-top: 6px;
  display: block;
}

.char-en {
  display: inline-block;
  opacity: 0;
  will-change: transform, opacity;
}

.char-space {
  display: inline-block;
  width: 0.35em;
}

.hero-desc {
  font-size: clamp(0.9rem, 1.5vw, 1.05rem);
  line-height: 1.95;
  color: var(--color-text-muted);
  margin-bottom: 22px;
  font-family: 'Noto Sans JP', sans-serif;
  font-weight: 300;
}

.hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 36px;
}

.badge {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  padding: 5px 12px;
  border-radius: 4px;
  background: rgba(124, 106, 245, 0.1);
  border: 1px solid rgba(124, 106, 245, 0.25);
  color: var(--color-accent2);
  letter-spacing: 0.06em;
}

.hero-cta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  background: linear-gradient(135deg, var(--color-accent), var(--color-accent2));
  border: none;
  border-radius: 50px;
  color: white;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  cursor: none;
  transition: transform 0.2s, box-shadow 0.3s;
  font-family: var(--font-main);
  will-change: transform;
  position: relative;
  overflow: hidden;
}
.btn-primary::before {
  content: '';
  position: absolute;
  top: 0; left: -100%;
  width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
  transform: skewX(-20deg);
  transition: none;
}

.btn-primary:hover::before {
  left: 140%;
  transition: left 0.55s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(124, 106, 245, 0.45);
}
.btn-primary:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 4px;
}

.btn-outline {
  display: inline-flex;
  align-items: center;
  padding: 14px 32px;
  background: transparent;
  border: 1px solid rgba(124, 106, 245, 0.5);
  border-radius: 50px;
  color: var(--color-text);
  font-size: 0.9rem;
  font-weight: 600;
  font-family: var(--font-main);
  letter-spacing: 0.05em;
  cursor: none;
  transition: border-color 0.3s, background 0.3s, transform 0.2s;
  will-change: transform;
}
.btn-outline:hover {
  border-color: var(--color-accent2);
  background: rgba(124, 106, 245, 0.1);
  transform: translateY(-2px);
}
.btn-outline:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 4px;
}

/* Scroll hint */
.hero-scroll-hint {
  position: absolute;
  bottom: 40px;
  left: 80px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 16px;
  opacity: 0;
  will-change: opacity;
}
.hero-scroll-hint span {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}
.scroll-line {
  width: 48px;
  height: 1px;
  background: linear-gradient(90deg, var(--color-accent2), transparent);
  position: relative;
  overflow: hidden;
}
.scroll-line::after {
  content: '';
  position: absolute;
  top: 0; left: -100%;
  width: 100%; height: 100%;
  background: white;
  animation: scrollLine 2.5s ease-in-out infinite;
}
@keyframes scrollLine {
  0%   { left: -100%; }
  100% { left: 100%; }
}

/* Social links */
.hero-social {
  position: absolute;
  right: 40px;
  bottom: 40px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 12px;
  opacity: 0;
  will-change: opacity, transform;
}
.social-link {
  color: var(--color-text-muted);
  transition: color 0.2s, transform 0.2s;
  display: flex;
  align-items: center;
}
.social-link:hover {
  color: var(--color-accent2);
  transform: translateY(-2px);
}
.social-link:focus-visible {
  outline: 2px solid var(--color-accent2);
  outline-offset: 4px;
  border-radius: 4px;
}

.social-divider {
  display: block;
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.12);
  margin: 2px auto;
}

/* Mobile */
@media (max-width: 768px) {
  .hero-content   { padding: 0 32px; }
  .hero-scroll-hint { left: 32px; bottom: 32px; }
  .hero-social      { right: 32px; bottom: 32px; }
}
</style>
