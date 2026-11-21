<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { formatCurrency } from '@/utils/format';

const props = defineProps({
  product: { type: Object, default: null },
  admin: { type: Boolean, default: false },
});

const emit = defineEmits(['add-to-cart', 'add-to-wishlist', 'edit', 'delete']);

const discountLabel = computed(() => {
  if (!props.product?.has_discount || !props.product?.promotion) return null;
  const p = props.product.promotion;
  return p.discount_type === 'percentage' ? `-${p.discount_value}%` : `-${formatCurrency(p.discount_value)}`;
});

const savingsPercent = computed(() => {
  if (!props.product?.has_discount || !props.product?.price) return null;
  const saved = props.product.price - props.product.discount_price;
  return Math.round((saved / props.product.price) * 100);
});

const stock = computed(() => Number(props.product?.stock) || 0);
const outOfStock = computed(() => stock.value < 1);
const lowStock = computed(() => !outOfStock.value && stock.value <= 10);

// Descriptions are rich text; the card only needs a short plain-text teaser.
const teaser = computed(() => {
  const html = props.product?.description ?? '';
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  return text || 'Ready to ship — tap to see details.';
});

const detailRoute = computed(() => ({ name: 'product-detail', params: { id: props.product?.id } }));

// Small feedback animations on the action buttons.
const added = ref(false);
const hearted = ref(false);
function onCart() {
  if (outOfStock.value) return;
  added.value = true;
  setTimeout(() => { added.value = false; }, 900);
  emit('add-to-cart', props.product);
}
function onWish() {
  hearted.value = true;
  setTimeout(() => { hearted.value = false; }, 700);
  emit('add-to-wishlist', props.product);
}
</script>

<template>
  <article class="pc" :class="{ 'pc--oos': outOfStock }">
    <div class="pc__media">
      <RouterLink :to="detailRoute" class="pc__img-link" :aria-label="product?.name">
        <img v-if="product?.image" :src="product.image" :alt="product.name" loading="lazy" class="pc__img">
        <div v-else class="pc__placeholder">
          <span>🛍️</span>
          <small>No image yet</small>
        </div>
      </RouterLink>

      <div class="pc__badges">
        <span v-if="discountLabel" class="pc__ribbon">{{ discountLabel }}</span>
        <span v-if="outOfStock" class="tag tag--dark">Sold out</span>
        <span v-else-if="lowStock" class="tag tag--sun">Only {{ stock }} left</span>
      </div>

      <div class="pc__float">
        <button class="pc__fab" :class="{ 'is-pop': hearted }" type="button" aria-label="Save to wishlist" data-tip="Save" @click="onWish">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" /></svg>
        </button>
        <RouterLink class="pc__fab pc__fab--reveal" :to="detailRoute" aria-label="Quick view" data-tip="View">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
        </RouterLink>
      </div>
    </div>

    <div class="pc__body">
      <span class="pc__cat">{{ product?.category?.name ?? 'General' }}</span>
      <RouterLink :to="detailRoute" class="pc__title">{{ product?.name ?? 'Product' }}</RouterLink>
      <p class="pc__text">{{ teaser }}</p>

      <div class="pc__foot">
        <div class="pc__price">
          <template v-if="product?.has_discount">
            <strong class="pc__now pc__now--sale">{{ formatCurrency(product?.discount_price) }}</strong>
            <span class="pc__was">
              <s>{{ formatCurrency(product?.price) }}</s>
              <em v-if="savingsPercent">-{{ savingsPercent }}%</em>
            </span>
          </template>
          <strong v-else class="pc__now">{{ formatCurrency(product?.price) }}</strong>
          <span class="pc__stock" :class="{ 'is-low': lowStock, 'is-out': outOfStock }">
            <i />{{ outOfStock ? 'Out of stock' : `${stock} in stock` }}
          </span>
        </div>

        <button
          class="pc__add"
          :class="{ 'is-added': added }"
          type="button"
          :disabled="outOfStock"
          :aria-label="outOfStock ? 'Out of stock' : 'Add to cart'"
          :data-tip="outOfStock ? 'Sold out' : 'Add to cart'"
          @click="onCart"
        >
          <svg v-if="!added" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
        </button>
      </div>

      <div v-if="admin" class="pc__admin">
        <button class="icon-btn icon-btn--sm" type="button" aria-label="Edit" data-tip="Edit" @click="emit('edit', product)"><AppIcon name="edit" :size="15" /></button>
        <button class="icon-btn icon-btn--sm icon-btn--danger" type="button" aria-label="Delete" data-tip="Delete" @click="emit('delete', product)"><AppIcon name="trash" :size="15" /></button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.pc {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-xs);
  transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease), border-color 0.25s ease;
}
.pc:hover {
  transform: translateY(-6px);
  border-color: var(--brand-200);
  box-shadow: 0 28px 50px -26px rgba(11, 42, 31, 0.38);
}

/* Media */
.pc__media {
  position: relative;
  aspect-ratio: 1 / 0.86;
  margin: 8px 8px 0;
  overflow: hidden;
  border-radius: calc(var(--radius-lg) - 6px);
  background: linear-gradient(160deg, var(--brand-50), #f8faf7);
}
.pc__img-link { display: block; width: 100%; height: 100%; }
.pc__img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s var(--ease); }
.pc:hover .pc__img { transform: scale(1.07); }
.pc__placeholder { display: grid; place-content: center; justify-items: center; gap: 4px; width: 100%; height: 100%; color: var(--muted); }
.pc__placeholder span { font-size: 2.4rem; filter: grayscale(0.2); }
.pc__placeholder small { font-weight: 600; font-size: 0.78rem; }
.pc--oos .pc__img { filter: grayscale(0.6) opacity(0.75); }

.pc__badges { position: absolute; top: 10px; left: 10px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.pc__ribbon {
  padding: 5px 10px;
  border-radius: 10px;
  background: linear-gradient(135deg, #fb7185, var(--coral));
  color: #fff;
  font-size: 0.78rem;
  font-weight: 800;
  box-shadow: 0 8px 16px -8px rgba(242, 84, 91, 0.8);
}

.pc__float { position: absolute; top: 10px; right: 10px; display: flex; flex-direction: column; gap: 8px; }
.pc__fab {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(6px);
  color: var(--ink);
  cursor: pointer;
  box-shadow: 0 6px 14px -6px rgba(11, 42, 31, 0.35);
  transition: transform 0.25s var(--ease), background 0.2s ease, color 0.2s ease, opacity 0.25s ease;
}
.pc__float [data-tip]::after { left: auto; right: calc(100% + 8px); bottom: 50%; transform: translate(4px, 50%); }
.pc__float [data-tip]:hover::after { transform: translate(0, 50%); }
.pc__fab:hover { background: #fff; color: var(--coral); transform: scale(1.08); }
.pc__fab--reveal { opacity: 0; transform: translateX(8px); }
.pc__fab--reveal:hover { color: var(--brand-700); }
.pc:hover .pc__fab--reveal { opacity: 1; transform: translateX(0); }
.pc__fab.is-pop { animation: heart 0.6s var(--ease); color: var(--coral); }
.pc__fab.is-pop svg { fill: currentColor; }
@keyframes heart { 0% { transform: scale(1); } 30% { transform: scale(1.35); } 60% { transform: scale(0.92); } 100% { transform: scale(1); } }

/* Body */
.pc__body { display: flex; flex-direction: column; flex: 1; padding: 14px 16px 16px; }
.pc__cat { font-size: 0.68rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--brand-600); }
.pc__title {
  margin-top: 4px;
  font-size: 1.02rem;
  font-weight: 750;
  line-height: 1.3;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pc__title:hover { color: var(--brand-700); }
.pc__text {
  margin: 6px 0 0;
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.5em;
}

.pc__foot { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; margin-top: auto; padding-top: 14px; }
.pc__price { display: grid; gap: 2px; min-width: 0; }
.pc__now { font-size: 1.3rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); line-height: 1.1; }
.pc__now--sale { color: #e11d48; }
.pc__was { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; color: var(--stone-400); }
.pc__was em { font-style: normal; font-weight: 800; color: #e11d48; background: var(--coral-soft); padding: 1px 6px; border-radius: 6px; font-size: 0.7rem; }
.pc__stock { display: inline-flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 0.74rem; font-weight: 650; color: var(--brand-700); }
.pc__stock i { width: 7px; height: 7px; border-radius: 50%; background: var(--brand-500); box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.18); }
.pc__stock.is-low { color: #b45309; }
.pc__stock.is-low i { background: var(--sun); box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2); }
.pc__stock.is-out { color: #dc2626; }
.pc__stock.is-out i { background: #dc2626; box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.15); }

.pc__add {
  display: grid;
  place-items: center;
  flex: none;
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 16px;
  background: var(--ink);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 10px 20px -12px rgba(11, 42, 31, 0.8);
  transition: transform 0.25s var(--ease), background 0.2s ease, box-shadow 0.2s ease;
}
.pc__add:hover { background: var(--brand-600); transform: translateY(-2px) rotate(-4deg); box-shadow: var(--shadow-brand); }
.pc__add.is-added { background: var(--brand-500); animation: bumpIn 0.5s var(--ease); }
.pc__add:disabled { background: var(--stone-200); color: var(--stone-400); cursor: not-allowed; box-shadow: none; transform: none; }
@keyframes bumpIn { 0% { transform: scale(0.85); } 60% { transform: scale(1.1); } 100% { transform: scale(1); } }

.pc__admin { display: flex; gap: 8px; margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--line); }

@media (max-width: 640px) {
  .pc__body { padding: 12px; }
  .pc__now { font-size: 1.1rem; }
  .pc__add { width: 40px; height: 40px; border-radius: 13px; }
  .pc__text { display: none; }
  .pc__fab--reveal { display: none; }
}
</style>
