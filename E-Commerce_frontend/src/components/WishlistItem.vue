<script setup>
import { computed } from 'vue';
import { formatCurrency } from '@/utils/format';

const props = defineProps({
  item: { type: Object, default: null },
});

const emit = defineEmits(['add-to-cart', 'remove']);

const product = computed(() => props.item?.product ?? {});
const outOfStock = computed(() => product.value.stock !== undefined && Number(product.value.stock) < 1);
const price = computed(() => (product.value.has_discount ? product.value.discount_price : product.value.price));
</script>

<template>
  <article class="wi">
    <RouterLink :to="{ name: 'product-detail', params: { id: product.id } }" class="wi__media">
      <img v-if="product.image" :src="product.image" :alt="product.name" loading="lazy">
      <span v-else class="wi__empty">🛍️</span>
      <span v-if="outOfStock" class="tag tag--dark wi__oos">Sold out</span>
    </RouterLink>

    <button class="wi__remove" type="button" aria-label="Remove from wishlist" data-tip="Remove" @click="emit('remove', item)">
      <AppIcon name="heart" :size="17" filled />
    </button>

    <div class="wi__body">
      <span class="wi__cat">{{ product.category?.name ?? 'Saved item' }}</span>
      <RouterLink :to="{ name: 'product-detail', params: { id: product.id } }" class="wi__name">{{ product.name ?? 'Wishlist item' }}</RouterLink>
      <div class="wi__foot">
        <p class="wi__price">
          <strong :class="{ sale: product.has_discount }">{{ formatCurrency(price) }}</strong>
          <s v-if="product.has_discount">{{ formatCurrency(product.price) }}</s>
        </p>
        <button
          class="icon-btn icon-btn--dark"
          type="button"
          :disabled="outOfStock"
          :aria-label="outOfStock ? 'Out of stock' : 'Move to cart'"
          :data-tip="outOfStock ? 'Sold out' : 'Move to cart'"
          @click="emit('add-to-cart', item)"
        >
          <AppIcon name="cart-plus" :size="18" />
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.wi {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-xs);
  transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease);
  animation: fadeUp 0.4s var(--ease) both;
}
.wi:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
.wi__media { position: relative; display: block; aspect-ratio: 1 / 0.85; margin: 8px 8px 0; border-radius: 14px; overflow: hidden; background: var(--brand-50); }
.wi__media img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s var(--ease); }
.wi:hover .wi__media img { transform: scale(1.06); }
.wi__empty { display: grid; place-items: center; height: 100%; font-size: 2.6rem; }
.wi__oos { position: absolute; left: 10px; top: 10px; }
.wi__remove {
  position: absolute;
  top: 18px;
  right: 18px;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: var(--coral);
  cursor: pointer;
  box-shadow: 0 8px 16px -8px rgba(11, 42, 31, 0.4);
  transition: transform 0.2s var(--ease);
}
.wi__remove:hover { transform: scale(1.1) rotate(-8deg); }
.wi__body { display: grid; gap: 4px; padding: 14px 16px 16px; }
.wi__cat { font-size: 0.68rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--brand-600); }
.wi__name { font-weight: 750; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wi__name:hover { color: var(--brand-700); }
.wi__foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; }
.wi__price { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin: 0; }
.wi__price strong { font-size: 1.2rem; font-weight: 800; }
.wi__price strong.sale { color: #e11d48; }
.wi__price s { color: var(--stone-400); font-size: 0.85rem; }
</style>
