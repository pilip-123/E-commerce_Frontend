<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import CartItem from '@/components/CartItem.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';
import ProductCard from '@/components/ProductCard.vue';
import { formatCurrency } from '@/utils/format';
import api from '@/api/axios';
import {
  fetchCart,
  addToCart,
  removeCartItem,
  updateCartItem,
  useCart,
} from '@/stores/cart';
import { useAuth } from '@/stores/auth';
import { addToWishlist } from '@/stores/wishlist';
import { useLocale } from '@/composables/useLocale';

const router = useRouter();
const auth = useAuth();
const cartState = useCart();

const promoState = reactive({
  promotions: [],
  loading: false,
});

const discountCode = ref('');
const discountApplied = ref(loadDiscount());
const discountError = ref('');
const applyingDiscount = ref(false);

const { t } = useLocale();

function loadDiscount() {
  try {
    return JSON.parse(localStorage.getItem('cart_discount') || 'null');
  } catch {
    return null;
  }
}

function saveDiscount(d) {
  if (d) {
    localStorage.setItem('cart_discount', JSON.stringify(d));
  } else {
    localStorage.removeItem('cart_discount');
  }
}

const originalTotal = computed(() => cartState.total);

const discountAmount = computed(() => {
  if (!discountApplied.value) return 0;
  const total = cartState.total;
  if (discountApplied.value.type === 'percentage') {
    return total * (discountApplied.value.value / 100);
  }
  return Math.min(discountApplied.value.value, total);
});

const finalTotal = computed(() => formatCurrency(cartState.total - discountAmount.value));

const total = computed(() => formatCurrency(cartState.total));
const itemCount = computed(() => cartState.items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0));
const savedOnSale = computed(() => cartState.items.reduce((sum, item) => {
  const p = item.product;
  return p?.has_discount ? sum + (Number(p.price) - Number(p.discount_price)) * (Number(item.quantity) || 1) : sum;
}, 0));

const promoProducts = computed(() => {
  const seen = new Set();
  const products = [];
  for (const promo of promoState.promotions) {
    if (!promo.products) continue;
    for (const product of promo.products) {
      if (!seen.has(product.id)) {
        seen.add(product.id);
        products.push({ ...product, promotion: promo, has_discount: true });
      }
    }
  }
  return products;
});

onMounted(async () => {
  await fetchCart();
  await fetchPromotions();
});

async function fetchPromotions() {
  promoState.loading = true;
  try {
    const { data } = await api.get('/promotions/active');
    promoState.promotions = data.data ?? [];
  } catch {
    promoState.promotions = [];
  } finally {
    promoState.loading = false;
  }
}

async function increase(item) {
  await updateCartItem(item.id, item.quantity + 1);
}

async function decrease(item) {
  if (item.quantity <= 1) {
    askRemove(item);
    return;
  }

  await updateCartItem(item.id, item.quantity - 1);
}

async function handleRemove(item) {
  askRemove(item);
}

// Ask before removing anything.
const pendingRemove = ref(null);
const removing = ref(false);
function askRemove(item) { pendingRemove.value = item; }
async function confirmRemove() {
  const item = pendingRemove.value;
  if (!item) return;
  removing.value = true;
  try {
    await removeCartItem(item.id);
  } finally {
    removing.value = false;
    pendingRemove.value = null;
  }
}

async function handleAddToCart(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  await addToCart(product.id, 1);
}

async function handleAddToWishlist(product) {
  if (!auth.token) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  await addToWishlist(product.id);
}

async function applyDiscount() {
  const code = discountCode.value.trim().toUpperCase();
  if (!code) return;

  if (!code.startsWith('VIP-') || code.length < 8) {
    discountError.value = 'Invalid VIP code format.';
    return;
  }

  applyingDiscount.value = true;
  discountError.value = '';

  try {
    const { data } = await api.post('/check-discount', { code });
    const applied = { type: data.type, value: data.value, code };
    discountApplied.value = applied;
    saveDiscount(applied);
    discountError.value = '';
  } catch (e) {
    discountApplied.value = null;
    saveDiscount(null);
    discountError.value = e.response?.data?.message || 'Invalid or expired code.';
  } finally {
    applyingDiscount.value = false;
  }
}

function removeDiscount() {
  discountApplied.value = null;
  discountCode.value = '';
  discountError.value = '';
  saveDiscount(null);
}
</script>

<template>
  <div class="page cart">
    <header class="cart__head">
      <div>
        <span class="eyebrow">🛒 {{ t('cart.title') }}</span>
        <h1>Your shopping cart</h1>
        <p class="muted">
          <template v-if="cartState.items.length">{{ itemCount }} item{{ itemCount === 1 ? '' : 's' }} ready for checkout</template>
          <template v-else>{{ t('cart.empty_hint') }}</template>
        </p>
      </div>
      <RouterLink class="icon-btn icon-btn--label" to="/products"><AppIcon name="arrow-left" :size="16" /> {{ t('cart.continue') }}</RouterLink>
    </header>

    <div v-if="cartState.loading && !cartState.items.length" class="cart__grid">
      <div class="stack">
        <div v-for="n in 3" :key="n" class="skeleton" style="height: 120px; border-radius: 20px;" />
      </div>
      <div class="skeleton" style="height: 360px; border-radius: 28px;" />
    </div>

    <div v-else-if="cartState.items.length" class="cart__grid">
      <section class="stack">
        <TransitionGroup name="list" tag="div" class="stack">
          <CartItem
            v-for="item in cartState.items"
            :key="item.id"
            :item="item"
            @increase="increase"
            @decrease="decrease"
            @remove="handleRemove"
          />
        </TransitionGroup>
        <p v-if="savedOnSale > 0" class="saved">🎉 You're saving <strong>{{ formatCurrency(savedOnSale) }}</strong> with sale prices.</p>
      </section>

      <aside class="summary">
        <h3>{{ t('checkout.order_summary') }}</h3>

        <div class="summary__rows">
          <div><span>Subtotal ({{ itemCount }})</span><strong>{{ total }}</strong></div>
          <div v-if="discountApplied" class="is-discount">
            <span>{{ t('promotions.discount') }} · {{ discountApplied.code }}</span>
            <strong>−{{ formatCurrency(discountAmount) }}</strong>
          </div>
        </div>

        <div class="code">
          <label class="label" for="vip-code">Have a VIP code?</label>
          <div v-if="!discountApplied" class="code__row">
            <input
              id="vip-code"
              v-model="discountCode"
              type="text"
              placeholder="VIP-XXXX"
              class="input"
              @keyup.enter="applyDiscount"
            >
            <button class="icon-btn icon-btn--lg icon-btn--dark" type="button" :disabled="applyingDiscount || !discountCode.trim()" aria-label="Apply code" data-tip="Apply" @click="applyDiscount">
              <AppIcon :name="applyingDiscount ? 'refresh' : 'check'" :size="18" />
            </button>
          </div>
          <div v-else class="code__applied">
            <span><AppIcon name="ticket" :size="16" /> <strong>{{ discountApplied.code }}</strong> applied</span>
            <button class="icon-btn icon-btn--sm icon-btn--danger" type="button" aria-label="Remove code" data-tip="Remove" @click="removeDiscount"><AppIcon name="x" :size="14" /></button>
          </div>
          <p v-if="discountError" class="code__error">{{ discountError }}</p>
        </div>

        <div class="summary__total">
          <span>{{ t('cart.total') }}</span>
          <strong>{{ discountApplied ? finalTotal : total }}</strong>
        </div>

        <button class="button button--lg button--block" type="button" @click="router.push({ name: 'checkout' })">
          <AppIcon name="lock" /> {{ t('cart.checkout') }}
        </button>
        <p class="summary__note">🔒 You'll confirm your address on the next step.</p>
      </aside>
    </div>

    <div v-else class="empty-state empty-cart">
      <span class="empty-state__icon">🛒</span>
      <h3>{{ t('cart.empty') }}</h3>
      <p>{{ t('cart.empty_hint') }}</p>
      <RouterLink class="button" to="/products"><AppIcon name="bag" /> Start shopping</RouterLink>
    </div>

    <section v-if="promoProducts.length" class="section">
      <div class="section__header">
        <div>
          <span class="eyebrow">🔥 {{ t('promotions.title') }}</span>
          <h2>Deals you might like</h2>
        </div>
        <RouterLink class="icon-btn icon-btn--lg" to="/promotions" :aria-label="t('general.view')" :data-tip="t('nav.promotions')"><AppIcon name="arrow-right" :size="20" /></RouterLink>
      </div>
      <div class="grid-products">
        <ProductCard
          v-for="product in promoProducts"
          :key="product.id"
          :product="product"
          @add-to-cart="handleAddToCart"
          @add-to-wishlist="handleAddToWishlist"
        />
      </div>
    </section>
    <ConfirmModal
      :show="!!pendingRemove"
      title="Remove from cart?"
      :message="`Remove ${pendingRemove?.product?.name ?? 'this item'} from your cart?`"
      confirm-text="Remove"
      cancel-text="Keep it"
      :loading="removing"
      danger
      @confirm="confirmRemove"
      @cancel="pendingRemove = null"
    />
  </div>
</template>

<style scoped>
.cart { gap: 26px; }
.cart__head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.cart__head h1 { margin: 4px 0 4px; font-size: clamp(1.8rem, 3.4vw, 2.5rem); letter-spacing: -0.035em; }
.cart__head p { margin: 0; }

.cart__grid { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 24px; align-items: start; }

.saved { margin: 4px 0 0; padding: 12px 16px; border-radius: var(--radius-md); background: var(--sun-soft); color: #92400e; font-size: 0.9rem; }

.summary {
  position: sticky;
  top: calc(var(--header-h) + 16px);
  display: grid;
  gap: 18px;
  padding: 24px;
  border-radius: var(--radius-xl);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-md);
}
.summary h3 { margin: 0; font-size: 1.2rem; }
.summary__rows { display: grid; gap: 10px; }
.summary__rows div { display: flex; justify-content: space-between; gap: 12px; font-size: 0.92rem; color: var(--muted); }
.summary__rows strong { color: var(--ink); }
.summary__rows .is-discount strong { color: var(--brand-700); }

.code { display: grid; gap: 8px; padding: 14px; border-radius: var(--radius-lg); background: var(--bg-soft); border: 1px dashed var(--brand-200); }
.code__row { display: flex; gap: 8px; }
.code__row .input { text-transform: uppercase; }
.code__row .icon-btn { width: 46px; height: 46px; }
.code__applied { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.9rem; color: var(--brand-800); }
.code__applied span { display: inline-flex; align-items: center; gap: 6px; }
.code__error { margin: 0; color: #dc2626; font-size: 0.8rem; font-weight: 600; }

.summary__total { display: flex; justify-content: space-between; align-items: baseline; padding-top: 16px; border-top: 1px dashed var(--line-strong); }
.summary__total span { font-weight: 700; color: var(--muted); }
.summary__total strong { font-size: 1.8rem; font-weight: 800; letter-spacing: -0.03em; }
.summary__note { margin: -6px 0 0; text-align: center; font-size: 0.8rem; color: var(--muted); }

.empty-cart { padding: 64px 24px; }

.list-enter-active, .list-leave-active { transition: all 0.3s var(--ease); }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateX(-16px); }

@media (max-width: 960px) {
  .cart__grid { grid-template-columns: 1fr; }
  .summary { position: static; }
}
</style>
