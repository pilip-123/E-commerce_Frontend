<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { formatCurrency } from '@/utils/format';
import { addToCart } from '@/stores/cart';
import { addToWishlist } from '@/stores/wishlist';
import { fetchProduct, useProduct } from '@/stores/product';
import { useAuth } from '@/stores/auth';
import api from '@/api/axios';
import { useLocale } from '@/composables/useLocale';

const route = useRoute();
const router = useRouter();
const productState = useProduct();
const auth = useAuth();

const userRating = ref(0);
const hoverRating = ref(0);
const reviewComment = ref('');
const submitting = ref(false);
const reviewMessage = ref('');
const reviewError = ref(false);
const quantity = ref(1);
const zoom = ref({ on: false, x: 50, y: 50 });

const stock = computed(() => Number(productState.product?.stock) || 0);
const stockPercent = computed(() => Math.min(100, (stock.value / 50) * 100));
const unitPrice = computed(() => Number(productState.product?.has_discount ? productState.product.discount_price : productState.product?.price) || 0);

// How many reviews gave each star value (5 → 1), for the rating bars.
const distribution = computed(() => [5, 4, 3, 2, 1].map((star) => {
  const count = reviews.value.filter((r) => Number(r.rating) === star).length;
  return { star, count, pct: reviews.value.length ? (count / reviews.value.length) * 100 : 0 };
}));

function changeQty(delta) {
  quantity.value = Math.min(Math.max(1, quantity.value + delta), Math.max(1, stock.value));
}

function onMove(e) {
  const r = e.currentTarget.getBoundingClientRect();
  zoom.value = { on: true, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
}

const avgRating = computed(() => productState.product?.rating ?? null);
const reviewsCount = computed(() => productState.product?.reviews_count ?? 0);
const reviews = computed(() => productState.product?.reviews ?? []);

const fullStars = computed(() => (avgRating.value ? Math.floor(avgRating.value) : 0));
const hasHalfStar = computed(() => avgRating.value ? avgRating.value - fullStars.value >= 0.25 : false);

const discountLabel = computed(() => {
  if (!productState.product?.has_discount || !productState.product?.promotion) return null;
  const p = productState.product.promotion;
  if (p.discount_type === 'percentage') return `-${p.discount_value}%`;
  return `-${formatCurrency(p.discount_value)}`;
});

const savingsPercent = computed(() => {
  if (!productState.product?.has_discount || !productState.product?.price) return null;
  const saved = productState.product.price - productState.product.discount_price;
  return Math.round((saved / productState.product.price) * 100);
});

const outOfStock = computed(() => !productState.product?.stock || productState.product.stock < 1);

const { t } = useLocale();

function setRating(val) {
  userRating.value = val;
}

async function submitReview() {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }
  if (!userRating.value) return;

  submitting.value = true;
  reviewMessage.value = '';

  try {
    await api.post('/reviews', {
      product_id: productState.product.id,
      rating: userRating.value,
      comment: reviewComment.value,
    });
    reviewMessage.value = 'Thanks! Your review was submitted.';
    reviewError.value = false;
    userRating.value = 0;
    reviewComment.value = '';
    await fetchProduct(route.params.id);
  } catch (error) {
    reviewMessage.value = error.response?.data?.message ?? 'Unable to submit review.';
    reviewError.value = true;
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  await fetchProduct(route.params.id);
});

async function handleAddToCart() {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }
  await addToCart(productState.product.id, quantity.value);
  await router.push({ name: 'cart' });
}

async function handleAddToWishlist() {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }
  await addToWishlist(productState.product.id);
  router.push({ name: 'wishlist' });
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
</script>

<template>
  <div class="page pd">
    <!-- Loading -->
    <div v-if="!productState.product" class="pd__grid">
      <div class="skeleton" style="aspect-ratio: 1; border-radius: 28px;" />
      <div class="stack">
        <div class="skeleton" style="height: 24px; width: 30%;" />
        <div class="skeleton" style="height: 48px; width: 80%;" />
        <div class="skeleton" style="height: 120px;" />
        <div class="skeleton" style="height: 56px; width: 60%;" />
      </div>
    </div>

    <template v-else>
      <nav class="crumbs" aria-label="Breadcrumb">
        <RouterLink to="/">{{ t('nav.home') }}</RouterLink>
        <span>/</span>
        <RouterLink to="/products">{{ t('nav.products') }}</RouterLink>
        <template v-if="productState.product.category">
          <span>/</span>
          <RouterLink :to="{ name: 'products', query: { category_id: productState.product.category.id } }">{{ productState.product.category.name }}</RouterLink>
        </template>
        <span>/</span>
        <strong>{{ productState.product.name }}</strong>
      </nav>

      <section class="pd__grid" :class="{ 'pd--oos': outOfStock }">
        <!-- Media -->
        <div class="media">
          <div
            class="media__frame"
            @mousemove="onMove"
            @mouseleave="zoom.on = false"
          >
            <img
              v-if="productState.product.image"
              :src="productState.product.image"
              :alt="productState.product.name"
              class="media__img"
              :style="zoom.on ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : null"
            >
            <div v-else class="media__empty"><span>🛍️</span>No image yet</div>
            <div class="media__badges">
              <span v-if="discountLabel" class="media__ribbon">{{ discountLabel }}</span>
              <span v-if="outOfStock" class="tag tag--dark">{{ t('product.out_of_stock') }}</span>
            </div>
            <span v-if="productState.product.image" class="media__hint">🔍 Hover to zoom</span>
          </div>
        </div>

        <!-- Info -->
        <div class="info">
          <span class="tag">{{ productState.product.category?.name ?? t('product.category') }}</span>
          <h1>{{ productState.product.name }}</h1>

          <a v-if="avgRating" href="#reviews" class="rating">
            <span class="stars">
              <span v-for="i in 5" :key="i" :class="{ on: i <= fullStars, half: i === fullStars + 1 && hasHalfStar }">★</span>
            </span>
            <strong>{{ avgRating }}</strong>
            <span class="muted">· {{ reviewsCount }} {{ t('product.reviews') }}</span>
          </a>
          <a v-else href="#reviews" class="rating muted">☆ Be the first to review</a>

          <div class="price-box">
            <template v-if="productState.product.has_discount">
              <strong class="price-box__now price-box__now--sale">{{ formatCurrency(productState.product.discount_price) }}</strong>
              <s>{{ formatCurrency(productState.product.price) }}</s>
              <span v-if="savingsPercent" class="tag tag--coral">{{ t('general.save') }} {{ savingsPercent }}%</span>
            </template>
            <strong v-else class="price-box__now">{{ formatCurrency(productState.product.price) }}</strong>
          </div>

          <div class="stock">
            <div class="stock__row">
              <span :class="{ 'is-out': outOfStock, 'is-low': !outOfStock && stock <= 10 }">
                <i />{{ outOfStock ? t('product.out_of_stock') : stock <= 10 ? `Hurry — only ${stock} left` : `${t('product.in_stock')} · ${stock} available` }}
              </span>
            </div>
            <div class="stock__bar"><span :style="{ width: stockPercent + '%' }" /></div>
          </div>

          <div class="buy">
            <div class="qty" :class="{ 'is-disabled': outOfStock }">
              <button type="button" :disabled="quantity <= 1 || outOfStock" aria-label="Decrease quantity" @click="changeQty(-1)"><AppIcon name="minus" :size="16" /></button>
              <span>{{ quantity }}</span>
              <button type="button" :disabled="quantity >= stock || outOfStock" aria-label="Increase quantity" @click="changeQty(1)"><AppIcon name="plus" :size="16" /></button>
            </div>
            <button class="button button--lg buy__cart" type="button" :disabled="outOfStock" @click="handleAddToCart">
              <AppIcon name="cart-plus" :size="19" />
              {{ t('product.add_to_cart') }} · {{ formatCurrency(unitPrice * quantity) }}
            </button>
            <button class="icon-btn icon-btn--lg icon-btn--coral buy__wish" type="button" :aria-label="t('product.add_to_wishlist')" :data-tip="t('product.add_to_wishlist')" @click="handleAddToWishlist">
              <AppIcon name="heart" :size="20" />
            </button>
          </div>

          <ul class="perks">
            <li><span>📦</span><div><strong>Track your order</strong><small>Follow it from your Orders page</small></div></li>
            <li><span>🧾</span><div><strong>Digital receipt</strong><small>Download it after checkout</small></div></li>
            <li><span>⭐</span><div><strong>Rate &amp; review</strong><small>Help other shoppers decide</small></div></li>
          </ul>

          <button class="icon-btn icon-btn--label icon-btn--soft" type="button" @click="router.back()"><AppIcon name="arrow-left" :size="16" /> {{ t('product.back') }}</button>
        </div>
      </section>

      <!-- Description -->
      <section v-if="productState.product.description" class="panel desc">
        <h2>{{ t('product.description') }}</h2>
        <div class="rich-text" v-html="productState.product.description" />
      </section>

      <!-- Reviews -->
      <section id="reviews" class="reviews">
        <div class="reviews__summary panel">
          <span class="eyebrow">{{ t('product.reviews') }}</span>
          <div class="score">
            <strong>{{ avgRating ?? '–' }}</strong>
            <div>
              <span class="stars stars--lg"><span v-for="i in 5" :key="i" :class="{ on: i <= fullStars }">★</span></span>
              <small>{{ reviewsCount }} {{ t('product.reviews') }}</small>
            </div>
          </div>
          <div class="bars">
            <div v-for="row in distribution" :key="row.star" class="bars__row">
              <span>{{ row.star }}★</span>
              <div class="bars__track"><i :style="{ width: row.pct + '%' }" /></div>
              <small>{{ row.count }}</small>
            </div>
          </div>

          <div class="write">
            <h3>Write a review</h3>
            <div class="pick" @mouseleave="hoverRating = 0">
              <button
                v-for="i in 5"
                :key="i"
                type="button"
                :class="{ on: i <= (hoverRating || userRating) }"
                :aria-label="`${i} star${i > 1 ? 's' : ''}`"
                @click="setRating(i)"
                @mouseenter="hoverRating = i"
              >★</button>
              <span class="muted">{{ userRating ? `${userRating}/5` : t('product.rating') }}</span>
            </div>
            <textarea v-model="reviewComment" class="textarea" rows="3" placeholder="What did you like? How was the quality?" />
            <p v-if="reviewMessage" :class="reviewError ? 'form-error' : 'form-success'">{{ reviewMessage }}</p>
            <button class="button button--block" type="button" :disabled="!userRating || submitting" @click="submitReview">
              {{ submitting ? t('general.loading') : t('general.submit') }}
            </button>
          </div>
        </div>

        <div class="reviews__list">
          <article v-for="review in reviews" :key="review.id" class="review">
            <header>
              <img v-if="review.user?.image_url" :src="review.user.image_url" :alt="review.user.name" class="review__avatar">
              <span v-else class="review__avatar review__avatar--initials">{{ review.user?.name?.[0]?.toUpperCase() ?? '?' }}</span>
              <div>
                <strong>{{ review.user?.name ?? 'Customer' }}</strong>
                <small>{{ formatDate(review.created_at) }}</small>
              </div>
              <span class="stars"><span v-for="i in 5" :key="i" :class="{ on: i <= review.rating }">★</span></span>
            </header>
            <p v-if="review.comment">{{ review.comment }}</p>
            <p v-else class="muted">Rated {{ review.rating }}/5 without a comment.</p>
          </article>

          <div v-if="!reviews.length" class="empty-state">
            <span class="empty-state__icon">💬</span>
            <h3>No reviews yet</h3>
            <p>Bought this product? Share your thoughts with other shoppers.</p>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.pd { gap: 28px; }
.crumbs { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 0.85rem; color: var(--muted); }
.crumbs a:hover { color: var(--brand-700); }
.crumbs strong { color: var(--ink); font-weight: 700; }

.pd__grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: clamp(24px, 4vw, 48px); align-items: start; }

/* Media */
.media { position: sticky; top: calc(var(--header-h) + 16px); }
.media__frame {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: var(--radius-xl);
  background: linear-gradient(160deg, var(--brand-50), #fff);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  cursor: zoom-in;
}
.media__img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.15s ease-out; }
.pd--oos .media__img { filter: grayscale(0.5); }
.media__empty { display: grid; place-content: center; justify-items: center; gap: 6px; height: 100%; color: var(--muted); font-weight: 600; }
.media__empty span { font-size: 4rem; }
.media__badges { position: absolute; top: 16px; left: 16px; display: flex; gap: 8px; }
.media__ribbon { padding: 6px 12px; border-radius: 12px; background: linear-gradient(135deg, #fb7185, var(--coral)); color: #fff; font-weight: 800; box-shadow: 0 10px 20px -10px rgba(242, 84, 91, 0.9); }
.media__hint { position: absolute; right: 14px; bottom: 14px; padding: 6px 12px; border-radius: var(--radius-pill); background: rgba(255, 255, 255, 0.9); font-size: 0.75rem; font-weight: 700; color: var(--ink-2); pointer-events: none; transition: opacity 0.2s; }
.media__frame:hover .media__hint { opacity: 0; }

/* Info */
.info { display: grid; gap: 16px; align-content: start; justify-items: start; }
.info h1 { margin: 0; font-size: clamp(1.8rem, 3.6vw, 2.6rem); font-weight: 800; line-height: 1.1; letter-spacing: -0.035em; }
.rating { display: inline-flex; align-items: center; gap: 8px; font-size: 0.92rem; }
.stars { display: inline-flex; gap: 1px; color: var(--stone-200); letter-spacing: 1px; }
.stars .on { color: var(--sun); }
.stars .half { background: linear-gradient(90deg, var(--sun) 50%, var(--stone-200) 50%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.stars--lg { font-size: 1.25rem; }

.price-box { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; padding: 16px 20px; width: 100%; border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--brand-50), #fff); border: 1px solid var(--brand-100); }
.price-box__now { font-size: 2.2rem; font-weight: 800; letter-spacing: -0.03em; color: var(--ink); line-height: 1; }
.price-box__now--sale { color: #e11d48; }
.price-box s { color: var(--stone-400); font-size: 1.05rem; }

.stock { width: 100%; display: grid; gap: 8px; }
.stock__row span { display: inline-flex; align-items: center; gap: 8px; font-size: 0.88rem; font-weight: 700; color: var(--brand-700); }
.stock__row i { width: 8px; height: 8px; border-radius: 50%; background: var(--brand-500); box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.18); }
.stock__row .is-low { color: #b45309; }
.stock__row .is-low i { background: var(--sun); box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.2); }
.stock__row .is-out { color: #dc2626; }
.stock__row .is-out i { background: #dc2626; }
.stock__bar { height: 6px; border-radius: 99px; background: var(--stone-100); overflow: hidden; }
.stock__bar span { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--brand-400), var(--brand-600)); transition: width 0.6s var(--ease); }

.buy { display: flex; gap: 10px; width: 100%; flex-wrap: wrap; }
.qty { display: flex; align-items: center; border-radius: var(--radius-pill); border: 1.5px solid var(--line-strong); background: #fff; }
.qty button { display: grid; place-items: center; width: 46px; height: 52px; border: 0; background: none; font-size: 1.3rem; font-weight: 700; color: var(--ink); cursor: pointer; }
.qty button:disabled { color: var(--stone-200); cursor: not-allowed; }
.qty span { min-width: 30px; text-align: center; font-weight: 800; font-size: 1.05rem; }
.buy__cart { flex: 1; min-width: 220px; }
.buy__wish { width: 54px; height: 54px; }

.perks { display: grid; gap: 10px; width: 100%; margin: 4px 0 0; padding: 16px; list-style: none; border-radius: var(--radius-lg); background: #fff; border: 1px solid var(--line); }
.perks li { display: flex; align-items: center; gap: 12px; }
.perks li > span { display: grid; place-items: center; width: 40px; height: 40px; flex: none; border-radius: 13px; background: var(--stone-100); font-size: 1.1rem; }
.perks strong { display: block; font-size: 0.9rem; }
.perks small { color: var(--muted); font-size: 0.8rem; }
.back { border: 0; background: none; color: var(--muted); font-weight: 700; cursor: pointer; padding: 4px 0; }
.back:hover { color: var(--brand-700); }

.desc h2 { margin: 0 0 12px; font-size: 1.3rem; }

/* Reviews */
.reviews { display: grid; grid-template-columns: 360px 1fr; gap: 24px; align-items: start; }
.reviews__summary { position: sticky; top: calc(var(--header-h) + 16px); display: grid; gap: 16px; }
.score { display: flex; align-items: center; gap: 14px; }
.score > strong { font-size: 3.2rem; font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
.score small { display: block; color: var(--muted); }
.bars { display: grid; gap: 6px; }
.bars__row { display: grid; grid-template-columns: 32px 1fr 24px; align-items: center; gap: 10px; font-size: 0.82rem; font-weight: 700; color: var(--ink-2); }
.bars__row small { color: var(--muted); text-align: right; }
.bars__track { height: 8px; border-radius: 99px; background: var(--stone-100); overflow: hidden; }
.bars__track i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #fbbf24, var(--sun)); }
.write { display: grid; gap: 10px; padding-top: 16px; border-top: 1px dashed var(--line-strong); }
.write h3 { margin: 0; font-size: 1rem; }
.pick { display: flex; align-items: center; gap: 2px; }
.pick button { border: 0; background: none; padding: 2px; font-size: 1.8rem; line-height: 1; color: var(--stone-200); cursor: pointer; transition: transform 0.15s var(--ease), color 0.15s; }
.pick button.on { color: var(--sun); }
.pick button:hover { transform: scale(1.2); }
.pick .muted { margin-left: 8px; font-size: 0.85rem; }

.reviews__list { display: grid; gap: 14px; }
.review { padding: 18px 20px; border-radius: var(--radius-lg); background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow-xs); }
.review header { display: flex; align-items: center; gap: 12px; }
.review header div { flex: 1; display: grid; }
.review header small { color: var(--muted); font-size: 0.8rem; }
.review p { margin: 12px 0 0; line-height: 1.65; }
.review__avatar { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
.review__avatar--initials { display: grid; place-items: center; background: linear-gradient(135deg, var(--brand-400), var(--brand-700)); color: #fff; font-weight: 800; }

@media (max-width: 960px) {
  .pd__grid, .reviews { grid-template-columns: 1fr; }
  .media, .reviews__summary { position: static; }
}
@media (hover: none) { .media__hint { display: none; } }
@media (max-width: 560px) {
  /* Sticky buy bar so "Add to cart" is always one tap away while reading */
  .buy {
    position: sticky;
    bottom: calc(10px + env(safe-area-inset-bottom));
    z-index: 15;
    flex-wrap: nowrap;
    gap: 8px;
    padding: 8px;
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(12px);
    border: 1px solid var(--line);
    box-shadow: 0 18px 40px -18px rgba(11, 42, 31, 0.5);
  }
  .qty button { width: 34px; height: 46px; }
  .qty span { min-width: 22px; }
  .buy__cart { min-width: 0; flex: 1; padding: 12px 14px; font-size: 0.9rem; }
  .buy__wish { width: 46px; height: 46px; }
  .price-box__now { font-size: 1.8rem; }
}
</style>
