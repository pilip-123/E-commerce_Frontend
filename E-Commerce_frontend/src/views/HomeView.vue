<script setup>
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import ProductCard from '@/components/ProductCard.vue';
import { fetchCategories, fetchProducts, useProduct } from '@/stores/product';
import { addToCart } from '@/stores/cart';
import { addToWishlist } from '@/stores/wishlist';
import { useAuth } from '@/stores/auth';
import { useLocale } from '@/composables/useLocale';
import { categoryLook } from '@/utils/categoryLook';

const router = useRouter();
const productState = useProduct();
const auth = useAuth();
const { t } = useLocale();

const topProducts = computed(() => productState.products.slice(0, 8));
const totalProducts = computed(() => productState.meta?.total || productState.products.length);
const onSale = computed(() => productState.products.filter((p) => p.has_discount).length);

onMounted(() => {
  if (!productState.categories.length) fetchCategories();
  if (productState.products.length < 8) fetchProducts({ per_page: 8, status: 1 });
});

async function handleAddToCart(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  await addToCart(product.id, 1);
  await router.push({ name: 'cart' });
}

async function handleAddToWishlist(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  await addToWishlist(product.id);
  router.push({ name: 'wishlist' });
}

const steps = [
  { icon: '🔎', title: 'Browse & discover', text: 'Search by name, filter by category or price and find exactly what you need.' },
  { icon: '🛒', title: 'Add to cart', text: 'Save favourites to your wishlist, then check out in a few quick steps.' },
  { icon: '📦', title: 'Track your order', text: 'Follow each order, download receipts and rate what you bought.' },
];
</script>

<template>
  <div class="page home">
    <!-- Quick stats -->
    <section class="stats-strip reveal">
      <div class="stat-tile">
        <span class="stat-tile__icon">🛍️</span>
        <div><strong>{{ totalProducts }}</strong><small>{{ t('products.title') }}</small></div>
      </div>
      <div class="stat-tile">
        <span class="stat-tile__icon stat-tile__icon--sun">🗂️</span>
        <div><strong>{{ productState.categories.length }}</strong><small>{{ t('nav.categories') }}</small></div>
      </div>
      <div class="stat-tile">
        <span class="stat-tile__icon stat-tile__icon--coral">🏷️</span>
        <div><strong>{{ onSale }}</strong><small>On sale now</small></div>
      </div>
      <div class="stat-tile">
        <span class="stat-tile__icon stat-tile__icon--sky">🌐</span>
        <div><strong>EN · ខ្មែរ</strong><small>Two languages</small></div>
      </div>
    </section>

    <!-- Categories -->
    <section class="section">
      <div class="section__header">
        <div>
          <span class="eyebrow">Explore</span>
          <h2>{{ t('categories.title') }}</h2>
          <p class="section-sub">{{ t('categories.subtitle') }}</p>
        </div>
        <RouterLink class="icon-btn icon-btn--lg" to="/categories" :aria-label="t('home.browse_all')" :data-tip="t('home.browse_all')"><AppIcon name="arrow-right" :size="20" /></RouterLink>
      </div>

      <div v-if="productState.categories.length" class="cats">
        <RouterLink
          v-for="(category, i) in productState.categories"
          :key="category.id"
          class="cat reveal"
          :class="`reveal-${(i % 5) + 1}`"
          :style="{ '--tone': categoryLook(category.name, i).tone, '--tone-soft': categoryLook(category.name, i).soft }"
          :to="{ name: 'products', query: { category_id: category.id } }"
        >
          <span class="cat__emoji">{{ categoryLook(category.name, i).emoji }}</span>
          <strong>{{ category.name }}</strong>
          <small>{{ category.products_count ?? 0 }} {{ t('products.title').toLowerCase() }}</small>
          <span class="cat__go" aria-hidden="true"><AppIcon name="arrow-right" :size="16" /></span>
        </RouterLink>
      </div>
      <div v-else class="cats">
        <div v-for="n in 4" :key="n" class="skeleton" style="height: 150px; border-radius: 22px;" />
      </div>
    </section>

    <!-- Featured products -->
    <section class="section">
      <div class="section__header">
        <div>
          <span class="eyebrow">Hand-picked</span>
          <h2>{{ t('home.featured') }}</h2>
          <p class="section-sub">Our latest products — tap the cart to add one instantly.</p>
        </div>
        <RouterLink class="icon-btn icon-btn--lg icon-btn--dark" to="/products" :aria-label="t('home.browse_all')" :data-tip="t('home.browse_all')"><AppIcon name="arrow-right" :size="20" /></RouterLink>
      </div>

      <div v-if="productState.loading && !topProducts.length" class="grid-products">
        <div v-for="n in 4" :key="n" class="skeleton" style="height: 340px; border-radius: 20px;" />
      </div>

      <div v-else-if="topProducts.length" class="grid-products">
        <ProductCard
          v-for="product in topProducts"
          :key="product.id"
          :product="product"
          @add-to-cart="handleAddToCart"
          @add-to-wishlist="handleAddToWishlist"
        />
      </div>

      <div v-else class="empty-state">
        <span class="empty-state__icon">🛍️</span>
        <h3>{{ t('general.no_data') }}</h3>
        <p>New products will appear here soon.</p>
      </div>
    </section>

    <!-- Promo banners -->
    <section class="banners">
      <RouterLink to="/promotions" class="banner banner--deal">
        <div>
          <span class="tag tag--coral">🔥 Limited time</span>
          <h3>Don't miss today's deals</h3>
          <p>Discounts and promo codes on selected products.</p>
          <span class="banner__go banner__go--warm" aria-hidden="true"><AppIcon name="arrow-up-right" :size="22" /></span>
        </div>
        <span class="banner__art" aria-hidden="true">🏷️</span>
      </RouterLink>

      <RouterLink :to="auth.user ? '/orders' : '/register'" class="banner banner--account">
        <div>
          <span class="tag">{{ auth.user ? '📦 Your account' : '✨ New here?' }}</span>
          <h3>{{ auth.user ? 'Track your orders' : 'Create a free account' }}</h3>
          <p>{{ auth.user ? 'See order status, receipts and rate your purchases.' : 'Save a wishlist, check out faster and follow every order.' }}</p>
          <span class="banner__go" aria-hidden="true"><AppIcon :name="auth.user ? 'package' : 'user-plus'" :size="20" /></span>
        </div>
        <span class="banner__art" aria-hidden="true">{{ auth.user ? '📦' : '🎁' }}</span>
      </RouterLink>
    </section>

    <!-- How it works -->
    <section class="section how">
      <div class="how__head">
        <span class="eyebrow">How it works</span>
        <h2>Shopping made simple</h2>
      </div>
      <div class="how__grid">
        <div v-for="(step, i) in steps" :key="step.title" class="how__step">
          <span class="how__num">0{{ i + 1 }}</span>
          <span class="how__icon">{{ step.icon }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home { gap: 56px; }

/* Stats */
.stats-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: -8px;
}
.stat-tile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: var(--radius-lg);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-xs);
}
.stat-tile__icon { display: grid; place-items: center; width: 48px; height: 48px; flex: none; border-radius: 16px; background: var(--brand-50); font-size: 1.4rem; }
.stat-tile__icon--sun { background: var(--sun-soft); }
.stat-tile__icon--coral { background: var(--coral-soft); }
.stat-tile__icon--sky { background: #e0f2fe; }
.stat-tile strong { display: block; font-size: 1.35rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; }
.stat-tile small { color: var(--muted); font-size: 0.8rem; font-weight: 600; }

/* Categories */
.cats { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
.cat {
  position: relative;
  display: grid;
  gap: 4px;
  padding: 20px;
  min-height: 150px;
  border-radius: 22px;
  background: linear-gradient(160deg, var(--tone-soft), #fff 75%);
  border: 1px solid color-mix(in srgb, var(--tone) 18%, white);
  overflow: hidden;
  transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease);
}
.cat::after {
  content: "";
  position: absolute;
  right: -30px;
  bottom: -30px;
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background: var(--tone);
  opacity: 0.1;
  transition: transform 0.4s var(--ease);
}
.cat:hover { transform: translateY(-5px); box-shadow: 0 24px 40px -24px color-mix(in srgb, var(--tone) 70%, transparent); }
.cat:hover::after { transform: scale(1.5); }
.cat__emoji {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  margin-bottom: 8px;
  border-radius: 18px;
  background: #fff;
  font-size: 1.7rem;
  box-shadow: 0 10px 20px -12px color-mix(in srgb, var(--tone) 80%, transparent);
}
.cat strong { font-size: 1.05rem; font-weight: 800; color: var(--ink); }
.cat small { color: var(--muted); font-weight: 600; }
.cat__go {
  position: absolute;
  top: 18px;
  right: 18px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #fff;
  color: var(--tone);
  font-weight: 800;
  transition: transform 0.3s var(--ease);
}
.cat:hover .cat__go { transform: translateX(3px) rotate(-30deg); }

/* Banners */
.banners { display: grid; grid-template-columns: 1.2fr 1fr; gap: 18px; }
.banner {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 30px;
  min-height: 220px;
  border-radius: var(--radius-xl);
  overflow: hidden;
  transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease);
}
.banner:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
.banner > div { position: relative; z-index: 1; display: grid; align-content: start; gap: 10px; max-width: 34ch; }
.banner h3 { margin: 4px 0 0; font-size: clamp(1.4rem, 2.4vw, 1.9rem); font-weight: 800; line-height: 1.15; letter-spacing: -0.03em; }
.banner p { margin: 0 0 8px; }
.banner__go {
  justify-self: start;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-top: 6px;
  border-radius: 50%;
  background: var(--ink);
  color: #fff;
  transition: transform 0.3s var(--ease);
}
.banner__go--warm { background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #3b2300; }
.banner:hover .banner__go { transform: rotate(45deg) scale(1.06); }
.banner .tag { justify-self: start; }
.banner--deal {
  color: #fff;
  background:
    radial-gradient(400px 200px at 100% 100%, rgba(245, 158, 11, 0.45), transparent 60%),
    linear-gradient(135deg, var(--ink), var(--brand-800));
}
.banner--deal h3 { color: #fff; }
.banner--deal p { color: rgba(255, 255, 255, 0.78); }
.banner--account { background: linear-gradient(135deg, var(--sun-soft), #fff 70%); border: 1px solid #fde68a; }
.banner--account p { color: var(--muted); }
.banner__art {
  align-self: flex-end;
  font-size: clamp(4rem, 9vw, 6.5rem);
  line-height: 1;
  filter: drop-shadow(0 18px 24px rgba(0, 0, 0, 0.2));
  transform: rotate(-12deg);
  transition: transform 0.4s var(--ease);
}
.banner:hover .banner__art { transform: rotate(0deg) scale(1.08); }

/* How it works */
.how { padding: clamp(28px, 4vw, 44px); border-radius: var(--radius-xl); background: #fff; border: 1px solid var(--line); }
.how__head { text-align: center; }
.how__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; margin-top: 10px; }
.how__step {
  position: relative;
  padding: 26px 22px 22px;
  border-radius: var(--radius-lg);
  background: var(--bg-soft);
  border: 1px solid var(--line);
}
.how__num { position: absolute; top: 16px; right: 18px; font-size: 2.2rem; font-weight: 800; color: var(--brand-100); letter-spacing: -0.04em; }
.how__icon { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 16px; background: #fff; font-size: 1.5rem; box-shadow: var(--shadow-sm); }
.how__step h3 { margin: 16px 0 6px; font-size: 1.1rem; font-weight: 800; }
.how__step p { margin: 0; color: var(--muted); font-size: 0.9rem; line-height: 1.6; }

@media (max-width: 960px) {
  .stats-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .banners { grid-template-columns: 1fr; }
  .how__grid { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .home { gap: 40px; }
  .stat-tile { padding: 12px; gap: 10px; }
  .stat-tile__icon { width: 40px; height: 40px; font-size: 1.15rem; }
  .stat-tile strong { font-size: 1.1rem; }
  .cats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .cat { min-height: 130px; padding: 16px; }
  .banner { padding: 22px; min-height: 0; }
  .banner__art { display: none; }
}
</style>
