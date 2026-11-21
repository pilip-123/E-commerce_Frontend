<script setup>
defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: 'Confirm' },
  message: { type: String, default: 'Are you sure?' },
  confirmText: { type: String, default: 'Confirm' },
  cancelText: { type: String, default: 'Cancel' },
  loading: { type: Boolean, default: false },
  danger: { type: Boolean, default: false },
});

const emit = defineEmits(['confirm', 'cancel']);
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" @click.self="emit('cancel')">
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal__icon" :class="{ 'modal__icon--danger': danger }">
            <svg v-if="danger" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
          </div>
          <h3 class="modal__title">{{ title }}</h3>
          <p class="modal__message">{{ message }}</p>
          <div class="modal__actions">
            <button class="button button--ghost" type="button" :disabled="loading" @click="emit('cancel')">
              {{ cancelText }}
            </button>
            <button
              class="button"
              :class="{ 'button--danger': danger }"
              type="button"
              :disabled="loading"
              @click="emit('confirm')"
            >
              {{ loading ? 'Processing...' : confirmText }}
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
  width: min(420px, 100%);
  padding: 28px 26px 24px;
  border-radius: 28px;
  background: #fff;
  text-align: center;
  box-shadow: 0 40px 90px -30px rgba(11, 42, 31, 0.55);
}
.modal__icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  border-radius: 22px;
  background: var(--brand-50);
  color: var(--brand-600);
  transform: rotate(-6deg);
}
.modal__icon--danger { background: #fef2f2; color: #dc2626; }
.modal__title { margin: 0; font-size: 1.3rem; font-weight: 800; }
.modal__message { margin: 10px 0 0; color: var(--muted); line-height: 1.6; }
.modal__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 24px; }
.modal__actions .button { width: 100%; }

.modal-enter-active, .modal-leave-active { transition: opacity 0.25s ease; }
.modal-enter-active .modal, .modal-leave-active .modal { transition: transform 0.3s var(--ease), opacity 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: translateY(16px) scale(0.96); opacity: 0; }
</style>
