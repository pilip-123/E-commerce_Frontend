<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/stores/auth';
import { clearCart, fetchCart, useCart } from '@/stores/cart';
import api from '@/api/axios';
import { formatCurrency } from '@/utils/format';
import ConfirmModal from '@/components/ConfirmModal.vue';
import { useLocale } from '@/composables/useLocale';

const router = useRouter();
const auth = useAuth();
const cartState = useCart();
const submitting = ref(false);
const errorMessage = ref('');
const showConfirmModal = ref(false);

function loadDiscount() {
  try {
    return JSON.parse(localStorage.getItem('cart_discount') || 'null');
  } catch {
    return null;
  }
}

const discount = ref(loadDiscount());
const hasProfile = ref(false);
const editing = ref(false);

const form = reactive({
  name: '',
  phone: '',
  shipping_address: '',
});

async function loadProfile() {
  try {
    const { data } = await api.get('/profile');
    const user = data.user;
    form.name = user.name ?? auth.user?.name ?? '';
    form.phone = user.phone ?? auth.user?.phone ?? '';
    form.shipping_address = user.address ?? auth.user?.address ?? '';
    auth.user = user;
    hasProfile.value = !!(form.phone && form.shipping_address);
  } catch {
    form.name = auth.user?.name ?? '';
    form.phone = auth.user?.phone ?? '';
    form.shipping_address = auth.user?.address ?? '';
    hasProfile.value = false;
  }
}

const total = computed(() => formatCurrency(cartState.total));

const originalTotal = computed(() => {
  return cartState.items.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity);
  }, 0);
});

const discountAmount = computed(() => {
  if (!discount.value) return 0;
  const t = cartState.total;
  if (discount.value.type === 'percentage') {
    return t * (discount.value.value / 100);
  }
  return Math.min(discount.value.value, t);
});

const finalTotal = computed(() => formatCurrency(cartState.total - discountAmount.value));

const totalSavings = computed(() => {
  const saved = originalTotal.value - cartState.total;
  return saved > 0 ? formatCurrency(saved) : null;
});

const { t } = useLocale();
const itemCount = computed(() => cartState.items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0));
const confirmMessage = computed(() => `You're about to place an order of ${itemCount.value} item${itemCount.value === 1 ? '' : 's'} for ${discount.value ? finalTotal.value : total.value}, delivered to: ${form.shipping_address}`);

onMounted(async () => {
  await loadProfile();
  await fetchCart();
});

function confirmOrder() {
  showConfirmModal.value = true;
}

async function handleSubmit() {
  submitting.value = true;
  errorMessage.value = '';

  try {
    const payload = { ...form };
    if (discount.value?.code) {
      payload.discount_code = discount.value.code;
    }
    const { data } = await api.post('/checkout', payload);
    localStorage.removeItem('cart_discount');
    await clearCart();
    showConfirmModal.value = false;
    const orderId = data?.data?.id;
    if (orderId) {
      await router.push({ name: 'order-receipt', params: { id: orderId } });
    } else {
      await router.push({ name: 'orders' });
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Unable to place order.';
    showConfirmModal.value = false;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="page co">
    <header class="co__head">
      <div>
        <span class="eyebrow">🔒 {{ t('checkout.title') }}</span>
        <h1>Almost there!</h1>
      </div>
      <ol class="steps" aria-label="Checkout progress">
        <li class="is-done"><span>✓</span>{{ t('nav.cart') }}</li>
        <li class="is-current"><span>2</span>Details</li>
        <li><span>3</span>Done</li>
      </ol>
    </header>

    <section class="co__grid">
      <form class="co__form" @submit.prevent="confirmOrder">
        <div class="card-block">
          <div class="card-block__head">
            <span class="card-block__icon"><AppIcon name="pin" :size="22" /></span>
            <div>
              <h2>{{ t('checkout.shipping') }}</h2>
              <p class="muted">Where should we send your order?</p>
            </div>
            <button v-if="hasProfile && !editing" type="button" class="icon-btn" aria-label="Change address" data-tip="Change" @click="editing = true"><AppIcon name="edit" :size="17" /></button>
          </div>

          <div v-if="hasProfile && !editing" class="address">
            <div class="address__row"><span><AppIcon name="user" /></span><div><small>Name</small><strong>{{ form.name || auth.user?.name }}</strong></div></div>
            <div class="address__row"><span><AppIcon name="phone" /></span><div><small>Phone</small><strong>{{ form.phone }}</strong></div></div>
            <div class="address__row"><span><AppIcon name="home" /></span><div><small>Address</small><strong>{{ form.shipping_address }}</strong></div></div>
          </div>

          <div v-else class="fields">
            <p v-if="!hasProfile" class="form-success">💡 Add your phone and address once — we'll use them for this order.</p>
            <div class="field">
              <label for="co-phone">Phone number</label>
              <input id="co-phone" v-model="form.phone" class="input" type="tel" placeholder="e.g. 012 345 678" required>
            </div>
            <div class="field">
              <label for="co-address">{{ t('checkout.shipping') }}</label>
              <textarea id="co-address" v-model="form.shipping_address" class="textarea" rows="3" placeholder="House no., street, district, city" required />
            </div>
          </div>
        </div>

        <p v-if="errorMessage" class="form-error">⚠️ {{ errorMessage }}</p>

        <button class="button button--lg button--block" type="submit" :disabled="submitting || !form.phone || !form.shipping_address || !cartState.items.length">
          <AppIcon name="check" /> {{ submitting ? t('general.loading') : `${t('checkout.place_order')} · ${discount ? finalTotal : total}` }}
        </button>
        <RouterLink to="/cart" class="icon-btn icon-btn--label icon-btn--soft co__back"><AppIcon name="arrow-left" :size="16" /> Back to cart</RouterLink>
      </form>

      <aside class="co__summary">
        <div class="co__summary-head">
          <h3>{{ t('checkout.order_summary') }}</h3>
          <span class="tag">{{ itemCount }} item{{ itemCount === 1 ? '' : 's' }}</span>
        </div>

        <ul class="items">
          <li v-for="item in cartState.items" :key="item.id">
            <span class="items__thumb">
              <img v-if="item.product.image" :src="item.product.image" :alt="item.product.name">
              <span v-else>🛍️</span>
              <em>{{ item.quantity }}</em>
            </span>
            <span class="items__name">{{ item.product.name }}</span>
            <span class="items__amount">
              <template v-if="item.product.has_discount">
                <s>{{ formatCurrency(item.product.price * item.quantity) }}</s>
                <strong class="sale">{{ formatCurrency(item.product.discount_price * item.quantity) }}</strong>
              </template>
              <strong v-else>{{ formatCurrency(item.product.price * item.quantity) }}</strong>
            </span>
          </li>
        </ul>

        <div class="rows">
          <div><span>Subtotal</span><strong>{{ total }}</strong></div>
          <div v-if="discount" class="is-discount"><span>Discount ({{ discount.code }})</span><strong>−{{ formatCurrency(discountAmount) }}</strong></div>
        </div>
        <div class="grand">
          <span>{{ t('cart.total') }}</span>
          <strong>{{ discount ? finalTotal : total }}</strong>
        </div>
        <p v-if="totalSavings" class="savings">🎉 You saved <strong>{{ totalSavings }}</strong> on this order</p>
      </aside>
    </section>

    <ConfirmModal
      :show="showConfirmModal"
      :title="t('checkout.place_order')"
      :message="confirmMessage"
      :confirm-text="t('checkout.place_order')"
      :loading="submitting"
      @confirm="handleSubmit"
      @cancel="showConfirmModal = false"
    />
  </div>
</template>

<style scoped>
.co { gap: 26px; }
.co__head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.co__head h1 { margin: 4px 0 0; font-size: clamp(1.8rem, 3.4vw, 2.5rem); letter-spacing: -0.035em; }

.steps { display: flex; gap: 6px; margin: 0; padding: 6px; list-style: none; border-radius: var(--radius-pill); background: #fff; border: 1px solid var(--line); }
.steps li { display: flex; align-items: center; gap: 8px; padding: 6px 14px 6px 6px; border-radius: var(--radius-pill); font-size: 0.85rem; font-weight: 700; color: var(--muted); }
.steps span { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--stone-100); font-size: 0.78rem; font-weight: 800; }
.steps .is-done span { background: var(--brand-500); color: #fff; }
.steps .is-current { background: var(--ink); color: #fff; }
.steps .is-current span { background: #fff; color: var(--ink); }

.co__grid { display: grid; grid-template-columns: minmax(0, 1fr) 400px; gap: 24px; align-items: start; }
.co__form { display: grid; gap: 16px; }
.card-block { padding: 24px; border-radius: var(--radius-xl); background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow-xs); }
.card-block__head { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
.card-block__head div { flex: 1; }
.card-block__head h2 { margin: 0; font-size: 1.2rem; }
.card-block__head p { margin: 2px 0 0; font-size: 0.88rem; }
.card-block__icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 16px; background: var(--brand-50); color: var(--brand-700); }

.address { display: grid; gap: 10px; }
.address__row { display: flex; gap: 14px; align-items: flex-start; padding: 14px 16px; border-radius: var(--radius-md); background: var(--bg-soft); border: 1px solid var(--line); }
.address__row > span { display: grid; place-items: center; width: 36px; height: 36px; flex: none; border-radius: 12px; background: #fff; color: var(--brand-700); }
.address__row small { display: block; color: var(--muted); font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
.address__row strong { font-weight: 650; line-height: 1.5; }
.fields { display: grid; gap: 14px; }
.co__back { justify-self: center; }

.co__summary {
  position: sticky;
  top: calc(var(--header-h) + 16px);
  display: grid;
  gap: 16px;
  padding: 24px;
  border-radius: var(--radius-xl);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-md);
}
.co__summary-head { display: flex; justify-content: space-between; align-items: center; }
.co__summary-head h3 { margin: 0; font-size: 1.15rem; }
.items { display: grid; gap: 12px; max-height: 320px; overflow-y: auto; margin: 0; padding: 0; list-style: none; }
.items li { display: grid; grid-template-columns: 56px 1fr auto; align-items: center; gap: 12px; }
.items__thumb { position: relative; display: grid; place-items: center; width: 56px; height: 56px; border-radius: 14px; background: var(--brand-50); }
.items__thumb img { width: 100%; height: 100%; object-fit: cover; border-radius: 14px; }
.items__thumb em { position: absolute; top: -6px; right: -6px; display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 99px; background: var(--ink); color: #fff; font-style: normal; font-size: 0.7rem; font-weight: 800; border: 2px solid #fff; }
.items__name { font-weight: 650; font-size: 0.92rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.items__amount { display: grid; justify-items: end; font-size: 0.9rem; }
.items__amount s { color: var(--stone-400); font-size: 0.78rem; }
.items__amount .sale { color: #e11d48; }
.rows { display: grid; gap: 8px; padding-top: 14px; border-top: 1px solid var(--line); }
.rows div { display: flex; justify-content: space-between; font-size: 0.92rem; color: var(--muted); }
.rows strong { color: var(--ink); }
.rows .is-discount strong { color: var(--brand-700); }
.grand { display: flex; justify-content: space-between; align-items: baseline; padding-top: 14px; border-top: 1px dashed var(--line-strong); }
.grand span { font-weight: 700; color: var(--muted); }
.grand strong { font-size: 1.9rem; font-weight: 800; letter-spacing: -0.03em; }
.savings { margin: 0; padding: 10px 14px; border-radius: var(--radius-md); background: var(--sun-soft); color: #92400e; font-size: 0.88rem; text-align: center; }

@media (max-width: 960px) {
  .co__grid { grid-template-columns: 1fr; }
  .co__summary { position: static; order: -1; }
}
@media (max-width: 560px) {
  .steps li { padding-right: 8px; font-size: 0; gap: 0; }
  .steps li.is-current { font-size: 0.8rem; gap: 6px; padding-right: 12px; }
}
</style>
