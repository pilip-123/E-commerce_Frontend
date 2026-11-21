<script setup>
import { reactive, ref, computed, watch } from 'vue';
import api from '@/api/axios';
import { formatCurrency } from '@/utils/format';

const props = defineProps({
  show: { type: Boolean, default: false },
  order: { type: Object, default: null },
});

const emit = defineEmits(['close', 'submitted']);

const reviews = reactive({});
const submitting = ref(false);
const error = ref('');

watch(() => props.show, (val) => {
  if (val && props.order?.items) {
    Object.keys(reviews).forEach(k => delete reviews[k]);
    props.order.items.forEach(item => {
      if (!item.hasReviewed) {
        reviews[item.product_id] = { rating: 0, comment: '' };
      }
    });
  }
});

const unratedItems = computed(() => {
  if (!props.order?.items) return [];
  return props.order.items.filter(i => !i.hasReviewed);
});

// Keep reviews in sync with unratedItems so v-model never reads undefined
watch(unratedItems, (items) => {
  // Clean up stale entries for items no longer in the list
  Object.keys(reviews).forEach(k => {
    if (!items.some(item => String(item.product_id) === k)) {
      delete reviews[k];
    }
  });
  // Ensure every unrated item has a review entry
  items.forEach(item => {
    if (!reviews[item.product_id]) {
      reviews[item.product_id] = { rating: 0, comment: '' };
    }
  });
}, { immediate: true });

function setRating(productId, rating) {
  if (reviews[productId]) {
    reviews[productId].rating = rating;
  }
}

async function submitReviews() {
  submitting.value = true;
  error.value = '';

  try {
    const items = unratedItems.value;
    for (const item of items) {
      const review = reviews[item.product_id];
      if (!review || review.rating === 0) continue;

      await api.post('/reviews', {
        product_id: item.product_id,
        rating: review.rating,
        comment: review.comment || '',
      });
    }
    emit('submitted');
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to submit ratings. Please try again.';
  } finally {
    submitting.value = false;
  }
}

function close() {
  if (!submitting.value) {
    emit('close');
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" @click.self="close">
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal__header">
            <span class="modal__emoji">⭐</span>
            <h3 class="modal__title">How did we do?</h3>
            <p class="modal__subtitle">
              How would you rate the products from order #{{ order?.id }}?
            </p>
          </div>

          <div class="modal__body">
            <div
              v-for="item in unratedItems"
              :key="item.product_id"
              class="rate-item"
            >
              <div class="rate-item__media">
                <img
                  v-if="item.product?.image"
                  :src="item.product.image"
                  :alt="item.product.name"
                  class="rate-item__img"
                  loading="lazy"
                >
                <div v-else class="rate-item__img rate-item__img--placeholder">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                </div>
              </div>

              <div class="rate-item__content">
                <p class="rate-item__name">{{ item.product?.name ?? 'Product' }}</p>
                <p class="rate-item__price">{{ formatCurrency(item.price) }}</p>

                <div class="rate-item__stars">
                  <span
                    v-for="star in 5"
                    :key="star"
                    class="star-btn"
                    :class="{ active: star <= (reviews[item.product_id]?.rating ?? 0) }"
                    @click="setRating(item.product_id, star)"
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20">
                      <polygon
                        points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                </div>

                <textarea
                  v-model="reviews[item.product_id].comment"
                  class="rate-item__comment"
                  placeholder="Share your thoughts (optional)"
                  rows="2"
                  maxlength="2000"
                />
              </div>
            </div>

            <div v-if="error" class="modal__error">{{ error }}</div>
          </div>

          <div class="modal__footer">
            <button class="button button--ghost" type="button" :disabled="submitting" @click="close">
              Skip
            </button>
            <button class="button" type="button" :disabled="submitting" @click="submitReviews">
              {{ submitting ? 'Submitting...' : 'Submit ratings' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(11, 42, 31, 0.45);
  backdrop-filter: blur(6px);
}
.modal {
  display: flex;
  flex-direction: column;
  width: min(560px, 100%);
  max-height: min(86vh, 760px);
  overflow: hidden;
  border-radius: 28px;
  background: #fff;
  box-shadow: 0 40px 90px -30px rgba(11, 42, 31, 0.55);
}
.modal__header { padding: 26px 26px 18px; text-align: center; background: linear-gradient(180deg, var(--sun-soft), #fff); }
.modal__emoji { display: inline-grid; place-items: center; width: 58px; height: 58px; margin-bottom: 10px; border-radius: 20px; background: #fff; font-size: 1.8rem; box-shadow: var(--shadow-sm); transform: rotate(-6deg); }
.modal__title { margin: 0; font-size: 1.35rem; font-weight: 800; }
.modal__subtitle { margin: 6px 0 0; color: var(--muted); }
.modal__body { display: grid; gap: 12px; padding: 6px 22px 18px; overflow-y: auto; }

.rate-item { display: grid; grid-template-columns: 64px 1fr; gap: 14px; padding: 14px; border-radius: 20px; background: var(--bg-soft); border: 1px solid var(--line); }
.rate-item__img { width: 64px; height: 64px; border-radius: 16px; object-fit: cover; }
.rate-item__img--placeholder { display: grid; place-items: center; background: #fff; color: var(--stone-400); }
.rate-item__img--placeholder svg { width: 28px; height: 28px; }
.rate-item__content { display: grid; gap: 4px; min-width: 0; }
.rate-item__name { margin: 0; font-weight: 750; }
.rate-item__price { margin: 0; color: var(--muted); font-size: 0.85rem; }
.rate-item__stars { display: flex; gap: 2px; margin: 4px 0; }
.star-btn { display: inline-grid; cursor: pointer; color: var(--stone-200); transition: transform 0.15s var(--ease), color 0.15s ease; }
.star-btn svg { width: 28px; height: 28px; }
.star-btn:hover { transform: scale(1.18); color: #fcd34d; }
.star-btn.active { color: var(--sun); }
.rate-item__comment {
  width: 100%;
  padding: 10px 12px;
  border: 1.5px solid var(--line);
  border-radius: 14px;
  background: #fff;
  font-size: 0.88rem;
  resize: vertical;
  outline: none;
}
.rate-item__comment:focus { border-color: var(--brand-500); box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.14); }
.modal__error { padding: 10px 14px; border-radius: 14px; background: #fef2f2; color: #b91c1c; font-weight: 600; font-size: 0.88rem; }
.modal__footer { display: grid; grid-template-columns: 1fr 1.4fr; gap: 10px; padding: 16px 22px 22px; border-top: 1px solid var(--line); }
.modal__footer .button { width: 100%; }

.modal-enter-active, .modal-leave-active { transition: opacity 0.25s ease; }
.modal-enter-active .modal, .modal-leave-active .modal { transition: transform 0.3s var(--ease), opacity 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: translateY(16px) scale(0.96); opacity: 0; }
</style>
