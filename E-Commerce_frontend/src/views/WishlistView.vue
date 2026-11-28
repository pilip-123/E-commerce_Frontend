<script setup>
import { onMounted, ref } from 'vue';
import WishlistItem from '@/components/WishlistItem.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';
import { addToCart } from '@/stores/cart';
import { fetchWishlist, removeWishlistItem, useWishlist } from '@/stores/wishlist';
import { useLocale } from '@/composables/useLocale';

const wishlistState = useWishlist();
const { t } = useLocale();
const toast = ref('');
let toastTimer = null;

function showToast(message) {
  toast.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.value = ''; }, 2600);
}

onMounted(async () => {
  await fetchWishlist();
});

async function handleAddToCart(item) {
  try {
    await addToCart(item.product.id);
    showToast(`🛒 ${item.product.name} added to your cart`);
  } catch (error) {
    showToast(error.response?.data?.message ?? 'Could not add to cart');
  }
}

function handleRemove(item) {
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
    await removeWishlistItem(item.id);
    showToast('💔 Removed from wishlist');
  } finally {
    removing.value = false;
    pendingRemove.value = null;
  }
}
</script>

<template>
  <div class="page">
    <header class="head">
      <div>
        <span class="eyebrow">❤️ {{ t('wishlist.title') }}</span>
        <h1>Saved for later</h1>
        <p class="muted">
          {{ wishlistState.items.length ? `${wishlistState.items.length} item${wishlistState.items.length === 1 ? '' : 's'} you love` : t('wishlist.empty_hint') }}
        </p>
      </div>
      <div class="head__actions">
        <RouterLink class="icon-btn icon-btn--lg" to="/products" :aria-label="t('products.title')" :data-tip="t('products.title')"><AppIcon name="grid" :size="20" /></RouterLink>
        <RouterLink v-if="wishlistState.items.length" class="icon-btn icon-btn--lg icon-btn--brand" to="/cart" :aria-label="t('nav.cart')" :data-tip="t('nav.cart')"><AppIcon name="cart" :size="20" /></RouterLink>
      </div>
    </header>

    <div v-if="wishlistState.loading && !wishlistState.items.length" class="grid-products">
      <div v-for="n in 4" :key="n" class="skeleton" style="height: 320px; border-radius: 20px;" />
    </div>

    <TransitionGroup v-else-if="wishlistState.items.length" name="pop" tag="div" class="grid-products">
      <WishlistItem
        v-for="item in wishlistState.items"
        :key="item.id"
        :item="item"
        @add-to-cart="handleAddToCart"
        @remove="handleRemove"
      />
    </TransitionGroup>

    <div v-else class="empty-state">
      <span class="empty-state__icon">💚</span>
      <h3>{{ t('wishlist.empty') }}</h3>
      <p>{{ t('wishlist.empty_hint') }}</p>
      <RouterLink class="button" to="/products"><AppIcon name="sparkles" /> Discover products</RouterLink>
    </div>

    <Transition name="toast">
      <div v-if="toast" class="toast" role="status">{{ toast }}</div>
    </Transition>
    <ConfirmModal
      :show="!!pendingRemove"
      title="Remove from wishlist?"
      :message="`Remove ${pendingRemove?.product?.name ?? 'this item'} from your wishlist?`"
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
.head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
.head > div:first-child { min-width: 0; }
.head h1 { margin: 4px 0 4px; font-size: clamp(1.8rem, 3.4vw, 2.5rem); letter-spacing: -0.035em; }
.head p { margin: 0; }
.head__actions { display: flex; gap: 10px; flex-wrap: wrap; }

.pop-leave-active { transition: all 0.3s var(--ease); }
.pop-leave-to { opacity: 0; transform: scale(0.9); }
.toast-enter-active, .toast-leave-active { transition: all 0.3s var(--ease); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>
