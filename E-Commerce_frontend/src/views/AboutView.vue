<script setup>
import { computed, onMounted } from 'vue';
import bannerImg from '@/components/images/Kulean.jpg';
import { fetchCategories, fetchProducts, useProduct } from '@/stores/product';

const productState = useProduct();

// Real numbers from the store instead of placeholder marketing figures.
const stats = computed(() => [
  { value: productState.meta?.total || productState.products.length, label: 'Products listed', icon: '🛍️' },
  { value: productState.categories.length, label: 'Categories', icon: '🗂️' },
  { value: productState.products.filter((p) => p.has_discount).length, label: 'Items on sale', icon: '🏷️' },
  { value: '2', label: 'Languages (EN · ខ្មែរ)', icon: '🌐' },
]);

onMounted(() => {
  if (!productState.categories.length) fetchCategories();
  if (!productState.products.length) fetchProducts({ per_page: 9, status: 1 });
});

const mission = [
  { icon: '🧩', title: 'Simplify E-Commerce', text: 'Remove complexity from online selling. From product listings to checkout, every step is designed for ease of use so you can focus on what matters — your business.' },
  { icon: '🚀', title: 'Empower Entrepreneurs', text: 'Give business owners the tools they need to succeed — analytics, inventory management, and customer insights at their fingertips to make data-driven decisions.' },
  { icon: '💚', title: 'Delight Customers', text: 'Create seamless shopping experiences that keep customers coming back — fast checkout, personalized recommendations, and reliable support at every touchpoint.' },
];

const values = [
  { icon: '💡', title: 'Innovation', text: 'We continuously evolve our platform with cutting-edge technology to stay ahead of market trends and exceed user expectations.' },
  { icon: '🔒', title: 'Trust & Security', text: 'Data protection and secure transactions are foundational. We maintain the highest standards to protect every business and customer in our ecosystem.' },
  { icon: '🎯', title: 'Customer Focus', text: 'Every feature we build starts with a single question: how does this help our users grow their business and serve their customers better?' },
  { icon: '🌏', title: 'Global Reach', text: 'We support multi-currency, multi-language, and global shipping integrations to help you sell anywhere in the world, seamlessly.' },
  { icon: '🔍', title: 'Transparency', text: 'We believe in open communication, clear pricing, and honest feedback. No hidden fees, no surprises — just a partnership built on trust.' },
  { icon: '🌱', title: 'Sustainable Growth', text: 'We build for the long term — creating sustainable solutions that grow with your business while minimizing environmental impact.' },
];
</script>

<template>
  <div class="page about">
    <!-- Hero -->
    <section class="hero-split">
      <div class="hero-split__copy">
        <span class="eyebrow">👋 About us</span>
        <h1>Empowering your business with <span class="text-gradient">smart commerce</span></h1>
        <p>
          We provide a complete, scalable e-commerce platform designed to help businesses of all sizes
          sell online, manage operations, and grow with confidence.
        </p>
        <div class="hero-split__cta">
          <RouterLink class="button button--lg" to="/products"><AppIcon name="bag" /> Explore the shop</RouterLink>
          <RouterLink class="icon-btn icon-btn--lg" to="/register" aria-label="Create an account" data-tip="Create an account"><AppIcon name="user-plus" :size="20" /></RouterLink>
        </div>
      </div>
      <div class="hero-split__art">
        <img :src="bannerImg" alt="Fresh lychees">
        <div class="hero-split__badge">
          <span>🌿</span>
          <div><strong>Locally made</strong><small>in Phnom Penh</small></div>
        </div>
      </div>
    </section>

    <!-- Live stats -->
    <section class="numbers">
      <div v-for="s in stats" :key="s.label" class="numbers__item">
        <span>{{ s.icon }}</span>
        <strong>{{ s.value }}</strong>
        <small>{{ s.label }}</small>
      </div>
    </section>

    <!-- Mission -->
    <section class="section">
      <div class="center-head">
        <span class="eyebrow">Our mission</span>
        <h2 class="section-title">What drives us every day</h2>
        <p class="section-sub">Three core pillars guide everything we build, every feature we ship, and every interaction we have with our users.</p>
      </div>
      <div class="mission">
        <article v-for="(m, i) in mission" :key="m.title" class="mission__card">
          <span class="mission__num">0{{ i + 1 }}</span>
          <span class="mission__icon">{{ m.icon }}</span>
          <h3>{{ m.title }}</h3>
          <p>{{ m.text }}</p>
        </article>
      </div>
    </section>

    <!-- Values -->
    <section class="section values-wrap">
      <div class="center-head">
        <span class="eyebrow">Our values</span>
        <h2 class="section-title">The principles that shape us</h2>
        <p class="section-sub">Our values aren't just words on a page — they're the foundation of every decision we make and every product we build.</p>
      </div>
      <div class="values">
        <article v-for="v in values" :key="v.title" class="values__card">
          <span>{{ v.icon }}</span>
          <div>
            <h3>{{ v.title }}</h3>
            <p>{{ v.text }}</p>
          </div>
        </article>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta">
      <div>
        <h2>Ready to grow your business?</h2>
        <p>Join our platform to sell smarter, manage easier, and scale faster.</p>
      </div>
      <RouterLink class="button button--warm button--lg" to="/register"><AppIcon name="sparkles" /> Start selling today</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.about { gap: 64px; }

.hero-split { display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(28px, 5vw, 60px); align-items: center; padding-top: 12px; }
.hero-split h1 { margin: 12px 0 0; font-size: clamp(2.2rem, 5vw, 3.6rem); line-height: 1.05; letter-spacing: -0.04em; }
.hero-split p { margin: 18px 0 0; color: var(--muted); font-size: 1.08rem; line-height: 1.7; max-width: 52ch; }
.hero-split__cta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 26px; }
.hero-split__art { position: relative; }
.hero-split__art img { width: 100%; aspect-ratio: 5 / 4; object-fit: cover; border-radius: 36px; border: 6px solid #fff; box-shadow: var(--shadow); transform: rotate(1.5deg); }
.hero-split__badge {
  position: absolute;
  left: -16px;
  bottom: 28px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 18px;
  background: #fff;
  box-shadow: var(--shadow-md);
  animation: floaty 5s ease-in-out infinite;
}
.hero-split__badge span { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--brand-50); font-size: 1.2rem; }
.hero-split__badge strong { display: block; font-size: 0.9rem; }
.hero-split__badge small { color: var(--muted); }

.numbers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; overflow: hidden; border-radius: var(--radius-xl); background: var(--line); border: 1px solid var(--line); }
.numbers__item { display: grid; justify-items: center; gap: 4px; padding: 26px 16px; background: #fff; text-align: center; }
.numbers__item span { font-size: 1.6rem; }
.numbers__item strong { font-size: 2.2rem; font-weight: 800; letter-spacing: -0.04em; color: var(--brand-700); line-height: 1.1; }
.numbers__item small { color: var(--muted); font-weight: 650; }

.center-head { text-align: center; display: grid; justify-items: center; }
.mission { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; margin-top: 8px; }
.mission__card { position: relative; padding: 28px 24px; border-radius: var(--radius-xl); background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow-xs); transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease); }
.mission__card:hover { transform: translateY(-5px); box-shadow: var(--shadow-md); }
.mission__num { position: absolute; top: 18px; right: 22px; font-size: 2.6rem; font-weight: 800; color: var(--brand-50); letter-spacing: -0.05em; }
.mission__icon { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 18px; background: linear-gradient(135deg, var(--brand-50), var(--sun-soft)); font-size: 1.7rem; }
.mission__card h3 { margin: 18px 0 8px; font-size: 1.2rem; }
.mission__card p { margin: 0; color: var(--muted); line-height: 1.7; font-size: 0.93rem; }

.values-wrap { padding: clamp(28px, 4vw, 48px); border-radius: var(--radius-xl); background: linear-gradient(160deg, var(--brand-50), #fff 60%); border: 1px solid var(--brand-100); }
.values { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 8px; }
.values__card { display: flex; gap: 14px; padding: 20px; border-radius: var(--radius-lg); background: #fff; border: 1px solid var(--line); }
.values__card > span { display: grid; place-items: center; width: 46px; height: 46px; flex: none; border-radius: 14px; background: var(--stone-100); font-size: 1.3rem; }
.values__card h3 { margin: 2px 0 6px; font-size: 1.02rem; }
.values__card p { margin: 0; color: var(--muted); font-size: 0.88rem; line-height: 1.65; }

.cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  padding: clamp(28px, 4vw, 44px);
  border-radius: var(--radius-xl);
  color: #fff;
  background:
    radial-gradient(500px 220px at 100% 0%, rgba(245, 158, 11, 0.4), transparent 60%),
    linear-gradient(135deg, var(--ink), var(--brand-800));
}
.cta h2 { margin: 0; color: #fff; font-size: clamp(1.5rem, 3vw, 2.2rem); }
.cta p { margin: 8px 0 0; color: rgba(255, 255, 255, 0.78); }

@media (max-width: 960px) {
  .hero-split, .mission, .values { grid-template-columns: 1fr; }
  .numbers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .about { gap: 44px; }
  .hero-split__badge { left: 8px; }
}
</style>
