<script setup>
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/api/axios';
import { addToCart } from '@/stores/cart';
import { addToWishlist } from '@/stores/wishlist';
import { useAuth } from '@/stores/auth';
import ProductCard from '@/components/ProductCard.vue';
import { formatCurrency } from '@/utils/format';
import { useLocale } from '@/composables/useLocale';

const router = useRouter();
const auth = useAuth();

const state = reactive({
  promotions: [],
  loading: false,
  addingToCart: null,
});

async function fetchActivePromotions() {
  state.loading = true;
  try {
    const { data } = await api.get('/promotions/active');
    state.promotions = data.data ?? [];
  } catch {
    state.promotions = [];
  } finally {
    state.loading = false;
  }
}

async function handleAddToCart(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  if (state.addingToCart === product.id) return;
  state.addingToCart = product.id;
  try {
    await addToCart(product.id, 1);
    router.push({ name: 'cart' });
  } finally {
    state.addingToCart = null;
  }
}

async function handleAddToWishlist(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  await addToWishlist(product.id);
  router.push({ name: 'wishlist' });
}

function discountLabel(promotion) {
  if (promotion.discount_type === 'percentage') return `-${promotion.discount_value}%`;
  return `-${formatCurrency(promotion.discount_value)}`;
}

function daysRemaining(endDate) {
  const diff = new Date(endDate) - new Date();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Expired';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

function daysLeftNumber(endDate) {
  return Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
}

function endsOn(endDate) {
  return endDate ? new Date(endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
}

const biggestDeal = computed(() => state.promotions
  .filter((p) => p.discount_type === 'percentage')
  .reduce((max, p) => Math.max(max, Number(p.discount_value) || 0), 0));

const totalPromotions = computed(() => state.promotions.length);
const totalProducts = computed(() => state.promotions.reduce((sum, p) => sum + (p.products?.length ?? 0), 0));

const { t } = useLocale();

onMounted(() => {
  fetchActivePromotions();
});
</script>

<template>
  <div class="page">
    <section class="page-hero page-hero--deals">
      <div>
        <span class="eyebrow">🔥 {{ t('promotions.title') }}</span>
        <h1>Deals worth grabbing</h1>
        <p>Limited-time discounts on selected products. Prices below already include the discount.</p>
      </div>
      <div class="page-hero__stats">
        <div class="page-hero__stat"><strong>{{ totalPromotions }}</strong><span>Active deals</span></div>
        <div class="page-hero__stat"><strong>{{ totalProducts }}</strong><span>{{ t('products.title') }}</span></div>
        <div v-if="biggestDeal" class="page-hero__stat"><strong>{{ biggestDeal }}%</strong><span>Max off</span></div>
      </div>
    </section>

    <section v-if="state.loading" class="stack">
      <div v-for="n in 2" :key="n" class="skeleton" style="height: 220px; border-radius: 28px;" />
    </section>

    <template v-else-if="state.promotions.length">
      <section v-for="(promotion, i) in state.promotions" :key="promotion.id" class="deal reveal" :class="`reveal-${(i % 5) + 1}`">
        <div class="ticket" :class="promotion.discount_type === 'percentage' ? 'ticket--pct' : 'ticket--fixed'">
          <div class="ticket__value">
            <strong>{{ discountLabel(promotion) }}</strong>
            <span>{{ promotion.discount_type === 'percentage' ? 'off' : 'off each' }}</span>
          </div>
          <div class="ticket__body">
            <div class="ticket__tags">
              <span class="tag" :class="daysLeftNumber(promotion.end_date) <= 3 ? 'tag--coral' : 'tag--sun'">
                <AppIcon name="info" :size="13" /> {{ daysRemaining(promotion.end_date) }}
              </span>
              <span class="tag tag--muted">{{ promotion.products?.length ?? 0 }} {{ t('products.title').toLowerCase() }}</span>
            </div>
            <h2>{{ promotion.name }}</h2>
            <p v-if="promotion.description">{{ promotion.description }}</p>
            <small v-if="promotion.end_date">{{ t('promotions.valid_until') }} {{ endsOn(promotion.end_date) }}</small>
          </div>
          <span class="ticket__art" aria-hidden="true">{{ daysLeftNumber(promotion.end_date) <= 3 ? '⚡' : '🏷️' }}</span>
        </div>

        <div v-if="promotion.products?.length" class="grid-products">
          <ProductCard
            v-for="product in promotion.products"
            :key="product.id"
            :product="{ ...product, has_discount: true, promotion }"
            @add-to-cart="handleAddToCart"
            @add-to-wishlist="handleAddToWishlist"
          />
        </div>
        <div v-else class="empty-state">
          <p>No products are attached to this deal yet.</p>
        </div>
      </section>
    </template>

    <section v-else class="empty-state">
      <span class="empty-state__icon">🏷️</span>
      <h3>{{ t('promotions.empty') }}</h3>
      <p>Check back soon — new deals are added regularly.</p>
      <RouterLink class="button" to="/products"><AppIcon name="bag" /> Browse {{ t('nav.products').toLowerCase() }}</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.page-hero--deals {
  background:
    radial-gradient(500px 240px at 100% 0%, rgba(251, 191, 36, 0.45), transparent 60%),
    radial-gradient(500px 240px at 0% 120%, rgba(242, 84, 91, 0.35), transparent 60%),
    linear-gradient(135deg, #3b0a14, #9f1239 55%, #e11d48);
}
.page-hero--deals .eyebrow { color: #fecdd3; }

.deal { display: grid; gap: 18px; }

.ticket {
  position: relative;
  display: grid;
  grid-template-columns: 180px 1fr auto;
  align-items: center;
  overflow: hidden;
  border-radius: var(--radius-xl);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-sm);
}
.ticket__value {
  position: relative;
  align-self: stretch;
  display: grid;
  place-content: center;
  justify-items: center;
  padding: 24px 12px;
  color: #fff;
  background: linear-gradient(160deg, #fb7185, var(--coral));
}
.ticket--fixed .ticket__value { background: linear-gradient(160deg, #fbbf24, #f59e0b); color: #3b2300; }
.ticket__value strong { font-size: 2.4rem; font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
.ticket__value span { font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.12em; opacity: 0.85; }
/* Perforated edge between stub and body */
.ticket__value::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  right: -7px;
  width: 14px;
  background: radial-gradient(circle at 7px 10px, #fff 6px, transparent 6.5px) 0 0 / 14px 20px repeat-y;
}
.ticket__body { display: grid; gap: 8px; padding: 22px 26px; }
.ticket__tags { display: flex; gap: 8px; flex-wrap: wrap; }
.ticket__body h2 { margin: 0; font-size: clamp(1.3rem, 2.4vw, 1.7rem); }
.ticket__body p { margin: 0; color: var(--muted); max-width: 70ch; }
.ticket__body small { color: var(--stone-400); font-weight: 600; }
.ticket__art { padding-right: 28px; font-size: 3.6rem; transform: rotate(-12deg); }

@media (max-width: 680px) {
  .ticket { grid-template-columns: 1fr; }
  .ticket__value { padding: 18px; }
  .ticket__value::after { display: none; }
  .ticket__art { display: none; }
  .ticket__body { padding: 18px; }
}
</style>
