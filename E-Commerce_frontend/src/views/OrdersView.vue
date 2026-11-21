<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import api from '@/api/axios';
import { formatCurrency } from '@/utils/format';
import RateOrderModal from '@/components/RateOrderModal.vue';
import { useLocale } from '@/composables/useLocale';

const orders = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const lastPage = ref(1);
const totalOrdersCount = ref(0);
const rateOrder = ref(null);
const showRateModal = ref(false);
const ratedOrderIds = ref(new Set());

const { t } = useLocale();
const statusConfig = {
  pending:    { bg: '#fef3c7', color: '#92400e', dot: '#f59e0b', label: 'Pending' },
  processing: { bg: '#dbeafe', color: '#1e40af', dot: '#3b82f6', label: 'Processing' },
  shipped:    { bg: '#e0e7ff', color: '#3730a3', dot: '#6366f1', label: 'Shipped' },
  delivered:  { bg: '#d1fae5', color: '#065f46', dot: '#22c55e', label: 'Delivered' },
  cancelled:  { bg: '#fee2e2', color: '#991b1b', dot: '#ef4444', label: 'Cancelled' },
};

const defaultStatus = { bg: '#f3f4f6', color: '#4b5563', dot: '#9ca3af', label: 'Unknown' };

function statusFor(val) {
  return statusConfig[val?.toLowerCase()] ?? defaultStatus;
}

const totalOrders = computed(() => totalOrdersCount.value);

async function loadOrders(page = 1) {
  loading.value = true;
  try {
    const { data } = await api.get('/orders', { params: { page, per_page: 4 } });
    orders.value = data.data;
    currentPage.value = data.meta.current_page;
    lastPage.value = data.meta.last_page;
    totalOrdersCount.value = data.meta.total;
    checkPendingRatings();
  } finally {
    loading.value = false;
  }
}

function goToPage(page) {
  if (page < 1 || page > lastPage.value) return;
  loadOrders(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function checkPendingRatings() {
  for (const order of orders.value) {
    if (order.status !== 'delivered') continue;
    if (ratedOrderIds.value.has(order.id)) continue;

    const hasUnrated = order.items?.some(item => !item.hasReviewed);
    if (hasUnrated) {
      rateOrder.value = order;
      showRateModal.value = true;
      return;
    }
  }
}

function onRateSubmitted() {
  ratedOrderIds.value.add(rateOrder.value?.id);
  showRateModal.value = false;
  rateOrder.value = null;
  checkPendingRatings();
}

function onRateClosed() {
  ratedOrderIds.value.add(rateOrder.value?.id);
  showRateModal.value = false;
  rateOrder.value = null;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];
const STEP_LABELS = { pending: 'Placed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered' };
const STEP_ICONS = { pending: '🧾', processing: '👩‍🍳', shipped: '🚚', delivered: '🏠' };

function stepIndex(status) {
  return STEPS.indexOf(status?.toLowerCase());
}

function canRate(order) {
  return order.status === 'delivered' && order.items?.some((item) => !item.hasReviewed);
}

function openRate(order) {
  rateOrder.value = order;
  showRateModal.value = true;
}

onMounted(() => loadOrders(1));
</script>

<template>
  <div class="page">
    <section class="page-hero">
      <div>
        <span class="eyebrow">📦 {{ t('nav.orders') }}</span>
        <h1>{{ t('orders.title') }}</h1>
        <p>{{ t('orders.subtitle') }}</p>
      </div>
      <div class="page-hero__stats">
        <div class="page-hero__stat"><strong>{{ totalOrders }}</strong><span>{{ t('orders.total') }}</span></div>
        <div class="page-hero__stat"><strong>{{ orders.filter(o => o.status === 'delivered').length }}</strong><span>{{ t('orders.delivered') }}</span></div>
      </div>
    </section>

    <section class="section">
      <div v-if="loading" class="stack">
        <div v-for="n in 2" :key="n" class="skeleton" style="height: 260px; border-radius: 28px;" />
      </div>

      <template v-else>
        <div v-if="!orders.length" class="empty-state">
          <span class="empty-state__icon">📦</span>
          <h3>{{ t('orders.empty') }}</h3>
          <p>{{ t('orders.empty_hint') }}</p>
          <RouterLink class="button" to="/products"><AppIcon name="bag" /> {{ t('orders.start_shopping') }}</RouterLink>
        </div>

        <div class="list">
          <article v-for="(order, i) in orders" :key="order.id" class="order reveal" :class="`reveal-${(i % 5) + 1}`">
            <header class="order__head">
              <div class="order__id">
                <span class="order__icon">{{ STEP_ICONS[order.status] ?? '📦' }}</span>
                <div>
                  <strong>Order #{{ order.id }}</strong>
                  <small>{{ formatDate(order.created_at) }} · {{ order.items?.length ?? 0 }} {{ t('orders.items') }}</small>
                </div>
              </div>
              <span class="status" :style="{ background: statusFor(order.status).bg, color: statusFor(order.status).color }">
                <i :style="{ background: statusFor(order.status).dot }" />{{ statusFor(order.status).label }}
              </span>
            </header>

            <!-- Progress tracker -->
            <ol v-if="order.status !== 'cancelled'" class="track" :style="{ '--progress': Math.max(0, stepIndex(order.status)) / 3 }">
              <li v-for="(step, idx) in STEPS" :key="step" :class="{ 'is-done': idx <= stepIndex(order.status), 'is-now': idx === stepIndex(order.status) }">
                <span>{{ idx < stepIndex(order.status) ? '✓' : idx + 1 }}</span>
                <small>{{ STEP_LABELS[step] }}</small>
              </li>
            </ol>
            <p v-else class="cancelled">✕ This order was cancelled.</p>

            <ul class="items">
              <li v-for="item in order.items" :key="item.id">
                <span class="items__thumb">
                  <img v-if="item.product?.image" :src="item.product.image" :alt="item.product.name" loading="lazy">
                  <span v-else>🛍️</span>
                </span>
                <div class="items__info">
                  <strong>{{ item.product?.name ?? 'Product' }}</strong>
                  <small>{{ formatCurrency(item.price) }} × {{ item.quantity }}</small>
                </div>
                <strong class="items__price">{{ formatCurrency(item.price * item.quantity) }}</strong>
              </li>
            </ul>

            <footer class="order__foot">
              <p v-if="order.shipping_address" class="order__ship">📍 {{ order.shipping_address }}</p>
              <div class="order__actions">
                <button v-if="canRate(order)" class="icon-btn icon-btn--warm" type="button" aria-label="Rate items" data-tip="Rate items" @click="openRate(order)"><AppIcon name="star" :size="18" /></button>
                <RouterLink class="icon-btn" :to="{ name: 'order-receipt', params: { id: order.id } }" aria-label="View receipt" data-tip="Receipt"><AppIcon name="receipt" :size="18" /></RouterLink>
                <div class="order__total">
                  <small>{{ t('orders.total_label') }}</small>
                  <strong>{{ formatCurrency(order.total_amount) }}</strong>
                </div>
              </div>
            </footer>
          </article>
        </div>

        <nav v-if="lastPage > 1" class="pager" aria-label="Pagination">
          <button class="icon-btn" :disabled="currentPage <= 1" :aria-label="t('orders.prev')" @click="goToPage(currentPage - 1)"><AppIcon name="chevron-left" /></button>
          <button
            v-for="p in lastPage"
            :key="p"
            class="pager__btn"
            :class="{ 'is-active': p === currentPage }"
            @click="goToPage(p)"
          >{{ p }}</button>
          <button class="icon-btn" :disabled="currentPage >= lastPage" :aria-label="t('orders.next')" @click="goToPage(currentPage + 1)"><AppIcon name="chevron-right" /></button>
        </nav>
      </template>
    </section>

    <RateOrderModal
      :show="showRateModal"
      :order="rateOrder"
      @submitted="onRateSubmitted"
      @close="onRateClosed"
    />
  </div>
</template>

<style scoped>
.list { display: grid; gap: 18px; }
.order { display: grid; gap: 18px; padding: 22px 24px; border-radius: var(--radius-xl); background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow-xs); transition: box-shadow 0.3s var(--ease); }
.order:hover { box-shadow: var(--shadow-md); }
.order__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.order__id { display: flex; align-items: center; gap: 12px; }
.order__id div { display: grid; }
.order__id strong { font-size: 1.08rem; }
.order__id small { color: var(--muted); }
.order__icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 16px; background: var(--bg-soft); font-size: 1.4rem; }
.status { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: var(--radius-pill); font-size: 0.82rem; font-weight: 800; }
.status i { width: 8px; height: 8px; border-radius: 50%; }

.track { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); margin: 0; padding: 0; list-style: none; }
.track::before, .track::after { content: ""; position: absolute; top: 15px; left: 12.5%; height: 3px; border-radius: 3px; }
.track::before { right: 12.5%; background: var(--stone-100); }
.track::after { width: calc(75% * var(--progress)); background: linear-gradient(90deg, var(--brand-400), var(--brand-600)); transition: width 0.8s var(--ease); }
.track li { position: relative; z-index: 1; display: grid; justify-items: center; gap: 6px; }
.track span { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: #fff; border: 2px solid var(--stone-200); color: var(--stone-400); font-size: 0.8rem; font-weight: 800; }
.track small { font-size: 0.78rem; font-weight: 700; color: var(--stone-400); }
.track .is-done span { background: var(--brand-500); border-color: var(--brand-500); color: #fff; }
.track .is-done small { color: var(--ink-2); }
.track .is-now span { box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.2); }
.cancelled { margin: 0; padding: 10px 14px; border-radius: var(--radius-md); background: #fef2f2; color: #b91c1c; font-weight: 700; font-size: 0.9rem; }

.items { display: grid; gap: 10px; margin: 0; padding: 14px; list-style: none; border-radius: var(--radius-lg); background: var(--bg-soft); }
.items li { display: grid; grid-template-columns: 52px 1fr auto; align-items: center; gap: 12px; }
.items__thumb { display: grid; place-items: center; width: 52px; height: 52px; overflow: hidden; border-radius: 14px; background: #fff; }
.items__thumb img { width: 100%; height: 100%; object-fit: cover; }
.items__info { display: grid; min-width: 0; }
.items__info strong { font-size: 0.94rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.items__info small { color: var(--muted); }
.items__price { font-size: 0.95rem; }

.order__foot { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
.order__ship { margin: 0; color: var(--muted); font-size: 0.88rem; max-width: 46ch; }
.order__actions { display: flex; align-items: center; gap: 10px; margin-left: auto; flex-wrap: wrap; }
.order__total { display: grid; justify-items: end; margin-left: 8px; }
.order__total small { color: var(--muted); font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
.order__total strong { font-size: 1.4rem; font-weight: 800; letter-spacing: -0.02em; }

.pager { display: flex; justify-content: center; gap: 6px; flex-wrap: wrap; margin-top: 18px; }
.pager__btn { min-width: 42px; height: 42px; padding: 0 14px; border-radius: var(--radius-pill); border: 1px solid var(--line); background: #fff; font-weight: 700; cursor: pointer; }
.pager__btn:hover:not(:disabled) { background: var(--brand-50); }
.pager__btn.is-active { background: var(--ink); border-color: var(--ink); color: #fff; }
.pager__btn:disabled { opacity: 0.4; cursor: not-allowed; }

@media (max-width: 560px) {
  .order { padding: 16px; }
  .track small { font-size: 0.68rem; }
  .order__actions { margin-left: 0; width: 100%; }
  .order__total { margin-left: auto; }
}
</style>
