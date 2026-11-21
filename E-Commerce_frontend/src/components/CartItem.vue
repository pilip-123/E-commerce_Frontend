<script setup>
import { computed } from 'vue';
import { formatCurrency } from '@/utils/format';

const props = defineProps({
  item: { type: Object, default: null },
});

const emit = defineEmits(['increase', 'decrease', 'remove']);

const effectivePrice = computed(() => props.item?.product?.discount_price ?? props.item?.product?.price ?? 0);
const subtotal = computed(() => effectivePrice.value * (props.item?.quantity ?? 1));

const discountLabel = computed(() => {
  if (!props.item?.product?.has_discount) return null;
  return `-${Math.round((1 - props.item.product.discount_price / props.item.product.price) * 100)}%`;
});
</script>

<template>
  <article class="ci">
    <RouterLink :to="{ name: 'product-detail', params: { id: item?.product?.id } }" class="ci__media">
      <img v-if="item?.product?.image" :src="item.product.image" :alt="item.product.name" loading="lazy">
      <span v-else>🛍️</span>
      <em v-if="discountLabel">{{ discountLabel }}</em>
    </RouterLink>

    <div class="ci__info">
      <span class="ci__cat">{{ item?.product?.category?.name ?? 'Product' }}</span>
      <RouterLink :to="{ name: 'product-detail', params: { id: item?.product?.id } }" class="ci__name">
        {{ item?.product?.name ?? 'Cart item' }}
      </RouterLink>
      <p class="ci__price">
        <strong :class="{ sale: item?.product?.has_discount }">{{ formatCurrency(effectivePrice) }}</strong>
        <s v-if="item?.product?.has_discount">{{ formatCurrency(item?.product?.price) }}</s>
        <span>each</span>
      </p>
    </div>

    <div class="ci__qty">
      <button type="button" :aria-label="item?.quantity <= 1 ? 'Remove' : 'Decrease'" @click="emit('decrease', item)">
        <AppIcon :name="item?.quantity <= 1 ? 'trash' : 'minus'" :size="15" />
      </button>
      <strong>{{ item?.quantity ?? 1 }}</strong>
      <button type="button" aria-label="Increase" @click="emit('increase', item)"><AppIcon name="plus" :size="15" /></button>
    </div>

    <div class="ci__total">
      <strong>{{ formatCurrency(subtotal) }}</strong>
      <button type="button" class="icon-btn icon-btn--sm icon-btn--danger" aria-label="Remove from cart" data-tip="Remove" @click="emit('remove', item)"><AppIcon name="trash" :size="15" /></button>
    </div>
  </article>
</template>

<style scoped>
.ci {
  display: grid;
  grid-template-columns: 92px 1fr auto auto;
  align-items: center;
  gap: 18px;
  padding: 14px 18px 14px 14px;
  border-radius: var(--radius-lg);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-xs);
  transition: box-shadow 0.25s var(--ease), border-color 0.25s ease, transform 0.25s var(--ease);
  animation: fadeUp 0.35s var(--ease) both;
}
.ci:hover { border-color: var(--brand-200); box-shadow: var(--shadow-sm); }

.ci__media {
  position: relative;
  display: grid;
  place-items: center;
  width: 92px;
  height: 92px;
  overflow: hidden;
  border-radius: 16px;
  background: var(--brand-50);
  font-size: 2rem;
}
.ci__media img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s var(--ease); }
.ci:hover .ci__media img { transform: scale(1.06); }
.ci__media em { position: absolute; top: 6px; left: 6px; padding: 2px 7px; border-radius: 8px; background: var(--coral); color: #fff; font-style: normal; font-size: 0.7rem; font-weight: 800; }

.ci__info { display: grid; gap: 2px; min-width: 0; }
.ci__cat { font-size: 0.68rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--brand-600); }
.ci__name { font-size: 1.02rem; font-weight: 750; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ci__name:hover { color: var(--brand-700); }
.ci__price { display: flex; align-items: baseline; gap: 8px; margin: 4px 0 0; font-size: 0.88rem; }
.ci__price strong { color: var(--ink); }
.ci__price strong.sale { color: #e11d48; }
.ci__price s { color: var(--stone-400); font-size: 0.8rem; }
.ci__price span { color: var(--muted); font-size: 0.78rem; }

.ci__qty { display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: var(--radius-pill); background: var(--stone-100); }
.ci__qty button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: var(--ink);
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: var(--shadow-xs);
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s var(--ease);
}
.ci__qty button:hover { background: var(--ink); color: #fff; }
.ci__qty button:active { transform: scale(0.9); }
.ci__qty strong { min-width: 30px; text-align: center; font-size: 0.98rem; }

.ci__total { display: flex; align-items: center; justify-content: flex-end; gap: 10px; min-width: 120px; }
.ci__total strong { font-size: 1.12rem; font-weight: 800; letter-spacing: -0.02em; }
.ci__remove { padding: 0; border: 0; background: none; color: var(--stone-400); font-size: 0.78rem; font-weight: 700; cursor: pointer; }
.ci__remove:hover { color: #dc2626; text-decoration: underline; }

@media (max-width: 640px) {
  .ci { grid-template-columns: 72px 1fr; gap: 12px; padding: 12px; }
  .ci__media { width: 72px; height: 72px; grid-row: span 2; }
  .ci__qty { justify-self: start; }
  .ci__total { grid-column: 2; justify-content: space-between; min-width: 0; }
}
</style>
