<script setup>
import logoUrl from '@/assets/logo.png';

defineProps({
  title: { type: String, default: 'Shop fresh, every day' },
  text: { type: String, default: 'Your cart, wishlist and orders — all in one place.' },
  image: { type: String, default: () => new URL('@/components/images/Orange.jpg', import.meta.url).href },
});

const year = new Date().getFullYear();
</script>

<template>
  <aside class="aside">
    <img class="aside__bg" :src="image" alt="">
    <div class="aside__shade" />

    <RouterLink to="/" class="aside__brand">
      <img :src="logoUrl" alt="">
      <strong>E-Commerce</strong>
    </RouterLink>

    <div class="aside__copy">
      <h2>{{ title }}</h2>
      <p>{{ text }}</p>
      <ul>
        <li><span>🛒</span> Fast, simple checkout</li>
        <li><span>❤️</span> Save a wishlist of favourites</li>
        <li><span>📦</span> Track orders &amp; download receipts</li>
      </ul>
    </div>

    <small class="aside__foot">© {{ year }} E-Commerce. All rights reserved.</small>
  </aside>
</template>

<style scoped>
.aside {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
  min-height: 100%;
  padding: 36px;
  overflow: hidden;
  color: #fff;
  isolation: isolate;
}
.aside__bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2; transform: scale(1.05); }
.aside__shade {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(400px 200px at 100% 0%, rgba(245, 158, 11, 0.35), transparent 60%),
    linear-gradient(160deg, rgba(6, 78, 59, 0.88), rgba(11, 42, 31, 0.94) 70%);
}
.aside__brand { display: inline-flex; align-items: center; gap: 10px; }
.aside__brand img { width: 44px; height: 44px; border-radius: 14px; background: #fff; object-fit: cover; }
.aside__brand strong { font-size: 1.1rem; font-weight: 800; letter-spacing: -0.02em; }
.aside__copy h2 { margin: 0; color: #fff; font-size: clamp(1.8rem, 3vw, 2.4rem); line-height: 1.1; letter-spacing: -0.035em; }
.aside__copy p { margin: 12px 0 0; color: rgba(255, 255, 255, 0.8); line-height: 1.6; max-width: 34ch; }
.aside__copy ul { display: grid; gap: 12px; margin: 26px 0 0; padding: 0; list-style: none; }
.aside__copy li { display: flex; align-items: center; gap: 12px; font-weight: 600; font-size: 0.95rem; }
.aside__copy li span { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: rgba(255, 255, 255, 0.12); border: 1px solid rgba(255, 255, 255, 0.16); }
.aside__foot { color: rgba(255, 255, 255, 0.55); font-size: 0.78rem; }
</style>
