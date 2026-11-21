<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useAuth } from '@/stores/auth';

const auth = useAuth();

const images = [
  { src: new URL('@/components/images/Orange.jpg', import.meta.url).href, alt: 'Orange', emoji: '🍊' },
  { src: new URL('@/components/images/Pheech.jpg', import.meta.url).href, alt: 'Peach', emoji: '🍑' },
  { src: new URL('@/components/images/Kulean.jpg', import.meta.url).href, alt: 'Lychee', emoji: '🍒' },
  { src: new URL('@/components/images/Mengo.jpg', import.meta.url).href, alt: 'Mango', emoji: '🥭' },
  { src: new URL('@/components/images/TraBak.jpg', import.meta.url).href, alt: 'Guava', emoji: '🍐' },
  { src: new URL('@/components/images/Melone.jpg', import.meta.url).href, alt: 'Melon', emoji: '🍈' },
];

const currentIndex = ref(0);
let intervalId = null;

function startSlideshow() {
  intervalId = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % images.length;
  }, 4500);
}

function goToSlide(index) {
  currentIndex.value = index;
  clearInterval(intervalId);
  startSlideshow();
}

onMounted(startSlideshow);
onUnmounted(() => clearInterval(intervalId));

const firstName = computed(() => (auth.user?.name || '').split(' ')[0]);
const current = computed(() => images[currentIndex.value]);
</script>

<template>
  <section class="welcome">
    <div class="welcome__inner">
      <div class="copy">
        <span class="hello reveal">
          <span class="hello__dot" />
          {{ firstName ? `Welcome back, ${firstName} 👋` : 'Fresh picks, just for you' }}
        </span>

        <h1 class="reveal reveal-1">
          Shop fresh.<br>
          <span class="text-gradient">Grow your day.</span>
        </h1>
        <p class="lead reveal reveal-2">
          Quality products at great prices. Add to your cart in a tap, save favourites to your wishlist
          and follow every order from checkout to delivery.
        </p>

        <div class="cta reveal reveal-3">
          <RouterLink class="button button--lg" to="/products">
            Start shopping
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
          </RouterLink>
          <RouterLink class="button button--ghost button--lg" to="/promotions"><AppIcon name="tag" /> See deals</RouterLink>
        </div>

        <ul class="perks reveal reveal-4">
          <li><span>🛒</span> Quick checkout</li>
          <li><span>❤️</span> Wishlist</li>
          <li><span>📦</span> Order tracking</li>
        </ul>
      </div>

      <div class="visual reveal reveal-2">
        <div class="blob" aria-hidden="true" />
        <div class="frame">
          <TransitionGroup name="slide">
            <img
              v-for="(image, index) in images"
              v-show="index === currentIndex"
              :key="image.src"
              :src="image.src"
              :alt="image.alt"
              class="frame__img"
            >
          </TransitionGroup>
          <div class="frame__shade" />
          <div class="frame__caption">
            <span class="frame__emoji">{{ current.emoji }}</span>
            <div>
              <small>Featured today</small>
              <strong>{{ current.alt }}</strong>
            </div>
          </div>
        </div>

        <div class="float float--a">
          <span>⭐</span>
          <div><strong>Rated &amp; reviewed</strong><small>by real shoppers</small></div>
        </div>
        <div class="float float--b">
          <span>🏷️</span>
          <div><strong>Hot deals</strong><small>in Promotions</small></div>
        </div>

        <div class="thumbs" role="tablist" aria-label="Choose slide">
          <button
            v-for="(image, index) in images"
            :key="index"
            class="thumbs__btn"
            :class="{ 'is-active': index === currentIndex }"
            type="button"
            :aria-label="`Show ${image.alt}`"
            @click="goToSlide(index)"
          >
            <img :src="image.src" alt="">
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.welcome {
  position: relative;
  overflow: hidden;
  padding: clamp(28px, 5vw, 64px) 0 clamp(36px, 5vw, 56px);
  background:
    radial-gradient(800px 380px at 80% 20%, rgba(16, 185, 129, 0.16), transparent 60%),
    radial-gradient(600px 300px at 10% 90%, rgba(245, 158, 11, 0.12), transparent 60%);
}
.welcome__inner {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  align-items: center;
  gap: clamp(28px, 5vw, 64px);
  width: min(var(--content-width), calc(100% - 40px));
  margin: 0 auto;
}

/* Copy */
.hello {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 14px 7px 10px;
  border-radius: var(--radius-pill);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-xs);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--ink-2);
}
.hello__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--brand-500);
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.2);
}
h1 {
  margin: 18px 0 0;
  font-size: clamp(2.4rem, 5.6vw, 4.2rem);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.045em;
}
.lead {
  margin: 18px 0 0;
  max-width: 50ch;
  font-size: clamp(1rem, 1.4vw, 1.1rem);
  line-height: 1.7;
  color: var(--muted);
}
.cta { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
.perks {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 22px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.88rem;
  font-weight: 650;
  color: var(--ink-2);
}
.perks li { display: inline-flex; align-items: center; gap: 8px; }
.perks span {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid var(--line);
}

/* Visual */
.visual { position: relative; padding: 18px 18px 64px; }
.blob {
  position: absolute;
  inset: 0 6% 40px 10%;
  border-radius: 46% 54% 42% 58% / 52% 44% 56% 48%;
  background: linear-gradient(140deg, var(--brand-200), var(--sun-soft));
  filter: blur(2px);
  animation: morph 14s ease-in-out infinite;
}
@keyframes morph {
  0%, 100% { border-radius: 46% 54% 42% 58% / 52% 44% 56% 48%; transform: rotate(0deg); }
  50% { border-radius: 58% 42% 55% 45% / 44% 58% 42% 56%; transform: rotate(6deg); }
}
.frame {
  position: relative;
  aspect-ratio: 4 / 3.4;
  border-radius: 34px;
  overflow: hidden;
  background: var(--brand-100);
  border: 6px solid #fff;
  box-shadow: 0 40px 80px -30px rgba(11, 42, 31, 0.45);
  transform: rotate(-1.5deg);
}
.frame__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.frame__shade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 55%, rgba(11, 42, 31, 0.55)); }
.frame__caption {
  position: absolute;
  left: 18px;
  bottom: 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px 10px 10px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
}
.frame__emoji { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--sun-soft); font-size: 1.3rem; }
.frame__caption small { display: block; font-size: 0.7rem; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; }
.frame__caption strong { font-size: 1rem; color: var(--ink); }

.slide-enter-active, .slide-leave-active { transition: opacity 0.9s ease, transform 1.2s var(--ease); }
.slide-enter-from { opacity: 0; transform: scale(1.08); }
.slide-leave-to { opacity: 0; }

.float {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 20px 40px -18px rgba(11, 42, 31, 0.4);
  border: 1px solid var(--line);
  animation: floaty 5s ease-in-out infinite;
}
.float span { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 12px; background: var(--brand-50); font-size: 1.1rem; }
.float strong { display: block; font-size: 0.85rem; color: var(--ink); }
.float small { font-size: 0.72rem; color: var(--muted); }
.float--a { top: 0; right: 0; }
.float--b { left: -14px; top: 44%; animation-delay: -2.5s; }
.float--b span { background: var(--coral-soft); }

.thumbs {
  position: absolute;
  left: 50%;
  bottom: 6px;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  padding: 6px;
  border-radius: var(--radius-pill);
  background: #fff;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--line);
}
.thumbs__btn {
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid transparent;
  cursor: pointer;
  opacity: 0.55;
  transition: all 0.25s var(--ease);
}
.thumbs__btn img { width: 100%; height: 100%; object-fit: cover; }
.thumbs__btn:hover { opacity: 0.9; }
.thumbs__btn.is-active { opacity: 1; border-color: var(--brand-500); transform: scale(1.12); }

@media (max-width: 960px) {
  .float--b { display: none; }
  .perks { gap: 8px 14px; }
}
@media (max-width: 760px) {
  .welcome__inner { grid-template-columns: 1fr; }
  .visual { max-width: 520px; margin: 0 auto; width: 100%; }
}
@media (max-width: 560px) {
  .welcome { padding-top: 20px; }
  .welcome__inner { width: calc(100% - 24px); gap: 18px; }
  h1 { margin-top: 14px; }
  .lead { margin-top: 12px; font-size: 0.95rem; }
  .cta { gap: 8px; margin-top: 20px; flex-wrap: nowrap; }
  .cta .button--lg { padding: 13px 18px; font-size: 0.92rem; }
  .perks { display: none; }
  .float { display: none; }
  .visual { padding: 6px 4px 60px; }
  .thumbs__btn { width: 32px; height: 32px; }
}
</style>
